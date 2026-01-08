<template>
  <view class="traffic-item" v-if="Object.keys(info).length">
    <view class="left-info">
      <view class="address-item">
        <view class="icon-wrap start">
          <view class="icon-text">起</view>
        </view>
        <text>{{ info.startAddress || '--' }}</text>
      </view>
      <view class="address-item">
        <view class="icon-wrap end">
          <view class="icon-text">终</view>
        </view>
        <text>{{ info.endAddress || '--' }}</text>
      </view>
    </view>
    <view class="right-info">
      <view class="distance-tag" :style="tagStyle">{{ signType }}</view>
      <view class="distance-value">{{ info.originalCount || 0 }} 公里</view>
    </view>
  </view>
</template>

<script lang="ts" setup name="TrafficItem">
import { computed } from 'vue'

// 定义数据类型
interface TrafficInfo {
  startAddress?: string
  endAddress?: string
  originalCount?: number
  signType?: string | number
  [key: string]: any
}

// 定义Props
const props = defineProps({
  info: {
    type: Object as () => TrafficInfo,
    default: () => ({}) as TrafficInfo,
  },
})

// 计算属性
const signType = computed(() => {
  switch (props.info.signType) {
    case '现场签到':
      return '现场签到'
    case '异地签到':
      return '异地签到'
    case '1':
      return '异地签到'
    case '0':
      return '现场签到'
    default:
      return '现场签到'
  }
})

const tagStyle = computed(() => {
  return {
    backgroundColor: signType.value === '异地签到' ? 'rgb(255, 117, 9)' : '#4cd964',
  }
})
</script>

<style lang="scss" scoped>
.traffic-item {
  display: flex;
  flex-direction: column;
  padding: 32rpx;
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;

  .left-info {
    flex: 1;
    margin-right: 20rpx;

    .address-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 20rpx;
      font-size: 28rpx;
      color: #333;

      &:last-child {
        margin-bottom: 0;
      }

      .icon-wrap {
        position: relative;
        width: 40rpx;
        height: 40rpx;
        margin-right: 10rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        .icon-text {
          font-size: 20rpx;
          line-height: 1;
          font-weight: bold;
        }

        &.start {
          border: 6rpx solid #4cd964;
          .icon-text {
            color: #4cd964;
          }
        }

        &.end {
          border: 6rpx solid #ee0a24;
          .icon-text {
            color: #ee0a24;
          }
        }
      }

      text {
        flex: 1;
        line-height: 1.4;
      }
    }
  }

  .right-info {
    margin-top: 40rpx;
    min-width: 160rpx;
    text-align: right;
    display: flex;
    align-items: center;

    .distance-tag {
      display: inline-block;
      padding: 5rpx 15rpx;
      color: #fff;
      border-radius: 5rpx;
      font-size: 24rpx;
      margin-bottom: 0;
      margin-right: 40rpx;
    }

    .distance-value {
      font-size: 28rpx;
      color: #333;
      white-space: nowrap;
    }
  }
}
</style>
