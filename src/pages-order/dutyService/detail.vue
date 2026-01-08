<!-- 值守工单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '值守工单详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-card" v-if="orderDetail.status">
        <OrderNoTag :orderDetail="orderDetail">
          <!-- 插槽内容：展示地点和时间 -->
          <view class="duty-location">
            {{ getCenterName() }} / {{ orderDetail.stationName || '-' }}
          </view>
          <view class="duty-location">
            {{ orderDetail?.startTimeDesc }} /
            {{ formatTimeSlot(orderDetail.startTime, orderDetail.endTime) }}
          </view>
        </OrderNoTag>
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
        />
        <!-- 基本信息 -->
        <BasicInfoCom ref="basicInfoComRef" :orderDetail="orderDetail" :orderNo="orderNo" />
        <!-- 选择工程师 -->
        <SelectEngineer
          ref="selectEngineerRef"
          v-if="showSelectEngineer && isHomeAllOrderWithPermission"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
          :showCarTab="false"
        ></SelectEngineer>

        <!-- 出发到达信息 -->
        <view
          v-if="orderDetail.reachInfo?.reachTime"
          class="contentCard"
          :style="{
            margin: '20rpx',
            padding: '32rpx',
            backgroundColor: '#fff',
            borderRadius: '16rpx',
          }"
        >
          <view class="title fbc">
            <text class="detail-title">出发到达信息</text>
            <view v-if="orderDetail.locationMatch" class="location-match-tag">
              <text class="match-icon">✓</text>
              <text>位置匹配</text>
            </view>
          </view>
          <ItemLine
            label="距离"
            labelWidth="172rpx"
            :content="formatDistance(orderDetail.reachInfo.distance)"
          />

          <ItemLine
            label="到达时间"
            labelWidth="172rpx"
            :content="formatTime(orderDetail.reachInfo.reachTime)"
          />
          <ItemLine
            label="签到地址"
            labelWidth="172rpx"
            :content="orderDetail.reachInfo.signAddress || '-'"
            :isRows2="true"
          />
          <ItemLine
            label="签到类型"
            labelWidth="172rpx"
            :content="orderDetail.reachInfo.signTypeDesc || '-'"
          />
        </view>
        <!-- 完工信息 -->
        <view
          v-if="orderDetail.finishInfo?.finishTime"
          class="contentCard"
          :style="{
            margin: '20rpx',
            padding: '32rpx',
            backgroundColor: '#fff',
            borderRadius: '16rpx',
          }"
        >
          <view class="title fbc">
            <text class="detail-title">完工信息</text>
            <uv-button
              v-if="['READY_APPROVE', 'FINISH'].includes(orderDetail.status) && showPerformance"
              class="check-btn"
              @click="goPerformancePage"
              :customStyle="{
                width: '180rpx',
                height: '60rpx',
                fontSize: '24rpx',
                borderRadius: '8rpx',
                backgroundColor: '#1770ff',
                color: '#ffffff',
              }"
            >
              查看绩效
            </uv-button>
          </view>
          <ItemLine
            label="完工人"
            labelWidth="172rpx"
            :content="orderDetail.finishInfo.finishUserName || '-'"
          />
          <ItemLine
            label="完工时间"
            labelWidth="172rpx"
            :content="formatTime(orderDetail.finishInfo.finishTime) || '-'"
          />
          <ItemLine
            label="完工描述"
            labelWidth="172rpx"
            :content="orderDetail.finishInfo.finishDescription || '-'"
            :isRows2="true"
          />
          <ImageItemLine
            label="完工照片"
            labelWidth="172rpx"
            :imgs="orderDetail.finishInfo.finishFiles"
          />

          <ItemLine
            label="备注"
            labelWidth="172rpx"
            :content="orderDetail.finishInfo.memo || '-'"
            :isRows2="true"
          />
        </view>
        <!-- 审核信息 -->
        <view
          v-if="orderDetail.approveInfo?.approveTime"
          class="contentCard"
          :style="{
            margin: '20rpx',
            padding: '32rpx',
            backgroundColor: '#fff',
            borderRadius: '16rpx',
          }"
        >
          <view class="title fbc">
            <text class="detail-title">审核信息</text>
          </view>
          <ItemLine
            label="审核人"
            labelWidth="172rpx"
            :content="orderDetail.approveInfo?.approveUserName"
          />
          <ItemLine
            label="审核时间"
            labelWidth="172rpx"
            :content="formatTime(orderDetail.approveInfo?.approveTime)"
          />
          <ItemLine
            label="审核绩效值"
            labelWidth="172rpx"
            :content="orderDetail.approveInfo.totalScore"
          />

          <ImageItemLine
            label="审核照片"
            labelWidth="172rpx"
            :imgs="orderDetail.approveInfo.approveFileUrls"
          />
          <ItemLine
            v-if="orderDetail.approveInfo?.memo || orderDetail.memo"
            label="审核备注"
            labelWidth="172rpx"
            :content="orderDetail.approveInfo?.memo || orderDetail.memo || '-'"
            :isRows2="true"
          />
        </view>
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>
    <view class="selectEngineerCard fc" v-if="engineerUserList.length">
      <view class="title">已选{{ engineerUserList.length }}人：</view>
      <view class="selectEngineer h-scrollbar fc">
        <view class="selectEngineer-item" v-for="(item, index) in engineerUserList" :key="index">
          <image
            class="selectEngineer-avatar"
            :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
            alt=""
            style="width: 100rpx; height: 100rpx"
          />
          <view class="selectEngineer-name fcc">
            <view class="engineer-name-span" v-if="item.userNo === ownerUserNo">
              <view class="owner-icon-wrapper">
                <view class="owner-icon">责</view>
              </view>
            </view>
            <text>{{ item.name }}</text>
          </view>
        </view>
      </view>
    </view>
    <DetailBtn
      ref="detailBtnRef"
      v-if="shouldShowDetailBtn"
      :orderDetail="orderDetail"
      :type="1"
      :orgTree="orgTree"
      @success="replaceList"
      @assistReach="init"
    />
    <view
      v-if="['READY_ACCEPTANCE'].includes(status) && isHomeAllOrderWithPermission"
      class="flex-space-between footer"
    >
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickModify"
        >
          修改
        </uv-button>
      </view>
      <view class="btn-item" style="margin-left: 20rpx">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickPreview"
        >
          预览
        </uv-button>
      </view>
      <view class="btn-item" style="margin-left: 20rpx">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickShare"
        >
          分享
        </uv-button>
      </view>
    </view>
    <!-- 已完成状态显示预览按钮 -->
    <!-- <BottomBtn
      :isShowBack="true"
      label="工单预览"
      v-if="['FINISH'].includes(status)"
      @click="onClickPreview"
    ></BottomBtn> -->

    <ProgressDialog ref="progressDialogRef" title="值守单工单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, provide, nextTick } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus, OrderOperates } from '@/utils/enums'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import OrderNoTag from '@/pages-order/dutyService/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import BasicInfoCom from '@/pages-order/dutyService/components/basicInfoCom.vue'
