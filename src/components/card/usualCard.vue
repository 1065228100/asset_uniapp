<template>
  <view
    class="flex flex-col w-full box-border shrink-0 p-[20rpx_20rpx_0rpx_20rpx] rounded-[20rpx] bg-[#ffffff] mb-[20rpx]"
  >
    <view class="flex flex-row items-center" @click.stop="onClick">
      <view class="w-[6rpx] h-[40rpx] rounded-[2rpx] bg-[#1D7BF8] shrink-0 mr-[16rpx]"></view>
      <text class="flex-1 text-[#333333] text-[32rpx] font-bold">{{ $props.title }}</text>
      <view
        v-if="showBtn"
        class="flex flex-col shrink-0 h-[60rpx] rounded-[6rpx] bg-[#1D7BF8] active:opacity-70"
        :class="['p-[0_16rpx_0rpx_16rpx] items-center justify-center']"
        @click.stop="onBtnClick"
      >
        <text class="text-[#ffffff] text-[26rpx]">{{ $props.btnTitle }}</text>
      </view>
      <view
        v-if="$props.subTitle"
        class="flex flex-col shrink-0 h-[60rpx] rounded-[6rpx] bg-[#1D7BF8]"
        :class="['p-[0_16rpx_0rpx_16rpx] items-center justify-center']"
      >
        <text class="text-[#ffffff] text-[26rpx]">{{ $props.subTitle }}</text>
      </view>
      <view
        v-if="$props.showArrow"
        class="text-[36rpx] font-bold ml-[10rpx] text-[#333333]"
        :class="['i-carbon-chevron-right']"
      />
    </view>
    <slot></slot>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'UsualCard',
  props: {
    title: { type: String, default: '' },
    showArrow: { type: Boolean, default: false },
    showBtn: { type: Boolean, default: false },
    btnTitle: { type: String, default: '查看详情' },
    subTitle: { type: String, default: '' },
  },
  emits: ['click', 'btnClick'],
  setup(props, { emit }) {
    const onClick = () => {
      emit('click')
    }
    const onBtnClick = () => {
      emit('btnClick')
    }
    return { onClick, onBtnClick }
  },
})
</script>

<style lang="scss" scoped></style>
