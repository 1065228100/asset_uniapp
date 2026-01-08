<!-- 服务商-新建流转单 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建流转单',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="addStock">
    <!-- 步骤组件 -->
    <view class="steps">
      <uv-steps
        :current="active"
        activeColor="#0366ff"
        :customStyle="{
          padding: '20rpx'
        }"
      >
        <template v-if="params.flowType == 'RETURN_REQUEST'">
          <uv-steps-item title="退回申请" />
          <uv-steps-item title="待确认" />
          <uv-steps-item title="完成" />
        </template>
        <template v-else>
          <uv-steps-item title="申请" />
          <uv-steps-item title="分配" />
          <uv-steps-item title="带领用" />
          <uv-steps-item title="完成" />
        </template>
      </uv-steps>
    </view>

    <!-- 表单 -->
    <uv-form
      ref="formRef"
      :model="params"
      :rules="rules"
      labelPosition="left"
      :labelStyle="{ fontSize: '28rpx', color: '#333', padding: 0 }"
      @submit="onSubmit"
    >
      <view class="form-content">
        <DetailCardTitle title="申请信息" :customStyle="{ padding: '20rpx' }" />

        <!-- 目标客户商 -->
        <FormSelect
          v-model="params.customerTenantId"
          prop="customerTenantId"
          :options="customerList"
          label="目标客户商"
          :isRequired="true"
          labelPosition="left"
          labelWidth="150"
          :border="'none'"
          :borderBottom="true"
          @change="handleCustomerChange"
        />

        <!-- 目标机构网点 -->
        <FormOrgPicker
          ref="FormOrgPickerRef"
          v-model="params.customerId"
          :id="params.customerId"
          label="目标机构网点"
          prop="customerId"
          :isRequired="true"
          :data="branchList"
          :defaultExpand="!!params.customerId"
          defaultTitle="目标机构网点"
          placeholder="请输入机构名称搜索"
          labelPosition="left"
          labelWidth="150"
          :border="'none'"
          :borderBottom="true"
          @change="handleOrgChange"
        />

        <!-- 服务场景 -->
        <FormSelect
          v-model="params.sceneId"
          prop="sceneId"
          :options="sceneList"
          label="服务场景"
          :isRequired="true"
          labelPosition="left"
          labelWidth="150"
          :border="'none'"
          :borderBottom="true"
          @change="handleSceneChange"
        />

        <!-- 流转类型 -->
        <FormSelect
          v-model="params.flowType"
          prop="flowType"
          :options="flowTypeList"
          label="流转类型"
          :isRequired="true"
          labelPosition="left"
          labelWidth="150"
          :border="'none'"
          :borderBottom="true"
          @change="handleFlowTypeChange"
        />

        <!-- 申请备注 -->
        <FormInput
          v-model="params.description"
          prop="description"
          type="textarea"
          label="申请备注"
          labelPosition="top"
          :maxlength="120"
          placeholder="请输入申请备注"
          :isRequired="true"
          :border="'none'"
          :borderBottom="true"
          inputAlign="left"
        />

        <!-- 选择备件产品类型 -->
        <view class="product-type">
          <view class="product-type-title">选择备件产品类型</view>
          <view class="product-type-btn" @click="addProduct">选择添加</view>
        </view>

        <!-- 备件清单 -->
        <view class="product-list">
          <DetailCardTitle title="备件清单" :customStyle="{ padding: '20rpx' }">
            <text>产品数：{{ productCount }} | 备件数：{{ partsCount }}</text>
          </DetailCardTitle>

          <template v-if="selectProductList.length">
            <CollaborativeProductItem
              v-for="(item, index) in selectProductList"
              :key="index"
              :item="item"
              :flowType="params.flowType"
              @update:quantity="handleQuantityUpdate"
              @deleteProduct="deleteProduct"
            />
          </template>
          <template v-else>
            <uv-empty description="暂无选择产品" mode="search" />
          </template>
        </view>
      </view>

      <!-- 底部提交按钮 -->
      <view class="bottom-single-btn">
        <view class="btn-item" @click="onSubmit" :class="{ 'loading': submitting }">
          <text v-if="!submitting">申请提交</text>
          <text v-else>提交中...</text>
        </view>
      </view>
    </uv-form>

    <!-- 产品列表弹出层 -->
    <ProductPopList
      :showPop="productListPop"
      :cooperateTenantId="cooperateTenantId"
      :tenantId="params.customerTenantId"
      :warehouseId="warehouseId"
      :selectedProducts="selectProductList"
      @update:showPop="productListPop = $event"
      @selectProduct="selectProduct"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'

// 导入组件
import DetailCardTitle from '@/components/detailCardTitle.vue'
import FormSelect from '@/components/form/select.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import FormInput from '@/components/form/formInput.vue'
import CollaborativeProductItem from '@/pages-server/sparePartService/components/CollaborativeProductItem.vue'
import ProductPopList from '@/pages-server/sparePartService/components/ProductPopList.vue'