import SelectEngineer from '@/pages-order/repairOrder/components/selectEngineer.vue'
import DetailBtn from '@/pages-order/dutyService/components/detailBtn.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const engineerUserList = ref<any[]>([])
const ownerUserNo = ref('')
const showPerformance = ref(false) // 是否展示绩效信息

// 路由参数
const extStatus = ref('')
const orderNo = ref('')
const status = ref('')
const from = ref('')
const groupCode = ref('')

// 组件引用
const progressDialogRef = ref<any>(null)
const basicInfoComRef = ref<any>(null)
const selectEngineerRef = ref<any>(null)
const detailBtnRef = ref<any>(null)

// 计算属性
const showSelectEngineer = computed(() => {
  const orderStatus_bool =
    ['READY_DISPATCH', 'BACK'].includes(orderDetail.value.status) &&
    groupCode.value === 'centerOrderManagement'
  return orderStatus_bool
})

// 扩展的校验逻辑：检查是否满足 home-allOrder 的所有条件
const isHomeAllOrderWithPermission = computed(() => {
  console.log('from.value', from.value)
  // 直接展示
  if (from.value === 'home-allOrder') {
    return true
  }

  // 待派单状态：此时还没有分配工程师，直接允许显示
  if (orderDetail.value.status === 'READY_DISPATCH') {
    return true
  }

  // 已退单状态：允许显示（用于改派和取消工单）
  if (orderDetail.value.status === 'BACK') {
    return true
  }

  // 状态条件：详情接口返回的status在指定状态列表里[待接单、待到达、待出发、待完工、挂起中、待审核]
  const allowedStatuses = [
    'READY_ACCEPT',
    'READY_REACH',
    'READY_TO_GO',
    'READY_COMPLETE',
    'HANG',
    'READY_APPROVE',
  ]
  if (!allowedStatuses.includes(orderDetail.value.status)) {
    return false
  }

  // 工程师权限条件：详情接口返回的engineerIds里包含当前登录用户的userId
  try {
    const userStore = useUserStore()
    const currentUserId = userStore.userInfo?.userId

    if (!currentUserId) {
      return false
    }

    // 检查 engineerIds 数组是否包含当前用户ID
    const engineerIds = orderDetail.value.engineerIds || []
    return engineerIds.includes(currentUserId)
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return false
  }
})

