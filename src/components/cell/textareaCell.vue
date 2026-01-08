<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full shrink-0 mt-[20rpx]">
      <text v-if="$props.required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0">{{ $props.title }}</text>
    </view>
    <view
      :class="['flex flex-col w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center']"
    >
      <textarea
        class="w-full h-[140rpx] text-[#333333] text-[30rpx]"
        v-model="innerValue"
        :maxlength="200"
        :placeholder="placeholder"
        placeholder-class="text-[#999999] text-[28rpx]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
export default defineComponent({
  name: 'TextareaCell',
  props: {
    title: String,
    content: String,
    disabled: Boolean,
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
  },
  emits: ['update:content', 'inputChange'],
  setup(props, { emit }) {
    const placeholder = computed(() => `请输入${props.title}`)

    // 过滤 Emoji 的正则
    const emojiRegex = /[\uD800-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g

    const innerValue = computed<string>({
      get: () => props.content,
      set: (val) => {
        let filtered = val.replace(emojiRegex, '')
        if (filtered.length > 30) filtered = filtered.slice(0, 30)
        emit('update:content', filtered)
        emit('inputChange', filtered)
      },
    })
    return { placeholder, innerValue }
  },
})
</script>

<style></style>
