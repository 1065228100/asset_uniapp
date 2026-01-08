<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '实名认证',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <view class="flex flex-col w-full h-full items-center justify-center">
        <text class="text-[#666666] text-[30rpx]">努力开发中</text>
      </view>
    </view>
    <BottomButton title="返回" @click="handleClick"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed } from 'vue'
import BottomButton from '@/components/button/bottom_button.vue'

function handleClick() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped></style>