// 根据 groupCode 和状态判断是否显示工具箱和底部按钮
const shouldShowDetailBtn = computed(() => {
  const currentStatus = orderDetail.value.status
  const currentGroupCode = groupCode.value

  // 如果明确传递了 groupCode，按照新规则判断
  if (currentGroupCode) {
    // 如果是 centerOrderManagement，在 READY_DISPATCH、BACK、READY_APPROVE 状态显示
    if (currentGroupCode === 'centerOrderManagement') {
      return ['READY_DISPATCH', 'BACK', 'READY_APPROVE'].includes(currentStatus)
    }

    // 如果是 myOrderTasks，在 READY_ACCEPT、READY_REACH、READY_COMPLETE 状态显示
    if (currentGroupCode === 'myOrderTasks') {
      return ['READY_ACCEPT', 'READY_REACH', 'READY_COMPLETE'].includes(currentStatus)
    }

    // 如果 groupCode 不是这两个值，不显示
    return false
  }

  // 如果没有传递 groupCode，使用原有的权限判断逻辑（用于 home-allOrder 等情况）
  return isHomeAllOrderWithPermission.value
})

// 时间格式化
const timeFormatStr = (val: string) => {
  return val ? timeFormat(val, 'YYYY-MM-DD HH:mm') : ''
}

const formatTime = (val: string | number | null) => {
  if (!val) return '-'
  return timeFormatStr(String(val))
}

// 格式化距离（米转公里）
const formatDistance = (val: number | string | null) => {
  if (val === undefined || val === null) return '-'
  const distance = typeof val === 'string' ? parseFloat(val) : val
  if (isNaN(distance)) return '-'
  if (distance >= 1000) {
    return `${(distance / 1000).toFixed(2)}公里`
  }
  return `${distance.toFixed(2)}米`
}

// 获取中心名称
const getCenterName = () => {
  return orderDetail.value?.centerName || orderDetail.value?.planGroupName || '-'
}

// 格式化时间段
const getTimestamp = (time: string | number | null) => {
  if (time === null || time === undefined || time === '') return null
  const num = Number(time)
  if (!Number.isNaN(num) && num > 0) {
    return num
  }
  const parsed = new Date(String(time)).getTime()
  return Number.isNaN(parsed) ? null : parsed
}

const formatTimeSlot = (startTime: string | number | null, endTime: string | number | null) => {
  const startTimestamp = getTimestamp(startTime)
  const endTimestamp = getTimestamp(endTime)
  if (!startTimestamp && !endTimestamp) return '-'
  const start = startTimestamp ? timeFormat(String(startTimestamp), 'HH:mm') : ''
  const end = endTimestamp ? timeFormat(String(endTimestamp), 'HH:mm') : ''
  if (start && end) {
    return `${start}-${end}`
  }
  return start || end || '-'
}

