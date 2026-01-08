<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '添加银行卡',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="app-container flex flex-col w-full h-full">
    <view
      class="flex-1 flex flex-col w-full overflow-hidden"
      :class="['p-[0rpx_32rpx_0rpx_32rpx] box-border']"
    >
      <scroll-view enable-flex scroll-y class="flex flex-col w-full h-full">
        <ListItem @deleteBank="deleteBank"></ListItem>
      </scroll-view>
    </view>
    <view
      class="flex flex-col w-full pl-[32rpx] pr-[32rpx] box-border"
      :class="[
        '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
      ]"
    >
      <CustomButton class="mb-[20rpx]" title="添加银行卡" @onClick="handleClick"></CustomButton>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import CustomButton from '@/components/button/custom_button.vue'
import ListItem from './components/listItem.vue'

function deleteBank() {
  uni.showModal({
    title: '提示',
    content: '确定要移除杭州银行卡（3333）？',
    success: function (res) {
      if (res.confirm) {
        console.log('用户点击确定')
      }
    },
  })
}
function handleClick() {}
</script>

<style lang="scss" scoped></style>
