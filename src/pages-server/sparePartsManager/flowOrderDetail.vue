<!--备件管家- 流转详情 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '流转详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <!-- 订单号标签 -->
      <view class="order-tag-card" v-if="orderDetail.status">
        <OrderNoTag
          orderTypeName="流转"
          :orderDetail="orderDetail"
        />
      </view>

      <!-- 流转进度 -->
      <view class="progress-section" v-if="orderDetail.status">
        <uv-steps
          :current="progressActive"
          activeColor="#0366ff"
          inactiveColor="#d9d9d9"
        >
          <uv-steps-item
            v-for="(step, index) in stepsList"
            :key="index"
            :title="step.name"
          />
        </uv-steps>
        <view class="company-info">
          <text>{{ orderDetail.providerName || '--' }}</text>
          <text>{{ orderDetail.customerName || '--' }}</text>
        </view>
      </view>

      <view class="detail-card" v-if="orderDetail.status">

        <!-- 流转订单信息 -->
        <FlowOrderInfo :orderDetail="orderDetail" />

        <!-- 待分配/退回 -->
        <view class="product-list" v-if="showProductList">
          <view class="product-type">
            <view class="product-type-title">选择备件产品类型</view>
            <view class="product-type-btn" @click="addProduct">选择添加</view>
          </view>

          <DetailCardTitle title="备件清单" :customStyle="{ padding: '20rpx' }">
            <text>产品数：{{ productCount }} | 备件数：{{ partsCount }}</text>
          </DetailCardTitle>

          <template
            v-if="
              orderDetail.equipmentContents &&
              orderDetail.equipmentContents.length
            "
          >
            <CollaborativeProductItem
              :flowType="orderDetail.flowType"
              v-for="(item, index) in orderDetail.equipmentContents"
              :key="index"
              :item="item"
              @deleteProduct="deleteProduct"
            />
          </template>
          <template v-else>
            <uv-empty mode="data" text="暂无选择产品" />
          </template>
        </view>

        <!-- 待领用状态 分配信息 -->
        <view class="contentCard" v-if="showAssignInfo">
          <DetailCardTitle
            :title="flowType === 'RETURN_REQUEST' ? '确认信息' : '分配信息'"
          />
          <view class="product-list" :customStyle="{ margin: 0 }">
            <view
              class="Product"
              v-for="(item, index) in equipmentContents"
              :key="index"
            >
              <view class="product-name">{{ item.equipmentName }}</view>
              <view class="product-brand">{{ item.brand }}</view>
              <view class="product-type" :customStyle="{ padding: 0 }">
                {{ item.modelNumber }}
              </view>
              <view class="bottom-step">
                <view class="inventory" v-if="flowType !== 'RETURN_REQUEST'">
                  申请： {{ item.applyQuantity || 0 }}
                </view>
                <view class="step">
                  {{ flowType === 'RETURN_REQUEST' ? '退回' : '分配' }}：{{
                    item.assignQuantity || 0
                  }}
                </view>
              </view>
            </view>
          </view>
          <!-- 流转信息 -->
          <template v-if="flowType !== 'RETURN_REQUEST'">
            <ItemLine
              labelWidth="225rpx"
              label="分配备注"
              :content="orderDetail.assignMemo || '--'"
            />
            <ImageItemLine
              labelWidth="225rpx"
              label="分配附件"
              :imgs="orderDetail.allocationAttachmentFiles || []"
            />
            <ItemLine
              labelWidth="225rpx"
              label="分配时间"
              :content="orderDetail.assignTime || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="分配人"
              :content="orderDetail.allocationUserName || '--'"
            />
          </template>
          <template v-else>
            <ItemLine
              labelWidth="225rpx"
              label="确认备注"
              :content="orderDetail.confirmMemo || '--'"
            />
            <ImageItemLine
              labelWidth="225rpx"
              label="确认附件"
              :imgs="orderDetail.confirmAttachmentFiles || []"
            />
          </template>

          <uv-divider />

          <ItemLine
            labelWidth="225rpx"
            label="服务商"
            :content="orderDetail.tenantName || '--'"
          />
          <ItemLine
            labelWidth="225rpx"
            label="服务站点"
            :content="orderDetail.providerName || '--'"
          />

          <!-- 领用备注输入 -->
          <view v-if="showAcceptanceBtn && !showReceiveInfo" class="form-section">
            <view class="form-item">
              <view class="form-label">领用备注</view>
              <uv-textarea
                v-model="orderDetail.receiveMemo"
                placeholder="请输入领用备注"
                :maxlength="120"
                :customStyle="{ marginTop: '20rpx' }"
              />
            </view>

            <!-- 领用附件上传 -->
            <view class="form-item">
              <view class="form-label">领用附件</view>
              <view class="upload-section">
                <!-- 这里可以添加文件上传组件，暂时用占位 -->
                <view class="upload-placeholder">
                  <text>文件上传功能待实现</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 领用信息 -->
        <template v-if="showReceiveInfo && flowType !== 'RETURN_REQUEST'">
          <view class="contentCard">
            <DetailCardTitle title="领用信息">
              <uv-button
                size="mini"
                type="info"
                @click="openEquipmentList"
                text="列表视图"
              />
            </DetailCardTitle>
            <!-- 领用信息 -->
            <ItemLine
              labelWidth="150rpx"
              label="领用备注"
              :content="orderDetail.receiveMemo || '--'"
            />
            <ImageItemLine
              labelWidth="150rpx"
              label="领用附件"
              :imgs="orderDetail.acceptanceAttachmentFiles || []"
            />
            <ItemLine
              labelWidth="150rpx"
              label="领用时间"
              :content="orderDetail.receiveTime || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="领用人"
              :content="orderDetail.acceptanceUserName || '--'"
            />

            <uv-divider />

            <ItemLine
              labelWidth="225rpx"
              label="服务商"
              :content="orderDetail.tenantName || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="服务站点"
              :content="orderDetail.providerName || '--'"
            />
          </view>
        </template>

        <!-- 待确认 -->
        <template v-if="showConfirmBtn">
          <!-- 备件清单 -->
          <view class="contentCard" :customStyle="{ borderRadius: 0 }">
            <DetailCardTitle title="备件清单" />
            <view class="equipments" v-if="equipmentContents.length"></view>
            <uv-empty v-else mode="data" text="暂无备件" />
          </view>
          <!-- 主体内容区 -->
          <view class="content-wrapper">
            <view class="list-container">
              <view class="stat-desc">
                备件列表({{ equipmentContents.length }})
              </view>
              <view class="stock-items">
                <view
                  v-for="item in equipmentContents"
                  :key="item.equipmentId"
                  class="stock-item"
                >
                  <text class="name">{{ item.equipmentName }}</text>
                  <text class="model">{{ item.modelNumber || '--' }}</text>
                  <view class="item-brand">{{ item.brand || '--' }}</view>
                  <view class="item-stock">
                    <text class="stock-info">
                      <text>退回</text>
                      <text class="out-stock">{{ item.applyQuantity || 0 }}台</text>
                    </text>
                    <text class="stock-info"> </text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </template>
      </view>
      <view v-else :customStyle="{ width: '100%', height: '133rpx' }" class="fcc">
        <uv-loading-page loading />
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc" v-if="showBottomBtns">
      <view class="bottom-btn-group">
        <view class="bottom-btn back-btn" @click="goBack">
          <text>返回</text>
        </view>
        <view class="bottom-btn delete-btn" @click="handleDelete">
          <text>删除申请</text>
        </view>
        <view class="bottom-btn primary-btn" @click="handleModify">
          <text>{{ modifyBtnLabel }}</text>
        </view>
      </view>
    </view>

    <!-- 领用按钮 -->
    <view class="bottomBtn fcc" v-if="showAcceptanceBtn">
      <view class="bottom-btn-group">
        <view class="bottom-btn back-btn" @click="goBack">
          <text>返回</text>
        </view>
        <view class="bottom-btn primary-btn" @click="submitAcceptance">
          <text>领用确认</text>
        </view>
      </view>
    </view>

    <!-- 返回按钮 -->
    <view class="bottomBtn fcc" v-if="showBackBtn">
      <view class="bottom-btn-group">
        <view class="bottom-btn primary-btn" @click="goBack">
          <text>返回</text>
        </view>
      </view>
    </view>

    <!-- 产品列表弹出层 -->
    <ProductPopList
      ref="productPopListRef"
      :tenantId="orderDetail.customerTenantId"
      :warehouseId="warehouseId"
      @selectProduct="selectProduct"
      :selectedProducts="orderDetail.equipmentContents || []"
    />

    <!-- 器械列表弹窗 -->
    <uv-popup ref="equipmentListPopupRef" mode="bottom" :round="true">
      <view class="equipment-list">
        <view class="popup-header">
          <view class="title">领用列表</view>
          <view class="i-carbon-close" @click="closeEquipmentList" />
        </view>
        <view class="equipment-content">
          <view class="equipment-table">
            <view class="table-header">
              <view class="th" :customStyle="{ width: '40%' }">名称</view>
              <view class="th" :customStyle="{ width: '40%' }">型号</view>
              <view class="th" :customStyle="{ width: '20%' }">领用数</view>
            </view>
            <view class="table-body">
              <view class="tr" v-for="(item, index) in equipmentContents" :key="index">
                <view class="td" :customStyle="{ width: '40%' }">{{ item.equipmentName }}</view>
                <view class="td" :customStyle="{ width: '40%' }">{{ item.modelNumber }}</view>
                <view class="td" :customStyle="{ width: '20%' }">{{ item.assignQuantity || 0 }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import OrderNoTag from '@/pages-server/sparePartService/components/orderNoTag.vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import FlowOrderInfo from '@/pages-server/sparePartService/components/FlowOrderInfo.vue'
import CollaborativeProductItem from '@/pages-server/sparePartService/components/CollaborativeProductItem.vue'
import ProductPopList from '@/pages-server/sparePartService/components/ProductPopList.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'

// 定义组件名称
defineOptions({
  name: 'FlowOrderDetail',
})

// 响应式数据
const orderDetail = ref<any>({}) // 工单详情
const pageLoad = ref(false)
const categories = ref([])
const progressActive = ref(0)
const productListPop = ref(false)
const equipmentListPopupRef = ref<any>(null) // 器械列表弹窗引用

// 计算属性
const showConfirmBtn = computed(() => {
  return orderDetail.value.status === 'READY_CONFIRM'
})

const showReceiveInfo = computed(() => {
  return orderDetail.value.status === 'FINISH'
})

const orderNo = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.orderNo
})