// KeyToLabel 方法
const keyToLabel = (k: string, a: any[]) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}

// 页面加载
onLoad((params) => {
  extStatus.value = params.extStatus || ''
  orderNo.value = params.orderNo || ''
  status.value = params.status || ''
  from.value = params.from || ''
  groupCode.value = params.groupCode || ''

  init()
  getOrderAllEventList()
})

// // 页面显示时刷新数据
// onShow(() => {
//   // 只有在页面已经加载完成后才刷新数据，避免首次加载时重复请求
//   if (pageLoad.value && orderNo.value) {
//     console.log('页面显示，刷新工单详情数据')
//     init()
//     getOrderAllEventList()
//   }
// })

// 获取工单跟踪流程
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: orderNo.value,
    })

    if (data && data.result) {
      data.result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormatStr(item.createTime) : ''
      })
      eventList.value = data.result
    }
    console.log('工单跟踪流程', eventList.value)
  } catch (error) {
    console.error('获取工单跟踪流程失败', error)
  }
}

// 初始化
const init = async () => {
  try {
    await getDutyDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 获取值守工单详情
const getDutyDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    const { data } = await httpGet('/drsp_elf/duty/order/detail', {
      orderNo: orderNo.value,
    })

    if (data) {
      handleData(data)
      await queryOrgTree()

      // 调用子组件方法
      if (basicInfoComRef.value && basicInfoComRef.value.getOrderAllEventList) {
        basicInfoComRef.value.getOrderAllEventList()
      }
    }
  } catch (error) {
    console.error('获取工单详情失败', error)
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 处理数据
const handleData = (data: any) => {
  // 格式化时间字段（如果存在时间戳，则格式化；如果已有Desc字段，则保留）
  data.startTime = data.startTime ? timeFormatStr(data.startTime) : ''
  data.endTime = data.endTime ? timeFormatStr(data.endTime) : ''
  data.departureTime = data.departureTime ? timeFormatStr(data.departureTime) : ''
  data.arrivalTime = data.arrivalTime ? timeFormatStr(data.arrivalTime) : ''
  data.createTime = data.createTime ? timeFormatStr(data.createTime) : ''
  data.acceptedTime = data.acceptedTime ? timeFormatStr(data.acceptedTime) : ''
  data.dispatchTime = data.dispatchTime ? timeFormatStr(data.dispatchTime) : ''
  data.reachTime = data.reachTime ? timeFormatStr(data.reachTime) : ''
  data.visitTime = data.visitTime ? timeFormatStr(data.visitTime) : ''
  data.finishTime = data.finishTime ? timeFormatStr(data.finishTime) : ''
  data.approveTime = data.approveTime ? timeFormatStr(data.approveTime) : ''

  orderDetail.value = data

  // 如果status、extStatus没有值，则使用返回数据中的值进行赋值
  if (!status.value && data.status) {
    status.value = data.status
  }
  if (!extStatus.value && data.extStatus) {
    extStatus.value = data.extStatus
  }

  uni.setStorageSync('dutyOrderDetail', JSON.stringify(data))

  // 获取绩效权限配置
  getConfigmoduleList()
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree', {
      source: 'all',
    })

    if (data && data.result) {
      orgTree.value = data.result
    }

    uni.hideLoading()
    pageLoad.value = true
  } catch (error) {
    console.error('获取服务站列表失败', error)
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 点击修改
const onClickModify = () => {
  uni.navigateTo({
    url: `/pages-order/dutyService/complete?orderNo=${orderDetail.value.orderNo}&status=READY_COMPLETE&isModify=1`,
  })
}

// 点击预览
const onClickPreview = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderDetail.value.orderNo}`,
  })
}

// 点击分享
const onClickShare = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/shareOrder?qrcode=${orderDetail.value.shareLink}`,
  })
}

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 打开进度弹窗
const openProgressDialog = () => {
  if (progressDialogRef.value) {
    progressDialogRef.value.openDialog()
  }
}

