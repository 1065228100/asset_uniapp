<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="addStock">
    <view class="steps">
      <uv-steps :current="active" activeColor="#1890ff">
        <uv-steps-item title="选择仓库"></uv-steps-item>
        <uv-steps-item :title="stockType === 'STOCK_OUT' ? '出库清单' : '入库清单'"></uv-steps-item>
        <uv-steps-item :title="stockType === 'STOCK_OUT' ? '完成出库' : '完成入库'"></uv-steps-item>
      </uv-steps>
    </view>
    <!-- 表单 -->
    <view class="form-content">
      <!-- <detailCardTitle /> -->
      <detailCardTitle :title="stockType === 'STOCK_OUT' ? '出库信息' : '入库信息'" />
      <uv-form
        labelPosition="top"
        ref="formRef"
        :model="params"
        :rules="rules"
        :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
        @submit="submitForm"
      >
        <!-- 仓库选择 -->
        <FormSelect
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="warehouseId"
          v-model="params.warehouseId"
          :isRequired="true"
          :options="warehouseList"
          :label="stockType === 'STOCK_OUT' ? '出库仓库' : '入库仓库'"
          :borderBottom="true"
        />
        <!-- 类型选择 -->
        <FormSelect
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="flowType"
          v-model="params.flowType"
          :isRequired="true"
          :options="stockflowTypeList"
          :label="stockType === 'STOCK_OUT' ? '出库类型' : '入库类型'"
          :borderBottom="true"
        />
        <!-- 日期选择 -->
        <DatePicker
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="flowDate"
          :isRequired="true"
          v-model="params.flowDate"
          mode="date"
          format="yyyy-MM-dd"
          :label="stockType === 'STOCK_OUT' ? '出库日期' : '入库日期'"
          :borderBottom="true"
        />
        <!-- @change="handleDateChange" -->

        <!-- 描述 -->
        <FormInput
          labelWidth="100"
          :border="border"
          v-model="params.description"
          type="textarea"
          :label="stockType === 'STOCK_OUT' ? '出库备注' : '入库备注'"
          labelPosition="left"
          inputAlign="left"
          :maxlength="120"
          :borderBottom="true"
        />

        <!-- 附件 -->
        <FormImageUpload
          labelWidth="100"
          labelPosition="left"
          :label="stockType === 'STOCK_OUT' ? '出库附件' : '入库附件'"
          v-model="params.attachmentFiles"
          :count="9"
          :borderBottom="true"
        />

        <view class="product-type">
          <view class="product-type-title">选择备件产品类型</view>
          <view class="product-type-btn" @click="addProduct">选择添加</view>
        </view>

        <view class="product-list">
          <detail-card-title title="备件清单" style="padding: 20rpx">
            <span>产品数：{{ productCount }} | 备件数：{{ partsCount }}</span>
          </detail-card-title>

          <template v-if="selectProductList.length">
            <product-item
              v-for="(item, index) in selectProductList"
              :key="index"
              :item="item"
              @deleteProduct="deleteProduct"
              @update:item="updateProductItem($event, index)"
            />
          </template>
          <template v-else>
            <uv-empty text="暂无选择产品" mode="list" />
          </template>
        </view>

        <bottom-btn
          @click="submitForm"
          :isShowBack="true"
          class="BottomBtn"
          :label="stockType === 'STOCK_OUT' ? '提交出库' : '提交入库'"
        />
      </uv-form>
    </view>

    <!-- 产品列表弹出层 -->
    <product-pop-list
      :warehouseId="params.warehouseId"
      @selectProduct="selectProduct"
      :showPop="productListPop"
      @update:showPop="productListPop = $event"
      :selectedProducts="selectProductList"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, reactive } from 'vue'
import dayjs from 'dayjs'
import detailCardTitle from './components/detailCardTitle.vue'
// import detailCardTitle from './components/cardTitle.vue'
import FormSelect from '@/components/form/select.vue'
import FormInput from '@/components/form/formInput.vue'
import FormImageUpload from '@/components/form/imageUpload.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProductItem from '@/pages-server/sparePartService/components/ProductItem.vue'
import ProductPopList from '@/pages-server/sparePartService/components/ProductPopList.vue'
import DatePicker from '@/components/form/datePicker.vue'
import { httpGet, httpPost } from '@/utils/http'
import { onLoad } from '@dcloudio/uni-app'

