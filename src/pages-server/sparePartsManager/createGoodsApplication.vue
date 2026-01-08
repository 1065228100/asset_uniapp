<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建货品申领单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="addStock">
    <!-- <view class="steps">
      <uv-steps :current="active" activeColor="#1890ff">
        <uv-steps-item title="选择仓库"></uv-steps-item>
        <uv-steps-item title="出库清单"></uv-steps-item>
        <uv-steps-item title="完成出库"></uv-steps-item>
      </uv-steps>
    </view> -->
    <!-- 表单 -->
    <view class="form-content">
      <!-- <detailCardTitle /> -->
      <detailCardTitle title="申领信息" />
      <uv-form
        labelPosition="top"
        ref="formRef"
        :model="params"
        :rules="rules"
        :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0, marginBottom: 0  }"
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
          label="申领对象"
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
          label="申领类型"
          :borderBottom="true"
        />
        <!-- 日期选择 -->
        <DatePicker
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="expectedDate"
          :isRequired="true"
          v-model="params.expectedDate"
          mode="date"
          format="yyyy-MM-dd"
          label="期望到货日期"
          :borderBottom="true"
        />
        <!-- @change="handleDateChange" -->
        <!-- 收货人 -->
        <FormInput
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="receiver"
          v-model="params.receiver"
          :isRequired="true"
          label="收货人"
          placeholder="请输入收货人姓名"
          :maxlength="20"
          :borderBottom="true"
        />
        <!-- 收货人电话 -->
        <FormInput
          v-model="params.receiverPhone"
          label="收货人电话"
          prop="receiverPhone"
          :isRequired="true"
          :maxlength="20"
          placeholder="请输入收货人电话"
          labelPosition="left"
          labelWidth="90"
          :border="'none'"
          :borderBottom="true"
        />
        <!-- 收获地址 -->
        <FormInput
          labelWidth="100"
          :border="border"
          v-model="params.address"
          type="textarea"
          label="收货地址"
          labelPosition="left"
          inputAlign="left"
          :maxlength="120"
          :borderBottom="true"
        />
        <!-- 领用备注 -->
        <FormInput
          labelWidth="100"
          :border="border"
          v-model="params.memo"
          type="textarea"
          label="领用备注"
          labelPosition="left"
          inputAlign="left"
          :maxlength="120"
          :borderBottom="true"
        />
        <!-- 描述 -->
        <!-- <FormInput
          labelWidth="100"
          :border="border"
          v-model="params.description"
          type="textarea"
          label="出库备注"
          labelPosition="left"
          inputAlign="left"
          :maxlength="120"
          :borderBottom="true"
        /> -->

        <!-- 附件 -->
        <!-- <FormImageUpload
          labelWidth="100"
          labelPosition="left"
          label="出库附件"
          v-model="params.attachmentFiles"
          :count="9"
          :borderBottom="true"
        /> -->

        <view class="product-type">
          <view class="product-type-title">选择添加货品</view>
          <view class="product-type-btn" @click="addProduct">选择添加</view>
        </view>

        <view class="product-list">
          <detail-card-title title="备件清单">
            <span>货品数：{{ partsCount }}</span>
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

        <!-- 底部双按钮 -->
        <view class="bottom-double-btn">
          <view class="btn-item" @click="saveForm">保存</view>
          <view class="btn-item" @click="submitForm">提交货品申领</view>
        </view>
      </uv-form>
    </view>

    <!-- 产品列表弹出层 -->
    <product-pop-list
      :warehouseId="params.warehouseId"
      @selectProduct="selectProduct"
      :showPop="productListPop"
      @update:showPop="productListPop = $event"
      :selectedProducts="selectProductList"
      pageType="application"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, reactive } from 'vue'
import dayjs from 'dayjs'
import DetailCardTitle from '@/components/detailCardTitle.vue'
// import detailCardTitle from './components/cardTitle.vue'
import FormSelect from '@/components/form/select.vue'
import FormInput from '@/components/form/formInput.vue'
import FormImageUpload from '@/components/form/imageUpload.vue'
import ProductItem from '@/pages-server/sparePartsManager/components/ProductItem.vue'
import ProductPopList from '@/pages-server/sparePartsManager/components/ProductPopList.vue'
import DatePicker from '@/components/form/datePicker.vue'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'

// 页面状态
const border = ref('none')
const active = ref(1)
const formRef = ref(null)
const params = reactive({
  warehouseId: '', // 申领对象
  flowType: '', // 申领类型
  expectedDate: new Date().getTime(), // 期望到货日期
  receiver: '', // 收货人
  receiverPhone: '', // 收货人电话
  address: '', // 收获地址
  memo: '', // 领用备注
  attachmentFiles: [] as any[], // 附件
})
const productListPop = ref(false)
const warehouseList = ref<Array<{ label: string; key: string }>>([])
const selectProductList = ref<any[]>([])

// 页面固定为出库类型，移除相关变量和函数

// 初始化
onMounted(() => {
  fetchWarehouseList()
  initUserInfo() // 初始化用户信息
  console.log('页面类型: 申领单')

  // 设置导航栏标题
  uni.setNavigationBarTitle({
    title: '新建货品申领单',
  })
})