// 工程师选择变化
const engineerListChange = (e: any) => {
  engineerUserList.value = e.engineerUserList
  ownerUserNo.value = e.ownerUserNo
}

// 设置变更的服务站信息
const setChangeProvderInfo = (org: any) => {
  if (org && orderDetail.value) {
    orderDetail.value.providerId = org.id
  }
}

// 替换列表（操作完成后的跳转逻辑）
const replaceList = async () => {
  const list = [
    { status: 'READY_DISPATCH', back: true, goStatus: '' },
    { status: 'BACK', back: true, goStatus: '' },
    { status: 'ASSIST', back: true, goStatus: '' },
    { status: 'READY_ACCEPT', back: false, goStatus: 'READY_REACH' },
    { status: 'READY_REACH', back: false, goStatus: 'READY_COMPLETE' },
    { status: 'READY_TO_GO', back: false, goStatus: 'READY_REACH' },
    { status: 'HANG', back: false, goStatus: 'READY_COMPLETE' },
  ]

  const current = list.find((v) => v.status === status.value)
  if (current?.back) {
    uni.navigateBack({
      delta: 2,
    })
  } else if (current) {
    uni.redirectTo({
      url: `/pages-order/dutyService/detail?orderNo=${orderNo.value}&from=home-allOrder&status=${current.goStatus}`,
    })
    await init()
  }
}

// 请求是否展示绩效权限
const getConfigmoduleList = async () => {
  try {
    const { providerId } = orderDetail.value
    if (!providerId) return
    const res: any = await httpGet('/drsp_elf/provider/config/module/list', { providerId })
    console.log('获取到的配置模块列表:', res)
    showPerformance.value = res?.data?.result?.includes('PERFORMANCE')
  } catch (error) {
    console.error('获取配置模块列表失败:', error)
  }
}

// 去绩效查看页面
const goPerformancePage = () => {
  console.log('goPerformancePage', orderDetail.value.orderNo, orderDetail.value)
  uni.navigateTo({
    url: `/pages-order/dutyService/performance?orderNo=${orderDetail.value.orderNo}`,
  })
}

// 提供给子组件的数据
provide('detail', {
  orderDetail,
  eventList,
  orgTree,
  engineerUserList,
  ownerUserNo,
  extStatus: computed(() => extStatus.value),
  orderNo: computed(() => orderNo.value),
  status: computed(() => status.value),
  from: computed(() => from.value),
  isHomeAllOrderWithPermission,
  timeFormat: timeFormatStr,
  keyToLabel,
  getOrderAllEventList: () => {
    if (orderDetail.value.status === 'READY_COMPLETE') {
      getDutyDetail()
    }
  },
  init,
  getDutyDetail,
  queryOrgTree,
  goBack,
  openProgressDialog,
  replaceList,
})
</script>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #1890ff 0, #096dd9 280rpx, #f5f7fa 480rpx);

  .detail-page {
    overflow-y: auto;
    flex: 1;
    padding: 32rpx 0;
  }
}

.contentCard {
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06) !important;
  border: 1rpx solid rgba(0, 0, 0, 0.04) !important;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8rpx 28rpx rgba(0, 0, 0, 0.1) !important;
  }

  .title {
    .detail-title {
      font-family: PingFangSC-Bold;
      position: relative;
      padding-left: 28rpx;
      font-size: 34rpx;
      color: #1a1a1a;
      line-height: 60rpx;
      margin-bottom: 28rpx;
      font-weight: 600;
      letter-spacing: 0.5rpx;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 8rpx;
        background: linear-gradient(180deg, #1890ff 0%, #096dd9 100%);
        width: 8rpx;
        height: 44rpx;
        border-radius: 4rpx;
        box-shadow: 0 2rpx 8rpx rgba(24, 144, 255, 0.3);
      }
    }
  }

  .process-list {
    .process-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 32rpx;
      position: relative;

      &:not(:last-child)::after {
        content: '';
        position: absolute;
        left: 8rpx;
        top: 32rpx;
        width: 2rpx;
        height: calc(100% + 16rpx);
        background-color: #e5e5e5;
      }

      .process-dot {
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        background-color: #51c318;
        margin-right: 24rpx;
        margin-top: 8rpx;
        flex-shrink: 0;
      }

      .process-content {
        flex: 1;

        .process-text {
          font-size: 28rpx;
          color: #333;
          margin-bottom: 8rpx;
        }

        .process-user {
          font-size: 24rpx;
          color: #666;
          margin-bottom: 4rpx;
        }

        .process-time {
          font-size: 24rpx;
          color: #999;
        }
      }
    }
  }

  .empty-process {
    text-align: center;
    color: #999;
    font-size: 28rpx;
    padding: 40rpx 0;
  }

  .location-match-tag {
    display: flex;
    align-items: center;
    padding: 10rpx 20rpx;
    background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%);
    border-radius: 12rpx;
    font-size: 24rpx;
    color: #0369a1;
    font-weight: 500;
    box-shadow: 0 2rpx 8rpx rgba(3, 105, 161, 0.15);

    .match-icon {
      margin-right: 8rpx;
      font-weight: bold;
      font-size: 26rpx;
    }
  }
}