// 页面状态
const border = ref('none')
const active = ref(1)
const formRef = ref(null)
const params = reactive({
  warehouseId: '',
  flowType: '',
  flowDate: new Date().getTime(),
  description: '',
  attachmentFiles: [] as any[],
})
const productListPop = ref(false)
const warehouseList = ref<Array<{ label: string; key: string }>>([])
const selectProductList = ref<any[]>([])

// 获取页面参数
const stockType = ref('STOCK_IN') // 默认值
// 尝试从getCurrentPages获取参数的函数
const getStockTypeFromPages = () => {
  try {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1] as any
    console.log('currentPage123', currentPage.options?.stockType)
    return currentPage.options?.stockType || 'STOCK_IN'
  } catch (error) {
    console.error('获取stockType出错:', error)
    return 'STOCK_IN'
  }
}

// 初始化
onMounted(() => {
  fetchWarehouseList()
  console.log('stockType.value-onMounted', stockType.value)

  // 再次尝试获取参数
  const pageStockType = getStockTypeFromPages()
  if (pageStockType && pageStockType !== stockType.value) {
    stockType.value = pageStockType
    console.log('从页面实例更新stockType:', stockType.value)
  }

  // 设置动态导航栏标题
  uni.setNavigationBarTitle({
    title: stockType.value === 'STOCK_OUT' ? '出库单' : '入库单',
  })
})

// 监听stockType变化，更新导航栏标题
// watch(
//   () => stockType.value,
//   (newVal) => {
//     console.log('stockType.value-newVal', newVal)
//     uni.setNavigationBarTitle({
//       title: newVal === 'STOCK_OUT' ? '出库单' : '入库单',
//     })
//   },
//   { immediate: true },
// )

// 仓库ID
// const warehouseId = computed(() => {
//   return stockType.value === 'STOCK_OUT' ? params.warehouseId : '0' // 入库时仓库id为0
// })

// 计算选择的产品数量
const productCount = computed(() => {
  return selectProductList.value.length || 0
})

// 计算备件申请总数
const partsCount = computed(() => {
  return selectProductList.value.reduce((total, item) => {
    return total + (Number(item.changeQuantity) || 0)
  }, 0)
})

// 库存类型配置
const stockflowTypeList = computed(() => {
  // 定义库存类型配置
  const stockConfig = {
    STOCK_IN: [
      { label: '采购入库', value: 'PURCHASE_IN' },
      { label: '利旧入库', value: 'REUSE_IN' },
      { label: '盘点入库', value: 'INVENTORY_IN' },
    ],
    STOCK_OUT: [
      { label: '正常出库', value: 'NORMAL_OUT' },
      { label: '损耗出库', value: 'LOSS_OUT' },
      { label: '盘点出库', value: 'INVENTORY_OUT' },
    ],
  }

  // 检查是否为已知类型
  if (!stockConfig[stockType.value]) {
    console.warn(`未知的库存类型: ${stockType.value}`)
    return []
  }

  // 返回对应类型的选项列表
  return stockConfig[stockType.value]
})

// 监听仓库ID变化
watch(
  () => params.warehouseId,
  () => {
    console.log('params.warehouseId-newVal111', params.warehouseId)
    selectProductList.value = [] // 清空选择的产品
  },
  { immediate: true },
)

