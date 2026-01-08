<template>
  <view class="duty-order-item" @tap="goPage(item)">
    <!-- NEW标签 -->
    <view v-if="item.isNew" class="new-tag">NEW</view>

    <!-- 工单号和状态 -->
    <view class="order-header">
      <view class="order-no-wrapper">
        <view class="order-no">{{ item.orderNo || '-' }}</view>
        <image
          v-if="item.orderNo"
          class="order-copy"
          :src="`${IMG_BASE_URL}/copy.png`"
          @tap.stop="copyOrderNo(item.orderNo)"
        />
      </view>
      <view class="order-status-btn" :class="getStatusClass(item.status)">
        {{ item.statusDesc || getStatusText(item.status) }}
      </view>
    </view>

    <!-- 描述信息 -->
    <view class="order-desc">{{ getCenterName(item) }} / {{ item.stationName || '-' }}</view>
    <view class="order-desc">
      {{ item.startTimeDesc }} /
      {{ formatTimeSlot(item.startTime, item.endTime) }}
    </view>

    <!-- 标签 -->
    <view class="order-tags">
      <view class="tag tag-duty">值守单</view>
      <view v-if="item.planName || item.planCode" class="tag tag-plan">计划单</view>
      <view v-if="item.totalScore !== undefined && item.totalScore !== null" class="tag tag-price">
        ¥{{ item.totalScore }}
      </view>
      <view
        v-if="item.responseStatus"
        class="tag"
        :class="getResponseStatusClass(item.responseStatus)"
      >
        {{ item.responseStatus }}
      </view>
    </view>

    <!-- 行动按钮 -->
    <view v-if="showGrabButton" class="order-action">
      <uv-button
        type="primary"
        size="small"
        :loading="snatchLoading"
        :disabled="snatchLoading"
        color="#3c9cff"
        @tap.stop="handleSnatch"
      >
        {{ snatchLoading ? '抢单中...' : '抢单' }}
      </uv-button>
    </view>

    <!-- 详细信息 -->
    <view class="order-details" v-show="isExpanded">
      <view class="detail-item">
        <text class="detail-label">实施日期:</text>
        <text class="detail-value">
          {{ formatSingleDate(item.startTime) || item.startTimeDesc || '-' }}
        </text>
      </view>
      <view class="detail-item">
        <text class="detail-label">实施地址:</text>
        <text class="detail-value">{{ item.address || item.contactAddress || '-' }}</text>
      </view>
      <view class="detail-item">
        <text class="detail-label">中心 | 工位:</text>
        <text class="detail-value">{{ getCenterName(item) }}/{{ item.stationName || '-' }}</text>
      </view>
      <view class="detail-item">
        <text class="detail-label">排班/时段:</text>
        <text class="detail-value">
          {{ item.startTimeDesc }} / {{ formatTimeSlot(item.startTime, item.endTime) }}
        </text>
      </view>
      <view class="detail-item" v-if="getOrderPool(item)">
        <text class="detail-label">工单池:</text>
        <text class="detail-value">{{ getOrderPool(item) }}</text>
      </view>
      <view class="detail-item">
        <text class="detail-label">发布时间:</text>
        <text class="detail-value">
          {{ formatPublishTime(item.createTime) || item.createTimeDesc || '-' }}
        </text>
      </view>
    </view>

    <!-- 查看更多 -->
    <view class="view-more" @tap.stop="toggleExpand">
      <text>{{ isExpanded ? '点击收起' : '点击查看更多' }}</text>
      <text class="arrow" :class="{ expanded: isExpanded }">▶</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { formatDate, getFaceVerified } from '@/utils/index'
import { httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'DutyOrderItem',
})

