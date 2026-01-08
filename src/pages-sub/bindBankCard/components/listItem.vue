<template>
  <view class="flex flex-col w-full bg-[#fff] rounded-[20rpx] p-[20rpx] box-border mt-20rpx">
    <view class="flex flex-row">
      <view class="w-[44rpx] h-[44rpx] shrink-0 bg-[#1770ff] rounded-full">
        <image class="w-full h-full" src="" />
      </view>
      <text class="flex-1 ml-[16rpx] text-[#333] text-[32rpx] font-bold">杭州银行</text>
      <view class="text-[#F31010] text-[28rpx] ml-[16rpx]" @click.stop="deleteBank">删除</view>
    </view>
    <view class="flex flex-row w-full">
      <view class="w-[44rpx] shrink-0 rounded-full"></view>
      <view class="flex-1 ml-[16rpx] flex flex-col">
        <view class="flex flex-row w-full">
          <text class="text-[#333] text-[40rpx] font-bold mr-20rpx">····</text>
          <text class="text-[#333] text-[40rpx] font-bold mr-20rpx">····</text>
          <text class="text-[#333] text-[40rpx] font-bold mr-20rpx">····</text>
          <text class="text-[#333] text-[40rpx] font-bold mr-20rpx">3333</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ListItem',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    function deleteBank() {
      emit('deleteBank')
    }
    onMounted(() => {})
    return { deleteBank }
  },
})
</script>

<style lang="scss" scoped></style>
