<template>
  <view>
    <uv-popup ref="popup" @maskClick="maskClick" mode="bottom" bgColor="#f4f5f6" round="32rpx">
      <view class="flex flex-col w-full">
        <ItemTop
          :title="title"
          @onCancelClick="onCancelClick"
          @onConfirmClick="onConfirmClick"
        ></ItemTop>
        <PasswordContent :content="password"></PasswordContent>
        <view class="h-[40rpx]"></view>
        <NumericKeypad @onClick="onKeypadClick" @onDeleteClick="onDeleteClick"></NumericKeypad>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import ItemTop from './withdrawalPassword/itemTop.vue'
import PasswordContent from './withdrawalPassword/passwordContent.vue'
import NumericKeypad from './withdrawalPassword/numericKeypad.vue'
export default defineComponent({
  name: 'WithdrawalPassword',
  components: { ItemTop, PasswordContent, NumericKeypad },
  props: {
    title: { type: String, default: '' },
    showPopup: { type: Boolean, default: false },
  },

  setup(props, { emit }) {
    const popup = ref(null)
    const state = reactive({ password: '' })
    const { password } = toRefs(state)
    watch(
      () => props.showPopup,
      () => {
        if (props.showPopup) {
          popup.value?.open?.()
        }
      },
      { immediate: true },
    )

    function onKeypadClick(value) {
      if (password.value.length >= 6) {
        password.value = password.value.slice(0, 6)
        return
      }
      password.value = password.value + value
    }
    function onDeleteClick() {
      if (password.value.length === 0) {
        return
      }
      password.value = password.value.slice(0, -1)
    }
    function maskClick() {
      emit('closed', false)
      password.value = ''
    }
    function onCancelClick() {
      popup.value?.close?.()
      maskClick()
    }

    function onConfirmClick() {
      if (password.value.length < 6) {
        return
      }
      emit('onConfirm', password.value)
      onCancelClick()
    }
    onMounted(() => {})
    return {
      popup,
      password,
      onKeypadClick,
      maskClick,
      onCancelClick,
      onConfirmClick,
      onDeleteClick,
    }
  },
})
</script>

<style lang="scss" scoped></style>
