<template>
  <view class="flex flex-col w-full" @click.stop="clickInput">
    <view class="flex flex-row w-full min-h-[100rpx] pt-[20rpx] box-border items-center">
      <!-- <text class="text-[#333333] text-[30rpx]"></text> -->
      <uv-input
        class="flex-1 h-full text-[#333333] text-[32rpx]"
        v-model="inputValue"
        disabled
        :placeholder="$props.placeholder"
        placeholder-class="text-[#999999] text-[28rpx]"
        border="none"
        :password="true"
        disabledColor="#ffffff"
        fontSize="32rpx"
      ></uv-input>
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
    <WithdrawalPassword
      v-model:showPopup="showPop"
      title="输入6位数字的密码"
      @closed="closedPop"
      @onConfirm="onConfirm"
    ></WithdrawalPassword>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import WithdrawalPassword from '@/components/dialogs/withdrawalPassword.vue'
export default defineComponent({
  name: 'PsdItem',
  components: { WithdrawalPassword },
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    modelValue: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    placeholder: { type: String, default: '' },
  },
  setup(props, { emit }) {
    const state = reactive({ showPop: false, inputValue: '' })
    const { showPop, inputValue } = toRefs(state)
    function clickInput() {
      showPop.value = true
    }

    function onConfirm(value) {
      emit('change', value)
      inputValue.value = value
    }
    function closedPop() {
      setTimeout(() => {
        showPop.value = false
      }, 200)
    }
    onMounted(() => {})
    return { inputValue, showPop, clickInput, onConfirm, closedPop }
  },
})
</script>

<style lang="scss" scoped></style>
