<template>
  <view class="flex flex-row w-full p-[32rpx] box-border">
    <text class="text-[#333333] text-[28rpx]">到账账户</text>
    <view class="flex-1 flex flex-col ml-20rpx">
      <view class="flex flex-row w-full">
        <text class="flex-1 text-[#333333] text-[28rpx] font-medium">微信零钱</text>
        <view
          class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999] shrink-0"
        />
      </view>
      <text class="text-[#999999] text-[24rpx] mt-[8rpx]">
        提现到账时间一般为1-3个工作日，遇节假日顺延
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ReceivingAccount',

  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
