<template>
  <view class="flex flex-col w-full">
    <view
      :class="[
        'flex flex-row w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center',
        !$props.disabled && 'active:opacity-70',
      ]"
      @click.stop="onClick"
    >
      <text v-if="required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0 mr-[16rpx]">
        {{ $props.title }}
      </text>
      <text v-if="!showPlaceholder" class="flex-1 text-right text-[#333333] text-[30rpx]">
        {{ $props.content }}
      </text>
      <text v-if="showPlaceholder" class="flex-1 text-right text-[#999999] text-[28rpx]">
        {{ $props.placeholder }}
      </text>
      <view
        v-if="!$props.disabled"
        class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
const LabelCell = defineComponent({
  name: 'LabelCell',
  props: {
    title: { type: String, default: '' },
    content: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
  },
  emits: ['onClick'],
  setup(props, { emit }) {
    const showPlaceholder = computed(() => {
      if (props.placeholder && props.content === '') {
        return true
      }
      return false
    })
    // 点击事件
    function onClick() {
      if (!props.disabled) {
        emit('onClick')
      }
    }

    return { showPlaceholder, onClick }
  },
})

export default LabelCell
</script>

<style></style>
