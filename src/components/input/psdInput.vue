<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full min-h-[100rpx] pt-[20rpx] box-border items-center">
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0">{{ $props.title }}</text>
      <uv-input
        class="flex-1 h-full text-[#333333] text-[32rpx]"
        v-model="inputValue"
        :placeholder="$props.placeholder"
        placeholder-class="text-[#999999] text-[28rpx]"
        border="none"
        :password="visible"
        fontSize="32rpx"
        @blur="blur"
      ></uv-input>
      <view class="h-full active:opacity-70" @click="onVisible">
        <view
          class="text-[36rpx] font-bold ml-[10rpx] text-[#CDCDCD] w-36rpx h-36rpx"
          :class="visible ? 'i-carbon-view' : 'i-carbon-view-off'"
        />
      </view>
    </view>
    <view class="w-full pb-[10rpx] text-[20rpx] text-[#ee0a24]">
      {{ isValid ? '' : $props.errMsg }}
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue'
const PsdInput = defineComponent({
  name: 'PsdInput',
  props: {
    title: { type: String, default: '' },
    modelValue: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    placeholder: { type: String, default: '请输入密码' },
    errMsg: { type: String, default: '密码必须包括英文字母、数字，长度限制8~30个字符' },
  },
  emits: ['onVisible', 'textChange', 'update:modelValue', 'verificationEvent'],
  setup(props, { emit }) {
    const visible = ref(true)
    // const inputValue = ref(props.modelValue)

    // 密码正则：至少8位，包含字母和数字
    const psdRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,30}$/
    const isValid = ref(true)

    const inputValue = computed<string>({
      get: () => props.modelValue,
      set: (e) => {
        const filtered = e.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g, '')
        const truncated = filtered.length > 30 ? filtered.slice(0, 30) : filtered
        isValid.value = true
        const isValidPsd = psdRegex.test(truncated)
        emit('update:modelValue', truncated)
        emit('verificationEvent', { err: !isValidPsd })
        emit('textChange', truncated)
      },
    })

    function onVisible() {
      visible.value = !visible.value
      emit('onVisible', visible.value)
    }

    function blur(e) {
      isValid.value = psdRegex.test(inputValue.value)
    }

    return { visible, inputValue, isValid, onVisible, blur }
  },
})

export default PsdInput
</script>

<style></style>
