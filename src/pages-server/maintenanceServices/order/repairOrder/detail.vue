<!-- 维修工单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '维修工单详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-bg"></view>
      <view class="detail-card" v-if="orderDetail.status">
        <!-- 工单信息卡片 -->
        <view class="contentCard">
          <view class="order-item-level">
            <view class="order-item-level-title fcc">
              {{ orderDetail.sceneBriefResponse?.sceneName || '--' }}
            </view>
          </view>
          <view>
            <view class="mt16 fc">
              <text>单号：{{ orderNo }}</text>
              <image
                class="order-copy"
                :src="`${IMG_BASE_URL}/copy.png`"
                @click="copyOrderNo(orderNo)"
                style="width: 32rpx; height: 32rpx; margin-left: 16rpx"
              />
            </view>
            <view class="border mt11 mb15"></view>
            <view class="detail-deviceName">
              {{ orderDetail.deviceName }}-{{ orderDetail.faultType }}
            </view>
            <ItemLine class="mt12" label="报修机构" :content="orderDetail.customerName" />
            <ItemLine label="服务商" :content="orderDetail.tenantName" />
            <ItemLine :isSlot="true" label="优先级">
              <template v-slot:isSlot>
                <view
                  :style="`color: ${getPriorityColor(
                    orderDetail.priorityLevelDesc,
                  )}; line-height: 48rpx`"
                >
                  {{ orderDetail.priorityLevelDesc }}
                </view>
              </template>
            </ItemLine>
          </view>

          <view
            class="order-item-tag fcc"
            :style="{
              color: OrderStatus[orderDetail.customerOrderStatus]?.color,
              backgroundColor: OrderStatus[orderDetail.customerOrderStatus]?.tagBack,
            }"
          >
            {{ OrderStatus[orderDetail.customerOrderStatus]?.label }}
          </view>
        </view>

        <!-- 工单进度 -->
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgress"
          :data="eventList"
        />

        <!-- 报修信息 -->
        <BasicInfoCom :orderDetail="orderDetail" @openProgress="openProgress" />

        <!-- 维修信息 -->
        <FinishInfoCom
          :customerQueryFlag="true"
          v-if="finishInfo"
          :finishInfo="finishInfo"
          :orderDetail="orderDetail"
        />

        <!-- 验收信息 -->
        <CommentCom v-if="comment" :comment="comment" :orderDetail="orderDetail" />
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>

    <!-- 底部按钮 -->
    <!-- 工单预览按钮（已完成状态） -->
    <view class="bottomBtn fcc" v-if="isShowPreviewBtn">
      <uv-button
        type="primary"
        round
        @click="onPreview"
        :customStyle="{ borderRadius: '50rpx', width: '600rpx', height: '76rpx' }"
      >
        工单预览
      </uv-button>
    </view>

    <!-- 取消工单按钮（待处理状态） -->
    <view class="bottomBtn fcc" v-else-if="isShowCancelbtn">
      <uv-button
        type="primary"
        round
        @click="goCancel"
        :customStyle="{ borderRadius: '50rpx', width: '600rpx', height: '76rpx' }"
      >
        取消工单
      </uv-button>
    </view>

    <!-- 重新提交按钮（已驳回状态） -->
    <view class="bottomBtn f_c" v-else-if="isShowResetSubmit">
      <uv-button
        type="default"
        round
        @click="goCancel"
        :customStyle="{
          borderRadius: '50rpx',
          width: `300rpx`,
          height: '76rpx',
          marginLeft: '0rpx',
          marginRight: '20rpx',
          flex: 1,
          backgroundColor: '#ffffff',
          border: '1px solid #d1d1d1',
          color: '#333333',
        }"
      >
        取消工单
      </uv-button>
      <uv-button
        type="primary"
        round
        @click="onResetSubmit"
        :customStyle="{
          borderRadius: '50rpx',
          width: `300rpx`,
          height: '76rpx',
          marginLeft: '20rpx',
          flex: 1,
        }"
      >
        重新提交
      </uv-button>
    </view>

    <!-- 审批确认按钮（待确认状态） -->
    <view class="bottomBtn fcc" v-else-if="isShowAuditConfirm">
      <uv-button
        type="primary"
        round
        @click="onResetSubmit"
        :customStyle="{ borderRadius: '50rpx', width: '600rpx', height: '76rpx' }"
      >
        审批确认
      </uv-button>
    </view>

    <!-- 验收按钮（待验收状态） -->
    <view class="bottomBtn f_c" v-else-if="isShowCommentbtn">
      <uv-button
        type="default"
        round
        @click="onPreview"
        :customStyle="{
          borderRadius: '50rpx',
          width: `300rpx`,
          height: '76rpx',
          marginLeft: '0rpx',
          marginRight: '20rpx',
          flex: 1,
          backgroundColor: '#ffffff',
          border: '1px solid #d1d1d1',
          color: '#333333',
        }"
      >
        工单预览
      </uv-button>
      <uv-button
        type="primary"
        round
        @click="goEvaluate"
        :customStyle="{
          borderRadius: '50rpx',
          width: `300rpx`,
          height: '76rpx',
          marginLeft: '20rpx',
          flex: 1,
        }"
      >
        验收
      </uv-button>
    </view>

    <!-- 默认返回按钮 -->
    <!-- <view class="bottomBtn fcc" v-else-if="isShowBackBtn">
      <uv-button type="default" round @click="navigateBack" :customStyle="{ borderRadius: '50rpx', width: '600rpx', height: '76rpx' }">
        返回
      </uv-button>
    </view> -->

    <ProgressDialog ref="progressDialog" title="维修单工单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
// import OrderNoTag from '@/components/orderNoTag/index.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import BasicInfoCom from '../components/basicInfoCom.vue'
import FinishInfoCom from '../components/finishInfoCom.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import { timeFormat, copyToClipboard } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { OrderPriorityLevelList, maintenanceServicesOrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'
import ItemLine from '@/components/itemLine/index.vue'

// 定义组件名称
defineOptions({
  name: 'RepairOrderDetail',
})

// 响应式数据
const orderDetail = ref<any>({}) // 工单详情
const eventList = ref<any[]>([]) // 跟踪流程列表
const pageLoad = ref(false)
const progressDialog = ref<any>(null)

// 路由参数
const orderNo = ref('')
const status = ref('')
const from = ref('')
const active = ref('')

// 工单状态配置
const OrderStatus = maintenanceServicesOrderStatus

// 计算属性
const finishInfo = computed(() => {
  // 待确认 false
  if (['READY_CONFIRM'].includes(orderDetail.value.customerOrderStatus)) {
    return false
  }
  const statusShow = !['READY_HANDLE', 'CANCEL'].includes(orderDetail.value.customerOrderStatus)
  return statusShow && orderDetail.value.finishInfo
})

const isShowCommentbtn = computed(() => {
  return ['READY_COMMENT'].includes(orderDetail.value.customerOrderStatus)
})

const isShowCancelbtn = computed(() => {
  const statusList = ['READY_HANDLE']
  return statusList.includes(orderDetail.value.customerOrderStatus)
})

const isShowPreviewBtn = computed(() => {
  const statusList = ['FINISH']
  return statusList.includes(orderDetail.value.customerOrderStatus)
})

const isShowBackBtn = computed(() => {
  // 如果其他展示按钮没有展示则展示返回按钮
  return (
    !isShowCancelbtn.value &&
    !isShowCommentbtn.value &&
    !isShowResetSubmit.value &&
    !isShowAuditConfirm.value &&
    !isShowPreviewBtn.value
  )
})

const isShowResetSubmit = computed(() => {
  const statusList = ['REJECTED']
  return statusList.includes(orderDetail.value.customerOrderStatus)
})

const isShowAuditConfirm = computed(() => {
  const statusList = ['READY_CONFIRM']
  return (
    statusList.includes(orderDetail.value.customerOrderStatus) &&
    (active.value === 'READY_CONFIRM' || from.value === 'moreOrder')
  )
})

const comment = computed(() => {
  const isShow = !!orderDetail.value.commentFlag
  const statusShow = ['FINISH'].includes(orderDetail.value.customerOrderStatus)
  return isShow && statusShow && orderDetail.value.commentInfo
})

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  status.value = options?.status || ''
  from.value = options?.from || ''
  active.value = options?.active || ''
})

// 页面显示时重新获取数据（从其他页面返回时也会触发）
onShow(() => {
  if (orderNo.value) {
    init()
  }
})

// 初始化
const init = async () => {
  try {
    await getOrderAllEventList()
    await getRepairOrderDetail()
    pageLoad.value = true
  } catch (error) {
    console.error('初始化失败', error)
    pageLoad.value = true
  }
}

// 获取工单流程事件列表
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', { orderNo: orderNo.value })
    data.result.forEach((item: any) => {
      item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
    })
    eventList.value = data.result || []
  } catch (error) {
    console.error('获取流程列表失败', error)
  }
}

// 获取维修工单详情
const getRepairOrderDetail = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })
    const { data } = await httpGet('/drsp_elf/repair/order/detail', {
      orderNo: orderNo.value,
    })

    // 格式化时间
    data.finishTime = data.finishTime ? timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm') : ''
    data.visitTime = data.visitTime ? timeFormat(data.visitTime, 'YYYY-MM-DD HH:mm') : ''
    data.createTime = data.createTime ? timeFormat(data.createTime, 'YYYY-MM-DD HH:mm') : ''

    orderDetail.value = data
    uni.hideLoading()
  } catch (error) {
    console.error('获取工单详情失败', error)
    uni.hideLoading()
  }
}

// 打开进度弹窗
const openProgress = () => {
  if (progressDialog.value) {
    progressDialog.value.openDialog()
  }
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}

// 工单预览
const onPreview = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderDetail.value.orderNo}&customerQueryFlag=true`,
  })
}