// 导入工具函数和接口
import { httpGet, httpPost } from '@/utils/http'
import { sparePartFlowTypeList } from '@/utils/enums'
import { useUserStore } from '@/store/user'

// 响应式数据
const formRef = ref()
const FormOrgPickerRef = ref()
const submitting = ref(false)

// 表单参数
const params = reactive({
  customerTenantId: '',
  customerId: '',
  sceneId: '',
  flowType: '',
  description: '',
})

// 表单验证规则
const rules = reactive({
  customerTenantId: [{ required: true, message: '请选择目标客户商' }],
  customerId: [{ required: true, message: '请选择目标机构网点' }],
  sceneId: [{ required: true, message: '请选择服务场景' }],
  flowType: [{ required: true, message: '请选择流转类型' }],
  description: [{ required: true, message: '请输入申请备注' }],
})

// 其他数据
const active = ref(0)
const customerList = ref([]) // 客户商列表
const branchList = ref([]) // 机构网点列表
const sceneList = ref([]) // 服务场景列表
const flowTypeList = ref(sparePartFlowTypeList.map(item => ({
  value: item.key,
  label: item.label
}))) // 流转类型列表
const selectProductList = ref([]) // 已选择的产品列表
const warehouseList = ref([]) // 仓库列表
const warehouseId = ref(-1)
const productListPop = ref(false) // 产品列表弹窗显示状态

// 计算属性
const userInfo = computed(() => {
  const userStore = useUserStore()
  return userStore.userInfo
})

const cooperateTenantId = computed(() => {
  return params.flowType === 'RETURN_REQUEST'
    ? userInfo.value?.tenantId || ''
    : ''
})

// 计算选择的产品数量
const productCount = computed(() => {
  return selectProductList.value.length || 0
})

// 计算备件申请总数
const partsCount = computed(() => {
  return selectProductList.value.reduce((total, item) => {
    return total + (Number(item.applyQuantity) || 0)
  }, 0)
})

// 获取路由参数
const getCurrentPageOptions = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  return (currentPage as any)?.options || {}
}

// 获取客户商列表
const getCustomerList = async () => {
  try {
    const res = await httpPost('/drsp_elf/customer_service_provider/list', {})
    if (res.code === 0 && (res.data as any)?.result) {
      customerList.value = (res.data as any).result.map((item: any) => ({
        label: item.name,
        value: item.customerTenantId,
      }))
    }
  } catch (error) {
    console.error('获取客户商列表失败：', error)
    uni.showToast({
      title: '获取客户商列表失败',
      icon: 'none'
    })
  }
}

// 获取机构网点列表
const getBranchList = async (customerTenantId: string) => {
  try {
    const res = await httpGet('/drsp_elf/customer/tree_with_customer_tenant', {
      customerTenantId
    })
    if (res.code === 0 && (res.data as any)?.result) {
      branchList.value = (res.data as any).result || []
    }
  } catch (error) {
    console.error('获取机构网点列表失败：', error)
    uni.showToast({
      title: '获取机构网点列表失败',
      icon: 'none'
    })
  }
}

// 客户商选择变更
const handleCustomerChange = async (value: any) => {
  // 清空机构网点的选择
  params.customerId = ''
  // 清空服务场景的选择
  params.sceneId = ''
  branchList.value = []
  sceneList.value = []
  // 获取新的机构网点列表
  if (value.value) {
    await getBranchList(value.value)
  }
}

// 机构选择确认
const handleOrgChange = async (org: any) => {
  console.log('机构选择:', org)
  params.customerId = org.id
  // 获取服务场景列表
  try {
    const res = await httpPost('/drsp_elf/serviceScene/list/by/provider', {
      orgId: org.id
    })
    if (res.code === 0 && res.data) {
      sceneList.value = (res.data as any[]).map((item: any) => ({
        label: item.sceneName,
        value: item.id,
      }))
      // 清空已选择的服务场景
      params.sceneId = ''
    }
  } catch (error) {
    console.error('获取服务场景列表失败：', error)
    uni.showToast({
      title: '获取服务场景列表失败',
      icon: 'none'
    })
  }
}

// 服务场景选择变更
const handleSceneChange = (value: any) => {
  console.log('服务场景变更:', value)
}

// 流转类型选择变更
const handleFlowTypeChange = (value: any) => {
  console.log('流转类型变更:', value)
}

// 更新产品数量
const handleQuantityUpdate = ({ id, quantity }: { id: string, quantity: number }) => {
  const product = selectProductList.value.find((item: any) => item.id === id)
  if (product) {
    product.applyQuantity = quantity
  }
}

// 删除产品
const deleteProduct = (e: any) => {
  selectProductList.value = selectProductList.value.filter(
    (item: any) => item.id !== e.id
  )
  uni.showToast({
    title: '已删除该产品',
    icon: 'success'
  })
}

