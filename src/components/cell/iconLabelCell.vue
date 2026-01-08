<template>
  <view class="flex flex-col w-full">
    <view
      :class="[
        'flex flex-row w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center',
        !$props.disabled && 'active:opacity-70',
      ]"
      @click="onClick"
    >
      <image
        v-if="$props.iconUrl"
        class="shrink-0 w-[32rpx] h-[32rpx] shrink-0 mr-[10rpx]"
        :src="$props.iconUrl"
      />
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0">{{ $props.title }}</text>
      <text class="flex-1 text-right text-[#333333] text-[30rpx]">{{ $props.content }}</text>
      <view
        v-if="!$props.disabled"
        class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
const IconLabelCell = defineComponent({
  name: 'IconLabelCell',
  props: {
    iconUrl: { type: String, default: '' },
    title: { type: String, default: '' },
    content: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    showLine: { type: Boolean, default: true },
  },
  emits: ['onClick'],
  setup(props, { emit }) {
    // 点击事件
    function onClick() {
      if (!props.disabled) {
        emit('onClick')
      }
    }

    return {
      onClick,
    }
  },
})

export default IconLabelCell
</script>

<style></style>