// 跳转评价
const goEvaluate = () => {
  uni.navigateTo({
    url: `/pages-server/evaluate?orderNo=${orderNo.value}&from=RepairOrderDetail&type=repair`,
  })
}

// 取消工单
const goCancel = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/cancelOrder?orderNo=${orderNo.value}&from=RepairOrderDetail`,
  })
}

// 重新提交/审批确认
const onResetSubmit = () => {
  uni.navigateTo({
    url: `/pages-server/maintenanceServices/repair/index?orderNo=${orderNo.value}&orderStatus=${orderDetail.value.customerOrderStatus}&disabled=${orderDetail.value.source !== 0 ? 1 : 0}`,
  })
}

// 复制单号
const copyOrderNo = (orderNoToCopy: string) => {
  copyToClipboard(orderNoToCopy)
}

// 获取优先级颜色
const getPriorityColor = (priorityLevelDesc: string) => {
  let color = ''
  if (OrderPriorityLevelList && priorityLevelDesc) {
    const matchedElement = OrderPriorityLevelList.find(
      (element: any) => element.label === priorityLevelDesc,
    )
    if (matchedElement) {
      color = matchedElement.color
    }
  }
  return color
}
</script>
<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;

  .detail-page {
    overflow-y: auto;
    flex: 1;
    padding-bottom: 40rpx;
  }

  .detail-card {
    margin-top: -440rpx;
    padding-bottom: 200rpx;
  }
}

.detail-bg {
  width: 100%;
  height: 494rpx;
  background: linear-gradient(90deg, #00a8ff 0%, #007bff 100%);
  z-index: -1;
}

.contentCard {
  position: relative;
  padding: 54rpx 30rpx 40rpx;
  overflow: hidden;
  background: #fff;
  border-radius: 24rpx;
  margin: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
  margin-top: 0px;

  .order-item-level {
    min-width: 100rpx;
    height: 44rpx;
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 24rpx;
    border-bottom-right-radius: 10rpx;

    .order-item-level-title {
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, #899fff 0%, #475bff 100%);
      border-radius: 10rpx 0 10rpx 0;
      padding: 4rpx 12rpx;
    }
  }

  .order-item-tag {
    width: 160rpx;
    height: 50rpx;
    transform: rotate(40deg);
    font-size: 24rpx;
    position: absolute;
    top: 12rpx;
    right: -36rpx;
    font-family: PingFang-Regular;
  }

  .detail-deviceName {
    font-family: PingFang-Bold;
    font-weight: 600;
    font-size: 30rpx;
    color: #333333;
  }

  .order-copy {
    cursor: pointer;
  }

  .border {
    width: 100%;
    height: 2rpx;
    background-color: #eee;
  }

  .mt16 {
    margin-top: 32rpx;
  }

  .mt11 {
    margin-top: 22rpx;
  }

  .mb15 {
    margin-bottom: 30rpx;
  }

  .mt12 {
    margin-top: 24rpx;
  }
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120rpx;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  padding: 20rpx;
  box-sizing: border-box;
}

// 通用样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
.f_c {
  display: flex;
  justify-content: center;
}
.fc {
  display: flex;
  align-items: center;
}
.fb {
  display: flex;
  justify-content: space-between;
}
</style>
