<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    v-if="isShowTrafficPerformance"
  >
    <view class="detail-title">交通补贴</view>
    <uv-collapse v-model="activeName" accordion>
      <uv-collapse-item
        :name="11"
        :title="`${performanceSubsidyContents.userName || '--'}(${performanceSubsidyContents.phone || '--'}) ${performanceSubsidyContents.subsidyScore || 0}分`"
      >
        <traffic-item :info="performanceSubsidyContents" />
      </uv-collapse-item>
    </uv-collapse>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import TrafficItem from './trafficItem.vue'

// 定义Props
interface OrderDetail {
  performance?: {
    performanceSubsidyContents?: Array<{
      userName?: string
      phone?: string
      subsidyScore?: number
      extraInfo?: any
      [key: string]: any
    }>
  }
  moduleConfig?: string[]
  [key: string]: any
}

const props = defineProps<{
  orderDetail: OrderDetail
}>()

// 响应式数据
const activeName = ref(0)

// 计算属性
const performanceSubsidyContents = computed(() => {
  const performanceSubsidyContents =
    props.orderDetail?.performance?.performanceSubsidyContents?.[0] || {}
  const extraInfo = performanceSubsidyContents?.extraInfo
  return {
    ...performanceSubsidyContents,
    ...extraInfo,
  }
})

const isShowTrafficPerformance = computed(() => {
  return (
    props.orderDetail?.performance?.performanceSubsidyContents?.length &&
    props.orderDetail?.moduleConfig?.includes('SUBSIDY')
  )
})
</script>

<style lang="scss" scoped>
.contentCard {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx; /* 0.2667rem * 75 = 20rpx */
    font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
    color: #000000;
    margin-bottom: 36rpx; /* 0.48rem * 75 = 36rpx */
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff; /* $theme 替换为具体颜色值 */
      width: 8rpx; /* 0.1067rem * 75 = 8rpx */
      height: 40rpx; /* 0.5333rem * 75 = 40rpx */
      border-radius: 4rpx; /* 0.0533rem * 75 = 4rpx */
    }
  }
}

.performance {
  .performance-item {
    background: #f9fafe;
    border-radius: 8rpx; /* 0.1067rem * 75 = 8rpx */
    padding: 32rpx 32rpx 20rpx; /* 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx */
    line-height: 40rpx; /* 0.5333rem * 75 = 40rpx */
    margin: 20rpx 20rpx 0; /* 0.2667rem * 75 = 20rpx */
    font-size: 50rpx; /* 0.6667rem * 75 = 50rpx */
    position: relative;
  }
}

.performance-title {
  font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
  font-weight: 400;
  color: #333333;

  text {
    font-size: 24rpx; /* 0.32rem * 75 = 24rpx */
  }
}

.performance-score {
  color: #4080ff; /* $theme 替换为具体颜色值 */
  font-size: 40rpx; /* 0.5333rem * 75 = 40rpx */
  padding-top: 20rpx; /* 0.2667rem * 75 = 20rpx */

  text {
    font-size: 20rpx; /* 0.2667rem * 75 = 20rpx */
  }
}

:deep(.uv-collapse-item) {
  background: #f9fafe;
  border-radius: 8rpx; /* 0.1067rem * 75 = 8rpx */
  margin: 20rpx 20rpx 0; /* 0.2667rem * 75 = 20rpx */

  .uv-collapse-item__title {
    padding: 32rpx 32rpx 20rpx; /* 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx */
  }

  .uv-collapse-item__content {
    padding: 0;
  }

  .uv-cell {
    background: transparent;
  }
}
</style>