// 获取仓库列表
const fetchWarehouseList = async () => {
  uni.showLoading({ title: '加载中...' })
  try {
    const res = await httpPost('/drsp_elf/warehouse/list', {
      orgId: '',
      includeChildAll: true,
    })

    if (res.code === 0) {
      warehouseList.value = (res.data.result || []).map((item: any) => ({
        label: item.warehouseName,
        value: item.warehouseId,
      }))
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error)
    uni.showToast({
      title: '获取仓库列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 更新产品项
const updateProductItem = (updatedItem: any, index: number) => {
  console.log('updateProductItem-updatedItem', updatedItem)
  selectProductList.value[index] = updatedItem
}

// 删除产品
const deleteProduct = (e: any) => {
  selectProductList.value = selectProductList.value.filter((item) => item.id !== e.id)
  uni.showToast({
    title: '已删除该产品',
    icon: 'none',
  })
}

// 选择产品
const selectProduct = (products: any[]) => {
  if (!Array.isArray(products)) {
    uni.showToast({
      title: '选择产品数据格式错误',
      icon: 'none',
    })
    return
  }
  console.log('selectProduct-products', products)
  selectProductList.value = products
  uni.showToast({
    title: `已选择 ${products.length} 个产品`,
    icon: 'none',
  })
}

// 添加产品
const addProduct = () => {
  productListPop.value = true
  console.log('addProduct', productListPop.value)
}

// 日期选择变化处理
// const handleDateChange = (val: any) => {
//   console.log('日期变化:', val)
//   // 确保日期值正确设置
//   if (val) {
//     params.value.flowDate = typeof val === 'string' ? val : dayjs(val).format('YYYY-MM-DD')
//   }
// }
// 表单验证规则
const rules = reactive({
  warehouseId: [{ required: true, message: '请选择仓库', trigger: ['blur', 'change'] }],
  flowType: [{ required: true, message: '请选择类型', trigger: ['blur', 'change'] }],
  // flowDate: [{ required: true, message: '请选择日期', trigger: ['blur', 'change'] }],
  flowDate: [
    {
      required: true,
      message: '请选择日期',
      trigger: ['blur', 'change'],
      validator: (rule: any, value: any, callback: any) => {
        console.log('验证flowDate:', value)
        if (!value) {
          return callback(new Error('请选择日期'))
        }
        callback()
      },
    },
  ],
})

// 提交表单前验证
const submitForm = () => {
  console.log('submitForm-params', params)
  if (formRef.value) {
    formRef.value
      .validate()
      .then(() => {
        onSubmit()
      })
      .catch((errors) => {
        console.error('表单校验错误:', errors)
        uni.showToast({
          title: '请完善表单信息',
          icon: 'none',
        })
      })
  }
}

// 提交表单
const onSubmit = async () => {
  if (!selectProductList.value.length) {
    uni.showToast({
      title: '请选择备件产品',
      icon: 'none',
    })
    return
  }

  try {
    uni.showLoading({ title: '提交中...' })
    const attachmentFiles = params.attachmentFiles.map((item: any) => item.uri) || []
    // 构建请求参数
    const requestData = {
      warehouseId: params.warehouseId,
      flowType: params.flowType,
      stockType: stockType.value,
      flowDate: dayjs(params.flowDate).format('YYYY-MM-DD'),
      memo: params.description,
      attachmentFiles: attachmentFiles || [],
      equipmentContents: selectProductList.value.map((item) => ({
        equipmentId: item.id,
        equipmentName: item.name,
        groupId: item.groupId,
        modelNumber: item.modelNumber,
        brand: item.brand,
        unit: item.unit,
        changeQuantity: Number(item.changeQuantity),
        memo: item.memo,
      })),
    }

    const res = await httpPost('/drsp_elf/warehouse/stock/order/create', requestData)

    if (res.code === 0) {
      uni.showToast({
        title: stockType.value === 'STOCK_OUT' ? '出库成功' : '入库成功',
        icon: 'success',
      })

      // 返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.msg || '提交失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('提交库存单失败:', error)
    uni.showToast({
      title: '提交失败，请重试',
      icon: 'error',
    })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style scoped lang="scss">
.addStock {
  min-height: 100vh;
  padding-top: 20rpx;
  padding-bottom: 144rpx;
  background-color: #fff;
  .steps {
    padding: 0 20rpx 20rpx;
    background-color: #fff;
    border-radius: 20rpx;
  }
  .form-content {
    padding: 0 32rpx;
  }
  .product-type {
    margin: 20rpx 0;
    background-color: #fff;
    display: flex;
    height: 100rpx;
    align-items: center;
    // padding: 0 40rpx;
    justify-content: space-between;
    font-weight: 600;
    .product-type-btn {
      color: #1890ff;
    }
  }
  .product-list {
    background-color: #fff;
    padding-bottom: 20rpx;
  }
}

.BottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #fff;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.08);
}
</style>
