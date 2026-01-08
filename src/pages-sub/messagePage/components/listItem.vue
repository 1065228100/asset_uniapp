<template>
  <view class="flex flex-col w-full h-full mt-[20rpx]" @click.stop="onClick">
    <view class="flex flex-row w-full">
      <view class="relative w-[100rpx] h-[100rpx] p-[10rpx_10rpx_0_0] box-border shrink-0">
        <image class="w-[90rpx] h-[90rpx]" :src="messageIcon" />
        <view
          v-if="!$props.dataObj.isRead"
          class="absolute flex top-[0] right-[0] w-[20rpx] h-[20rpx] rounded-full"
          :class="['border-[1px] border-solid border-[#FF5C60] items-center justify-center']"
        >
          <view class="w-[16rpx] h-[16rpx] rounded-full bg-[#FF5C60]"></view>
        </view>
      </view>
      <view class="flex-1 flex-col ml-[16rpx]">
        <view class="flex flex-row w-full items-center">
          <text class="flex-1 text-[#333333] text-[30rpx]">
            {{ $props.dataObj.messageTypeDesc || '--' }}
          </text>
          <text class="text-[#999999] text-[28rpx]">
            {{ $props.dataObj.createTimeDesc }}
          </text>
        </view>
        <view class="w-full mt-[10px]">
          <text class="text-[#999999] text-[28rpx]">
            {{ $props.dataObj.content || '' }}
          </text>
        </view>
      </view>
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-[20rpx]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'ListItem',
  props: {
    dataObj: { type: Object, default: () => ({}) },
    showLine: { type: Boolean, default: true },
  },
  emits: ['onItemClick'],
  setup(props, { emit }) {
    const messageIcon = Icons.images.messageIcon
    function onClick() {
      emit('onItemClick', props.dataObj)
    }
    onMounted(() => {})
    return { messageIcon, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
