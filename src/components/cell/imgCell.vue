<template>
  <view class="flex flex-col w-full">
    <view
      :class="[
        'flex flex-row w-full pt-[10rpx] pb-[20rpx] box-border items-center',
        !$props.disabled && 'active:opacity-70',
      ]"
      @click="onClick"
    >
      <text class="text-[#333333] text-[30rpx] font-500 flex-1">{{ $props.title }}</text>
      <image
        class="shrink-0 w-[100rpx] h-[100rpx] rounded-full shrink-0"
        :src="$props.url"
        alt=""
        mode="aspectFill"
      />
      <view
        v-if="!$props.disabled"
        class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
const ImgCell = defineComponent({
  name: 'ImgCell',
  props: {
    title: { type: String, default: '' },
    url: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    showLine: { type: Boolean, default: true },
  },
  emits: ['onClick'],
  setup(props, { emit }) {
    // style 对象
    // const styleObject = computed(() => ({
    //   height: `${props.height}rpx`,
    //   width: props.width === '' ? 'auto' : `${props.width}rpx`,
    //   'border-radius': `${props.borderRadius}rpx`,
    //   background: backgroundColor.value,
    // }))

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

export default ImgCell
</script>

<style></style>