const props = defineProps({
  item: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  showGrabButton: {
    type: Boolean,
    default: false,
  },
  groupCode: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['snatch-success'])

const isExpanded = ref(false)
const snatchLoading = ref(false)

// 格式化价格
const formatPrice = (price: number | string) => {
  if (price === null || price === undefined) return '0.00'
  const num = typeof price === 'string' ? parseFloat(price) : price
  if (isNaN(num)) return '0.00'
  return num.toFixed(2)
}

// 格式化单个日期
const formatSingleDate = (timestamp: string | number | null) => {
  if (!timestamp) return ''
  try {
    return formatDate(String(timestamp), 'yyyy-MM-dd')
  } catch (error) {
    console.error('日期格式化失败:', error)
    return ''
  }
}

// 格式化发布时间
const formatPublishTime = (timestamp: string | number | null) => {
  if (!timestamp) return ''
  try {
    return formatDate(String(timestamp), 'yyyy-MM-dd hh:mm:ss')
  } catch (error) {
    console.error('时间格式化失败:', error)
    return ''
  }
}

// 格式化时间戳
const formatTime = (timestamp: string | number | null) => {
  if (!timestamp) return ''
  try {
    // 如果已经有格式化后的描述字段，优先使用
    return formatDate(String(timestamp), 'yyyy-MM-dd hh:mm')
  } catch (error) {
    console.error('时间格式化失败:', error)
    return ''
  }
}

// 获取中心名称
const getCenterName = (item: any) => {
  return item.planGroupName || item.centerName || '-'
}

// 获取排班信息
const getShiftInfo = (item: any) => {
  // 如果有 shiftInfo 或 shiftName，直接使用
  if (item.shiftInfo) return item.shiftInfo
  if (item.shiftName) return item.shiftName
  // 如果没有，返回默认值
  return '-'
}

// 获取工单池信息
const getOrderPool = (item: any) => {
  return item.orderPool || item.poolName || ''
}

// 格式化日期范围
const formatDateRange = (startTime: string | number | null, endTime: string | number | null) => {
  if (!startTime && !endTime) return '-'
  const start = startTime ? formatDate(String(startTime), 'yyyy-MM-dd') : ''
  const end = endTime ? formatDate(String(endTime), 'yyyy-MM-dd') : ''
  if (start && end) {
    return `${start} 至 ${end}`
  }
  return start || end || '-'
}

// 格式化时段
const formatTimeSlot = (startTime: string | number | null, endTime: string | number | null) => {
  if (!startTime && !endTime) return '-'
  const start = startTime ? formatDate(String(startTime), 'hh:mm') : ''
  const end = endTime ? formatDate(String(endTime), 'hh:mm') : ''
  if (start && end) {
    return `${start}-${end}`
  }
  return start || end || '-'
}

// 获取状态文本（备用，优先使用接口返回的 statusDesc）
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    READY_CONFIRM: '待确认',
    REJECTED: '已驳回',
    READY_REPLY: '待回复',
    READY_DISPATCH: '待派单',
    CANCEL: '已取消',
    READY_ACCEPT: '待接单',
    BACK: '已退单',
    READY_TO_GO: '待出发',
    READY_REACH: '待到达',
    READY_COMPLETE: '待完工',
    HANG: '挂起中',
    READY_ACCEPTANCE: '待验收',
    READY_APPROVE: '待审核',
    FINISH: '已完工',
    DISCARD: '已作废',
    CLOSE: '已关单',
  }
  return statusMap[status] || status || '未知状态'
}

// 获取状态样式类
const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    READY_CONFIRM: 'status-pending',
    REJECTED: 'status-rejected',
    READY_REPLY: 'status-pending',
    READY_DISPATCH: 'status-pending',
    CANCEL: 'status-cancel',
    READY_ACCEPT: 'status-pending',
    BACK: 'status-back',
    READY_TO_GO: 'status-pending',
    READY_REACH: 'status-pending',
    READY_COMPLETE: 'status-pending',
    HANG: 'status-hang',
    READY_ACCEPTANCE: 'status-pending',
    READY_APPROVE: 'status-pending',
    FINISH: 'status-completed',
    DISCARD: 'status-discard',
    CLOSE: 'status-closed',
  }
  return classMap[status] || 'status-default'
}

// 响应状态标签样式
const getResponseStatusClass = (status: string) => {
  if (status === '超时') return 'tag-timeout'
  if (['正常', '按时'].includes(status)) return 'tag-normal'
  return 'tag-response-default'
}

// 切换展开/收起
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

// 跳转到详情页
const goPage = (item: any) => {
  // 存储订单详情到本地存储
  uni.setStorageSync('dutyOrderDetail', JSON.stringify(item))

  const groupCodeParam = props.groupCode ? `&groupCode=${props.groupCode}` : ''
  uni.navigateTo({
    url: `/pages-order/dutyService/detail?orderNo=${item.orderNo}&status=${item.status}${groupCodeParam}`,
  })
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  uni.setClipboardData({
    data: orderNo,
    success: () => {
      uni.showToast({
        title: '已复制该单号',
        icon: 'none',
      })
    },
  })
}

