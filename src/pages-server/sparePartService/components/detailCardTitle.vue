<template>
  <view class="detailCardTitle fbc">
    <view class="detail-title fc">
      {{ title || '--' }}
      <slot name="settledNeedDesc"></slot>
    </view>
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
})
</script>

<style lang="scss" scoped>
.detailCardTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .detail-title {
    display: flex;
    align-items: center;
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    line-height: 60rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #1d7bf8;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
      top: 10rpx;
    }
  }
}
</style>
