<template>
  <view class="flex flex-col w-full">
    <view :class="['flex flex-row w-full items-center']">
      <text
        v-if="$props.required"
        class="text-[30rpx] shrink-0"
        :style="{ color: $props.requiredColor }"
      >
        *
      </text>
      <text
        class="text-[30rpx] shrink-0"
        :style="{ fontSize: $props.titleFontSize, color: $props.titleColor }"
      >
        {{ $props.title }}
      </text>
      <input
        class="text-[30rpx] text-[#333333] flex-1 ml-[16rpx]"
        placeholder-class="text-[#999999] text-[28rpx]"
        :style="{ textAlign: $props.textAlign }"
        v-model="innerValue"
        :placeholder="placeholder"
      />
      <view
        v-if="innerValue"
        class="i-carbon-close-filled w-[40rpx] h-[40rpx] text-[#CDCDCD] ml-[10rpx] shrink-0 active:opacity-70"
        @click="clearInput"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] mt-[16rpx] bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'

export default defineComponent({
  name: 'SubInputCell',
  props: {
    title: { type: String, default: '' },
    content: { type: String, default: '' },
    titleColor: { type: String, default: '#333333' },
    titleFontSize: { type: String, default: '30rpx' },
    textAlign: { type: String, default: 'right' },
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
    requiredColor: { type: String, default: '#FF4419' },
  },
  emits: ['update:content', 'inputChange'],
  setup(props, { emit }) {
    const placeholder = computed(() => `请输入${props.title || ''}`)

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

    function clearInput() {
      innerValue.value = ''
    }
    return { placeholder, innerValue, clearInput }
  },
})
</script>
