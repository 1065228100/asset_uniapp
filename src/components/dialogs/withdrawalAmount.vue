<template>
  <view>
    <uv-popup
      ref="popup"
      :close-on-click-overlay="false"
      mode="bottom"
      bgColor="#f4f5f6"
      round="32rpx"
    >
      <view class="flex flex-col w-full bg-[#ffffff]">
        <ItemTop :showConfirm="false" @onCancelClick="onCancelClick"></ItemTop>
        <view class="flex flex-col w-full items-center justify-center mb-30rpx">
          <text class="text-[#333333] text-[30rpx]">提现</text>
          <text class="text-[#333333] text-[50rpx] font-medium mt-8rpx">{{ amount }}</text>
        </view>
        <view
          class="flex flex-col w-full items-center justify-center mb-30rpx p-[0_32rpx_0_32rpx] box-border"
        >
          <view class="flex w-full h-[2rpx] box-border bg-[#f4f5f6]"></view>
          <view class="flex flex-row w-full mt-32rpx">
            <text class="flex-1 text-[#333333] text-[28rpx]">服务费</text>
            <text class="text-[#333333] text-[28rpx]">{{ serviceAmount }}</text>
          </view>
          <view class="flex flex-row w-full mt-8rpx">
            <text class="flex-1 text-[#333333] text-[28rpx]">费率</text>
            <text class="text-[#333333] text-[28rpx]">{{ serviceRate }}</text>
          </view>
        </view>
        <PasswordContent :content="password"></PasswordContent>
        <view class="h-[40rpx]"></view>
        <view class="flex w-full h-[2rpx] box-border bg-[#f4f5f6]"></view>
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
import md5 from 'js-md5'
import { extractPasswordSalt } from '@/utils/index'
export default defineComponent({
  name: 'WithdrawalAmount',
  components: { ItemTop, PasswordContent, NumericKeypad },
  props: {
    money: { type: String, default: '' },
    showPopup: { type: Boolean, default: false },
    dataObj: { type: Object, default: () => ({}) },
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

    const amount = computed(() => {
      return props.dataObj.amountStr || '￥0.00'
    })

    const serviceAmount = computed(() => {
      return props.dataObj.serviceAmountStr || '￥0.00'
    })

    const serviceRate = computed(() => {
      return props.dataObj.serviceRateStr || '0.00%'
    })

    function onKeypadClick(value) {
      if (password.value.length >= 6) {
        password.value = password.value.slice(0, 6)
        return
      }
      password.value = password.value + value
      if (password.value.length === 6) {
        const newPassword = (md5 as any)(password.value + extractPasswordSalt)
        emit('onConfirm', newPassword)
        password.value = ''
        popup.value?.close?.()
      }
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

    // function onConfirmClick() {
    //   if (password.value.length < 6) {
    //     return
    //   }
    //   onCancelClick()
    //   emit('onConfirm', password.value)
    // }
    onMounted(() => {})
    return {
      popup,
      password,
      amount,
      serviceAmount,
      serviceRate,
      onKeypadClick,
      maskClick,
      onCancelClick,
      onDeleteClick,
    }
  },
})
</script>

<style lang="scss" scoped></style>
