<!--
 * @Descripttion: 详情内部卡片组件内的title
 * @Author: hehua
 * @Date: 2024-06-14 14:37:18
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-14 16:50:23
-->
<template>
  <view class="detailCardTitle fbc">
    <view class="detail-title">{{ title || '--' }}</view>
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
// 定义组件名称
defineOptions({
  name: 'DetailCardTitle',
})

// 定义props
defineProps({
  title: {
    type: String,
    default: '',
  },
})
</script>

<style lang="scss" scoped>
.detailCardTitle {
  .detail-title {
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
      background-color: #4080ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 2px;
      top: 10rpx;
    }
  }
}

// 通用样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