// 页面固定为出库类型，无需监听变化

// 仓库ID相关代码已移除，因为现在固定为出库类型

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

// 申领类型配置 - 使用接口文档中定义的枚举值
const stockflowTypeList = computed(() => {
  return [
    { label: '维修申领', value: 'REPAIR_APPLY' },
    { label: '工程申领', value: 'ENGINEERING_APPLY' },
    { label: '备货申领', value: 'STOCK_APPLY' },
  ]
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

// 初始化用户信息
const initUserInfo = async () => {
  try {
    const userStore = useUserStore()
    const storeUserInfo = computed(() => userStore.userInfo)

    // 如果用户信息不完整，先获取用户信息
    if (!storeUserInfo.value.name || !storeUserInfo.value.contactTel || !storeUserInfo.value.address) {
      await userStore.fetchUserInfo()
    }

    // 填充用户信息到表单
    if (storeUserInfo.value.name) {
      params.receiver = storeUserInfo.value.name
    }
    if (storeUserInfo.value.contactTel) {
      params.receiverPhone = storeUserInfo.value.contactTel
    }
    if (storeUserInfo.value.address) {
      params.address = storeUserInfo.value.address
    }

    console.log('已自动填充用户信息:', {
      receiver: params.receiver,
      receiverPhone: params.receiverPhone,
      address: params.address
    })
  } catch (error) {
    console.error('获取用户信息失败:', error)
    // 不显示错误提示，因为这不是关键功能
  }
}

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
  warehouseId: [{ required: true, message: '请选择申领对象', trigger: ['blur', 'change'] }],
  flowType: [{ required: true, message: '请选择申领类型', trigger: ['blur', 'change'] }],
  expectedDate: [
    {
      required: true,
      message: '请选择期望到货日期',
      trigger: ['blur', 'change'],
      validator: (rule: any, value: any, callback: any) => {
        console.log('验证expectedDate:', value)
        if (!value) {
          return callback(new Error('请选择期望到货日期'))
        }
        callback()
      },
    },
  ],
  receiver: [{ required: true, message: '请输入收货人姓名', trigger: ['blur', 'change'] }],
  receiverPhone: [
    { required: true, message: '请输入收货人电话', trigger: ['blur', 'change'] },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: ['blur', 'change'] },
  ],
})

// 保存表单
const saveForm = () => {
  console.log('saveForm-params', params)
  if (formRef.value) {
    formRef.value
      .validate()
      .then(() => {
        onSubmit('save')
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

// 提交表单前验证
const submitForm = () => {
  console.log('submitForm-params', params)
  if (formRef.value) {
    formRef.value
      .validate()
      .then(() => {
        onSubmit('submit')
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
const onSubmit = async (action: 'save' | 'submit') => {
  if (!selectProductList.value.length) {
    uni.showToast({
      title: '请选择备件产品',
      icon: 'none',
    })
    return
  }

  const loadingTitle = action === 'save' ? '保存中...' : '提交中...'
  uni.showLoading({ title: loadingTitle })

  // 构建请求参数，按照接口文档要求
  const requestData = {
    warehouseId: params.warehouseId,
    flowType: params.flowType,
    expectedDate: timeFormat(params.expectedDate),
    receiver: params.receiver,
    receiverPhone: params.receiverPhone,
    address: params.address,
    memo: params.memo,
    // providerId 可以不传，根据接口文档说明
    equipmentContents: selectProductList.value.map((item) => ({
      equipmentId: item.id,
      equipmentName: item.name,
      groupId: item.groupId,
      equipmentTypeId: item.equipmentTypeId,
      modelNumber: item.modelNumber,
      brand: item.brand,
      unit: item.unit,
      applyQuantity: Number(item.changeQuantity), // 申请数量，使用changeQuantity字段
      serialFlag: item.serialFlag || false,
    })),
  }

  console.log(`${action === 'save' ? '保存' : '提交'}申领单请求参数:`, requestData)

  // 根据操作类型调用不同的接口
  let res
  if (action === 'save') {
    res = await httpPost('/drsp_elf/equipment/apply/order/create', requestData)
  } else {
    res = await httpPost('/drsp_elf/equipment/apply/order/submit', requestData)
  }

  if (res.code === 0) {
    const successTitle = action === 'save' ? '申领单保存成功' : '申领单提交成功'
    uni.showToast({
      title: successTitle,
      icon: 'success',
    })

    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    const failTitle = action === 'save' ? '保存失败' : '提交失败'
    uni.showToast({
      title: res.msg || failTitle,
      icon: 'none',
    })
  }

  uni.hideLoading()
}
</script>

<style scoped lang="scss">
.addStock {
  min-height: 100vh;
  // padding-top: 20rpx;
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
    margin: 0;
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

.bottom-double-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;
  display: flex;
  gap: 20rpx;

  .btn-item {
    flex: 1;
    height: 80rpx;
    background: #3c9cff;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 28rpx;
    color: #ffffff;
    line-height: 44rpx;
    transition: all 0.2s ease;

    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
  }
}
:deep(.uv-form-item__body__left) {
    margin-bottom: 0 !important;
}
</style>
