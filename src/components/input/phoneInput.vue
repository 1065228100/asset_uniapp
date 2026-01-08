<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full min-h-[100rpx] pt-[20rpx] box-border items-center">
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0">{{ $props.title }}</text>
      <uv-input
        class="flex-1 h-full text-[#333333] text-[32rpx]"
        v-model="inputValue"
        :placeholder="$props.placeholder"
        placeholder-class="text-[#999999] text-[28rpx]"
        :clearable="true"
        type="number"
        border="none"
        fontSize="32rpx"
        @blur="blur"
      ></uv-input>
    </view>
    <view class="w-full pb-[10rpx] text-[20rpx] text-[#ee0a24]">
      {{ isValid ? '' : '请输入正确的手机号' }}
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'PhoneInput',
  props: {
    title: { type: String, default: '' },
    modelValue: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    placeholder: { type: String, default: '请输入手机号' },
  },
  emits: ['textChange', 'update:modelValue', 'verificationEvent'],
  setup(props, { emit }) {
    const isValid = ref(true)
    const phoneRegex = /^1[3-9]\d{9}$/

    const inputValue = computed<string>({
      get: () => props.modelValue,
      set: (e) => {
        // 过滤掉 emoji 等占位符
        const filtered = e.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g, '')
        const truncated = filtered.length > 30 ? filtered.slice(0, 30) : filtered
        isValid.value = true
        const valid = phoneRegex.test(truncated)

        emit('update:modelValue', truncated)
        emit('verificationEvent', { err: !valid })
        emit('textChange', truncated)
      },
    })

    function blur() {
      isValid.value = phoneRegex.test(inputValue.value)
    }

    return { inputValue, isValid, blur }
  },
})
</script>

<style scoped>
/* 如果有其他样式需求可以写在这里 */
</style>