const status = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.status
})

const from = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.from
})

const showBackBtn = computed(() => {
  return (
    ['FINISH', 'READY_CONFIRM'].includes(orderDetail.value.status) &&
    !from.value
  )
})

const equipmentContents = computed(() => {
  return orderDetail.value.equipmentContents || []
})

const showBottomBtns = computed(() => {
  return (
    orderDetail.value.status === 'READY_ALLOCATION' ||
    orderDetail.value.status === 'BACK'
  )
})

const showAcceptanceBtn = computed(() => {
  return orderDetail.value.status === 'READY_ACCEPTANCE'
})

const productCount = computed(() => {
  return orderDetail.value.equipmentContents?.length || 0
})

const partsCount = computed(() => {
  return (
    orderDetail.value.equipmentContents?.reduce(
      (total: number, item: any) => total + item.applyQuantity,
      0
    ) || 0
  )
})

const warehouseId = computed(() => {
  return orderDetail.value.warehouseId || ''
})

const showProductList = computed(() => {
  return (
    orderDetail.value.status === 'READY_ALLOCATION' ||
    orderDetail.value.status === 'BACK'
  )
})

const modifyBtnLabel = computed(() => {
  return orderDetail.value.status === 'BACK' ? '重新申请' : '修改'
})

const showAssignInfo = computed(() => {
  return (
    orderDetail.value.status === 'READY_ACCEPTANCE' ||
    orderDetail.value.status === 'FINISH'
  )
})