// 选择产品
const selectProduct = (products: any[]) => {
  if (!Array.isArray(products)) {
    uni.showToast({
      title: '选择产品数据格式错误',
      icon: 'none'
    })
    return
  }

  selectProductList.value = products
  uni.showToast({
    title: `已选择 ${products.length} 个产品`,
    icon: 'success'
  })
}

// 添加产品
const addProduct = () => {
  productListPop.value = true
}

// 提交表单
const onSubmit = async () => {
  if (submitting.value) return

  try {
    // 表单验证
    await formRef.value?.validate()

    if (!selectProductList.value.length) {
      uni.showToast({
        title: '请选择备件产品',
        icon: 'none'
      })
      return
    }

    submitting.value = true

    // 构建请求参数
    const requestData = {
      customerTenantId: params.customerTenantId,
      customerId: params.customerId,
      sceneId: params.sceneId, // 服务场景ID
      flowType: params.flowType,
      memo: params.description, // 备注
      operationType: '', // 操作类型
      providerId: userInfo.value?.orgId || '',
      equipmentContents: selectProductList.value.map((item: any) => ({
        equipmentId: item.id,
        equipmentName: item.name,
        groupId: item.groupId,
        modelNumber: item.modelNumber,
        brand: item.brand,
        unit: item.unit,
        applyQuantity: Number(item.applyQuantity),
        assignQuantity: Number(item.assignQuantity || item.applyQuantity),
        memo: item.memo,
      })),
    }

    uni.showLoading({
      title: '提交中...',
      mask: true
    })

    const res = await httpPost('/drsp_elf/warehouse/stock/flow/order/create', requestData)

    if (res.code === 0) {
      uni.showToast({
        title: '创建成功',
        icon: 'success'
      })
      // 返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: (res as any).message || '创建失败',
        icon: 'none'
      })
    }
  } catch (error: any) {
    console.error('创建流转单失败：', error)
    uni.showToast({
      title: error.message || '创建失败',
      icon: 'none'
    })
  } finally {
    submitting.value = false
    uni.hideLoading()
  }
}

// 检查条件并获取仓库列表
const checkAndGetWarehouseList = async () => {
  selectProductList.value = []
  const { customerTenantId, customerId, sceneId } = params
  if (customerTenantId && customerId && sceneId) {
    try {
      const res = await httpPost('/drsp_elf/warehouse/list', {
        tenantId: customerTenantId,
        orgId: customerId,
        sceneId,
        includeChildAll: false,
      })
      if (res.code === 0 && (res.data as any)?.result) {
        warehouseList.value = (res.data as any).result || []
        warehouseId.value = warehouseList.value[0]?.warehouseId || -1
        console.log('获取到的仓库列表：', warehouseList.value)
      }
    } catch (error) {
      console.error('获取仓库列表失败：', error)
      uni.showToast({
        title: '获取仓库列表失败',
        icon: 'none'
      })
    }
  }
}

// 监听三个条件，当都满足时获取仓库列表
watch(() => params.customerTenantId, () => {
  checkAndGetWarehouseList()
})

watch(() => params.customerId, () => {
  checkAndGetWarehouseList()
})

watch(() => params.sceneId, () => {
  checkAndGetWarehouseList()
})

// 生命周期
onMounted(() => {
  getCustomerList()

  // 获取路由参数
  const options = getCurrentPageOptions()
  console.log('路由参数:', options)
})
</script>

<style scoped lang="scss">
.addStock {
  min-height: 100vh;
  padding-top: 17rpx; // 10px * 1.66
  padding-bottom: 140rpx; // 调整为与底部按钮高度匹配

  .steps {
    margin: 17rpx; // 10px * 1.66
    background-color: #fff;
    border-radius: 17rpx; // 10px * 1.66
  }

  .form-content {
    margin: 17rpx; // 10px * 1.66
  }

  .product-type {
    margin: 17rpx 0; // 10px * 1.66
    background-color: #fff;
    display: flex;
    height: 83rpx; // 50px * 1.66
    align-items: center;
    padding: 0 33rpx; // 20px * 1.66
    justify-content: space-between;
    font-weight: 600;
    border-radius: 17rpx; // 10px * 1.66

    .product-type-title {
      font-size: 28rpx;
      color: #333;
    }

    .product-type-btn {
      color: #1890ff;
      font-size: 28rpx;
    }
  }

  .product-list {
    background-color: #fff;
    padding-bottom: 17rpx; // 10px * 1.66
    border-radius: 17rpx; // 10px * 1.66
  }
}

.bottom-single-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;

  .btn-item {
    width: 100%;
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

    &.loading {
      opacity: 0.7;
      pointer-events: none;
    }
  }
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

// 深度选择器样式
:deep(.uv-form-item__label) {
  color: #666;
  font-size: 28rpx;
}

:deep(.uv-form-item--required .uv-form-item__label::before) {
  content: '*';
  color: red;
  margin-right: 8rpx;
}

:deep(.uv-input) {
  background-color: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

// 表单项边框样式
:deep(.uv-form-item) {
  padding: 0rpx 32rpx 0 40rpx;
  background: #fff;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}
</style>