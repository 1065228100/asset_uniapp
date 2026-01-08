<template>
  <view class="flex flex-col w-full">
    <view
      :class="['flex flex-row w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center']"
    >
      <view
        class="flex flex-col w-[60rpx] min-h-[50rpx] items-center justify-center shrink-0"
        @click="onShowMap"
      >
        <view
          :class="[
            'i-ic-sharp-location-on w-[32rpx] h-[32rpx]',
            !$props.disabled && 'active:opacity-70',
          ]"
          :style="{ color: $props.disabled ? '#999999' : '#0170FF' }"
        ></view>
      </view>
      <input
        class="text-[30rpx] text-[#333333] flex-1"
        v-model="innerValue"
        :placeholder="$props.placeholder"
        placeholder-class="text-[#999999] text-[28rpx]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'MapInputCell',
  props: {
    content: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    showLine: { type: Boolean, default: true },
    placeholder: { type: String, default: '请输入详细地址' },
  },
  emits: ['click', 'update:content', 'inputChange'],
  setup(props, { emit }) {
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
    const onClick = () => {
      emit('click')
    }
    function onShowMap() {}
    return { innerValue, onClick, onShowMap }
  },
})
</script>

<style></style>