const flowType = computed(() => {
  return orderDetail.value.flowType
})

const stepsList = computed(() => {
  if (showConfirmBtn.value || flowType.value === 'RETURN_REQUEST') {
    return [
      { name: '退回申请' },
      { name: '待确认' },
      { name: '完成' }
    ]
  } else {
    return [
      { name: '申请' },
      { name: '分配' },
      { name: '待领用' },
      { name: '完成' }
    ]
  }
})

// 页面加载时执行 - onLoad比onMounted更早执行，更适合获取路由参数
onLoad((options) => {
  console.log('onLoad 接收到的参数:', options)
  console.log('通过getCurrentPages获取的参数:', {
    orderNo: orderNo.value,
    status: status.value,
    from: from.value
  })
})

// 页面挂载后执行
onMounted(() => {
  console.log('onMounted 页面参数:', {
    orderNo: orderNo.value,
    status: status.value,
    from: from.value
  })
  init()
  getCategories()
})

// 初始化
const init = () => {
  getOrderDetail()
}

// 获取订单详情
const getOrderDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const { data } = await httpGet('/drsp_elf/warehouse/stock/flow/order/detail', {
      orderNo: orderNo.value
    })

    if (data) {
      const orderData = data as any

      // 格式化时间字段
      orderData.createTime = orderData.createTime ? timeFormat(orderData.createTime, 'YYYY-MM-DD HH:mm') : ''
      orderData.assignTime = orderData.assignTime ? timeFormat(orderData.assignTime, 'YYYY-MM-DD HH:mm') : ''
      orderData.receiveTime = orderData.receiveTime ? timeFormat(orderData.receiveTime, 'YYYY-MM-DD HH:mm') : ''

      // 确保数组字段
      orderData.equipmentContents = orderData.equipmentContents || []
      orderData.attachmentFiles = orderData.attachmentFiles || []
      orderData.acceptanceAttachmentFiles = orderData.acceptanceAttachmentFiles || []
      orderData.allocationAttachmentFiles = orderData.allocationAttachmentFiles || []
      orderData.confirmAttachmentFiles = orderData.confirmAttachmentFiles || []

      // 确保字符串字段
      orderData.receiveMemo = orderData.receiveMemo || ''
      orderData.confirmMemo = orderData.confirmMemo || ''
      orderData.assignMemo = orderData.assignMemo || ''

      orderDetail.value = orderData
    } else {
      orderDetail.value = {}
    }

    pageLoad.value = true

    // 设置进度状态
    setProgressActive()
  } catch (error) {
    console.error('获取订单详情失败:', error)
    uni.showToast({
      title: '获取订单详情失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 获取分组列表
const getCategories = async () => {
  try {
    uni.showLoading({ title: '库存列表获取中...' })
    const { data } = await httpGet('/drsp_operation/device_fault/device/tree')
    categories.value = (data as any)?.result || []
  } catch (error) {
    console.error('获取分组列表失败:', error)
  } finally {
    uni.hideLoading()
  }
}

// 设置进度状态
const setProgressActive = () => {
  const status = orderDetail.value.status
  if (showConfirmBtn.value || flowType.value === 'RETURN_REQUEST') {
    // 退回流程
    switch (status) {
      case 'READY_CONFIRM':
        progressActive.value = 1
        break
      case 'FINISH':
        progressActive.value = 2
        break
      default:
        progressActive.value = 0
    }
  } else {
    // 正常流程
    switch (status) {
      case 'READY_ALLOCATION':
      case 'BACK':
        progressActive.value = 0
        break
      case 'READY_ACCEPTANCE':
        progressActive.value = 2
        break
      case 'FINISH':
        progressActive.value = 3
        break
      default:
        progressActive.value = 1
    }
  }
}

// 添加产品
const addProduct = () => {
  productListPop.value = true
}

// 删除产品
const deleteProduct = (item: any) => {
  const index = orderDetail.value.equipmentContents.findIndex(
    (product: any) => product.equipmentId === item.equipmentId
  )
  if (index > -1) {
    orderDetail.value.equipmentContents.splice(index, 1)
  }
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 删除申请
const handleDelete = async () => {
  try {
    const result = await uni.showModal({
      title: '提示',
      content: '确认删除该申请？',
      confirmText: '确定',
      cancelText: '取消'
    })

    if (result.confirm) {
      uni.showLoading({ title: '删除中...' })
      await httpGet('/drsp_elf/warehouse/stock/flow/order/delete', {
        orderNo: orderNo.value
      })
      uni.hideLoading()
      uni.showToast({
        title: '删除成功',
        icon: 'success'
      })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  } catch (error) {
    uni.hideLoading()
    console.error('删除申请失败:', error)
    uni.showToast({
      title: '删除失败',
      icon: 'none'
    })
  }
}

// 修改申请
const handleModify = async () => {
  try {
    const isReapply = orderDetail.value.status === 'BACK'
    const result = await uni.showModal({
      title: '提示',
      content: isReapply ? '确认重新申请？' : '确认修改？',
      confirmText: '确定',
      cancelText: '取消'
    })

    if (result.confirm) {
      uni.showLoading({ title: '提交中...' })

      const requestData = {
        ...buildFlowOrderRequestData(),
        operationType: isReapply ? 'REAPPLY' : 'MODIFY'
      }

      await httpPost('/drsp_elf/warehouse/stock/flow/order/modify', requestData)
      uni.hideLoading()
      uni.showToast({
        title: isReapply ? '重新申请成功' : '修改成功',
        icon: 'success'
      })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  } catch (error) {
    uni.hideLoading()
    console.error('操作失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

// 构建流转单请求参数
const buildFlowOrderRequestData = () => {
  return {
    orderNo: orderNo.value,
    warehouseId: orderDetail.value.warehouseId,
    flowType: orderDetail.value.flowType,
    memo: orderDetail.value.memo,
    receiveMemo: orderDetail.value.receiveMemo,
    attachmentFiles: orderDetail.value.attachmentFiles || [],
    acceptanceAttachmentFiles: orderDetail.value.acceptanceAttachmentFiles || [],
    equipmentContents: formatEquipmentContents()
  }
}

// 格式化设备内容
const formatEquipmentContents = () => {
  return (orderDetail.value.equipmentContents || []).map((item: any) => ({
    ...item,
    id: item.equipmentId
  }))
}

// 领用确认
const submitAcceptance = async () => {
  try {
    const result = await uni.showModal({
      title: '提示',
      content: '确认领用？',
      confirmText: '确定',
      cancelText: '取消'
    })

    if (result.confirm) {
      uni.showLoading({ title: '提交中...' })

      const requestData = {
        ...buildFlowOrderRequestData(),
        operationType: 'ACCEPTANCE'
      }

      await httpPost('/drsp_elf/warehouse/stock/flow/order/modify', requestData)
      uni.hideLoading()
      uni.showToast({
        title: '领用确认成功',
        icon: 'success'
      })
      setTimeout(() => {
        getOrderDetail()
      }, 1500)
    }
  } catch (error) {
    uni.hideLoading()
    console.error('领用确认失败:', error)
    uni.showToast({
      title: '领用确认失败',
      icon: 'none'
    })
  }
}

// 选择产品
const selectProduct = (products: any[]) => {
  orderDetail.value.equipmentContents = products
  uni.showToast({
    title: `已选择 ${products.length} 个产品`,
    icon: 'none'
  })
}

// 打开器械列表弹窗
const openEquipmentList = () => {
  if (equipmentListPopupRef.value) {
    equipmentListPopupRef.value.open()
  }
}

// 关闭器械列表弹窗
const closeEquipmentList = () => {
  if (equipmentListPopupRef.value) {
    equipmentListPopupRef.value.close()
  }
}
</script>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #00a8ff 0, #007bff 340rpx, #f7f7f7 494rpx);
}

.detail-page {
  flex: 1;
  overflow-y: auto;
  padding: 40rpx 0;
  padding-bottom: 200rpx;
}

.order-tag-card {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.detail-card {
//   background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.progress-section {
  padding: 40rpx 30rpx;
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;

  .company-info {
    display: flex;
    justify-content: space-between;
    margin-top: 30rpx;
    font-size: 24rpx;
    color: #666;
  }
}

.product-list {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}

.product-type {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;

  .product-type-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }

  .product-type-btn {
    background-color: #4080ff;
    color: #fff;
    padding: 16rpx 32rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
  }
}

.contentCard {
  background-color: #fff;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}

.Product {
  background-color: #e2f0fe;
  padding: 20rpx 40rpx;
  margin: 0 20rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  font-size: 24rpx;
  color: #999;
  position: relative;

  .product-name {
    font-size: 28rpx;
    font-weight: 600;
    margin-bottom: 10rpx;
    color: #000;
  }

  .product-brand {
    margin-bottom: 10rpx;
  }

  .product-type {
    margin-bottom: 10rpx;
  }

  .bottom-step {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .inventory {
      color: green;
    }

    .step {
      display: flex;
      align-items: center;
      color: #1890ff;
    }
  }
}

.content-wrapper {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}

.list-container {
  .stat-desc {
    font-size: 28rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 30rpx;
  }

  .stock-items {
    .stock-item {
      padding: 30rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .name {
        font-size: 28rpx;
        font-weight: 600;
        color: #333;
        display: block;
        margin-bottom: 10rpx;
      }

      .model {
        font-size: 24rpx;
        color: #666;
        display: block;
        margin-bottom: 10rpx;
      }

      .item-brand {
        font-size: 24rpx;
        color: #666;
        margin-bottom: 10rpx;
      }

      .item-stock {
        display: flex;
        justify-content: space-between;

        .stock-info {
          font-size: 24rpx;
          color: #666;

          .out-stock {
            color: #ff4d4f;
            font-weight: 600;
            margin-left: 10rpx;
          }
        }
      }
    }
  }
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  padding: 30rpx;
  border-top: 1rpx solid #eef2f6;
  z-index: 99;
}

.bottom-btn-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  padding: 30rpx;
  border-top: 1rpx solid #eef2f6;
  z-index: 99;
}

.bottom-btn-group {
  display: flex;
  gap: 20rpx;
}

.bottom-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32rpx;

  &.back-btn {
    background-color: #f5f5f5;
    color: #666;
  }

  &.delete-btn {
    background-color: #ff4d4f;
    color: #fff;
  }

  &.primary-btn {
    background-color: #4080ff;
    color: #fff;
  }

  &:active {
    opacity: 0.8;
  }
}

.form-section {
  margin-top: 30rpx;

  .form-item {
    margin-bottom: 30rpx;

    .form-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 20rpx;
    }
  }

  .upload-section {
    .upload-placeholder {
      padding: 40rpx;
      background-color: #f5f5f5;
      border-radius: 8rpx;
      text-align: center;
      color: #999;
      font-size: 24rpx;
    }
  }
}

.equipment-list {
  background-color: #fff;
  border-radius: 32rpx 32rpx 0 0;
  max-height: 80vh;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 40rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }

    .i-carbon-close {
      font-size: 40rpx;
      color: #666;
    }
  }

  .equipment-content {
    padding: 30rpx;
    max-height: 60vh;
    overflow-y: auto;
  }

  .equipment-table {
    .table-header {
      display: flex;
      background-color: #f8f9fa;
      padding: 20rpx 0;
      border-radius: 8rpx;

      .th {
        text-align: center;
        font-size: 28rpx;
        font-weight: 600;
        color: #333;
      }
    }

    .table-body {
      .tr {
        display: flex;
        padding: 30rpx 0;
        border-bottom: 1rpx solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .td {
          text-align: center;
          font-size: 26rpx;
          color: #666;
        }
      }
    }
  }
}
</style>