// 抢单
const handleSnatch = async () => {
  if (snatchLoading.value) return
  const passed = getFaceVerified()
  if (!passed) return
  if (!props.item?.orderNo) {
    uni.showToast({
      title: '工单信息缺失',
      icon: 'none',
    })
    return
  }

  try {
    snatchLoading.value = true
    uni.showLoading({ title: '抢单中...' })
    await httpPost('/drsp_elf/order/accept', {
      orderNo: props.item.orderNo,
    })
    uni.hideLoading()
    uni.showToast({
      title: '抢单成功',
      icon: 'success',
    })
    emit('snatch-success', props.item)
  } catch (error) {
    uni.hideLoading()
    uni.showToast({
      title: '抢单失败，请重试',
      icon: 'none',
    })
    console.error('抢单失败:', error)
  } finally {
    snatchLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.duty-order-item {
  margin: 0 32rpx 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 32rpx 32rpx;
  position: relative;
  overflow: hidden;

  .new-tag {
    position: absolute;
    top: 0;
    left: 0;
    background-color: #ff4757;
    color: #fff;
    font-size: 20rpx;
    padding: 4rpx 12rpx;
    border-bottom-right-radius: 8rpx;
    font-weight: 600;
  }

  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;
    margin-top: 8rpx;

    .order-no-wrapper {
      display: flex;
      align-items: center;
      flex: 1;
    }

    .order-no {
      font-size: 32rpx;
      font-weight: 600;
      color: #1e293b;
    }

    .order-copy {
      width: 32rpx;
      height: 32rpx;
      margin-left: 12rpx;
      transition: transform 0.2s ease;

      &:active {
        transform: scale(0.9);
      }
    }

    .order-status-btn {
      padding: 8rpx 16rpx;
      border-radius: 8rpx;
      font-size: 24rpx;
      font-weight: 500;

      &.status-closed,
      &.status-completed {
        background-color: #e0f2fe;
        color: #0369a1;
      }

      &.status-pending {
        background-color: #fef3c7;
        color: #d97706;
      }

      &.status-rejected {
        background-color: #fee2e2;
        color: #dc2626;
      }

      &.status-cancel {
        background-color: #f3f4f6;
        color: #6b7280;
      }

      &.status-back {
        background-color: #fef3c7;
        color: #d97706;
      }

      &.status-hang {
        background-color: #fce7f3;
        color: #be185d;
      }

      &.status-discard {
        background-color: #f3f4f6;
        color: #6b7280;
      }

      &.status-default {
        background-color: #f1f5f9;
        color: #64748b;
      }
    }
  }

  .order-desc {
    font-size: 28rpx;
    color: #334155;
    margin-bottom: 16rpx;
    line-height: 1.5;
  }

  .order-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 24rpx;

    .tag {
      padding: 4rpx 12rpx;
      border-radius: 4rpx;
      font-size: 22rpx;
      font-weight: 500;

      &.tag-duty {
        background-color: #dbeafe;
        color: #1e40af;
      }

      &.tag-plan {
        background-color: #e0f2fe;
        color: #0369a1;
      }

      &.tag-price {
        background-color: transparent;
        color: #ef4444;
        font-weight: 600;
      }

      &.tag-priority {
        background-color: #fef3c7;
        color: #d97706;
      }

      &.tag-timeout {
        background-color: #fee2e2;
        color: #b91c1c;
      }

      &.tag-normal {
        background-color: #dcfce7;
        color: #15803d;
      }

      &.tag-response-default {
        background-color: #e2e8f0;
        color: #475569;
      }
    }
  }

  .order-action {
    margin-bottom: 24rpx;

    :deep(.uv-button) {
      min-width: 160rpx;
    }
  }

  .order-details {
    .detail-item {
      display: flex;
      margin-bottom: 12rpx;
      font-size: 26rpx;
      line-height: 1.6;

      .detail-label {
        color: #64748b;
        min-width: 160rpx;
        flex-shrink: 0;
      }

      .detail-value {
        color: #1e293b;
        flex: 1;
        word-break: break-all;
      }
    }
  }

  .view-more {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-top: 16rpx;
    padding-top: 16rpx;
    border-top: 1rpx solid #f1f5f9;
    color: #0366ff;
    font-size: 26rpx;

    .arrow {
      margin-left: 8rpx;
      transition: transform 0.3s;
      display: inline-block;

      &.expanded {
        transform: rotate(90deg);
      }
    }
  }
}
</style>