.approve-result-tag {
  display: inline-block;
  padding: 8rpx 20rpx;
  background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%);
  border-radius: 24rpx;
  font-size: 26rpx;
  color: #0369a1;
  line-height: 40rpx;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(3, 105, 161, 0.15);
}

.check-btn {
  padding: 12rpx 24rpx;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  color: white;
  border-radius: 12rpx;
  font-size: 26rpx;
  font-weight: 500;
  box-shadow: 0 4rpx 12rpx rgba(24, 144, 255, 0.3);
}

.footer {
  height: 144rpx;
  background-color: #fff;
  box-shadow: 0 -4rpx 20rpx 0 rgba(0, 0, 0, 0.08);
  padding: 0 32rpx;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(10rpx);

  .btn-item {
    flex: 1;
    margin-right: 20rpx;
  }
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-space-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.selectEngineerCard {
  position: fixed;
  bottom: 144rpx;
  left: 0;
  right: 0;
  background-color: #fff;
  padding: 28rpx 32rpx;
  box-shadow: 0 -4rpx 20rpx 0 rgba(0, 0, 0, 0.1);
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
  z-index: 998;
  backdrop-filter: blur(10rpx);

  .title {
    font-size: 30rpx;
    color: #1a1a1a;
    margin-bottom: 24rpx;
    font-weight: 600;
    letter-spacing: 0.5rpx;
  }

  .selectEngineer {
    display: flex;
    gap: 24rpx;
    overflow-x: auto;
    padding: 8rpx 0;

    .selectEngineer-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
      width: 128rpx;
      transition: transform 0.2s ease;

      &:active {
        transform: scale(0.95);
      }

      .selectEngineer-avatar {
        width: 104rpx;
        height: 104rpx;
        border-radius: 50%;
        margin-bottom: 16rpx;
        box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
        border: 3rpx solid #fff;
      }

      .selectEngineer-name {
        font-size: 26rpx;
        color: #333;
        position: relative;
        font-weight: 500;

        .engineer-name-span {
          position: relative;
          display: inline-block;

          .owner-icon-wrapper {
            position: absolute;
            top: -12rpx;
            right: -24rpx;
            width: 36rpx;
            height: 36rpx;
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2rpx 8rpx rgba(255, 71, 90, 0.4);

            .owner-icon {
              font-size: 22rpx;
              color: #fff;
              font-weight: bold;
            }
          }
        }
      }
    }
  }

  .h-scrollbar {
    overflow-x: auto;
  }
}
.amount-tag {
  display: inline-block;
  margin-left: 16rpx;
  padding: 4rpx 16rpx;
  background: linear-gradient(135deg, #fff5f5 0%, #ffe5e5 100%);
  color: #ff4d4f;
  font-weight: 600;
  border-radius: 8rpx;
  font-size: 26rpx;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.15);
}

.duty-location {
  font-size: 26rpx;
  color: #555;
  line-height: 40rpx;
  font-weight: 400;
  letter-spacing: 0.5rpx;
}
</style>
