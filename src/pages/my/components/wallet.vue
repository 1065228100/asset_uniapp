<template>
  <view class="flex flex-col p-[20rpx_30rpx_0rpx_30rpx] box-border bg-[#fff] rounded-[20rpx]">
    <text class="text-[#333333] text-[32rpx] font-bold">我的钱包</text>
    <text class="text-[#666666] text-[28rpx] mt-6rpx">当前余额</text>
    <view class="flex flex-row items-center mt-[6rpx]">
      <text class="flex-1 text-[#333333] text-[36rpx] font-bold">
        {{ dataObj.amountStr || '￥0.00' }}
      </text>
      <view
        class="ml-16rpx p-[6rpx_12rpx_6rpx_12rpx] box-border rounded-[10rpx]"
        :class="['bg-[#1770ff] text-[#ffffff] text-[28rpx] active:opacity-70']"
        @click.stop="extractBalance"
      >
        提现
      </view>
    </view>
    <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-20rpx"></view>
    <view class="flex flex-row w-full">
      <view
        class="flex-1 flex flex-row items-end justify-center active:opacity-70"
        :style="{ borderRight: '2rpx solid #EFEFEF' }"
        @click.stop="totalSpending"
      >
        <view class="flex flex-col items-center mt-20rpx">
          <text class="text-[#333333] text-[28rpx]">累计收益</text>
          <text class="text-[#333333] text-[28rpx] font-bold mb-20rpx">
            {{ dataObj.totalRevenueAmountStr || '￥0.00' }}
          </text>
        </view>
        <view
          class="i-carbon-chevron-right text-[30rpx] font-bold ml-[10rpx] text-[#999999] mb-20rpx"
        />
      </view>
      <view
        class="flex-1 flex flex-row items-end justify-center active:opacity-70"
        @click.stop="totalWithdrawn"
      >
        <view class="flex flex-col items-center mt-20rpx">
          <text class="text-[#333333] text-[28rpx]">累计提现</text>
          <text class="text-[#333333] text-[28rpx] font-bold mb-20rpx">
            {{ dataObj.totalTransferAmountStr || '￥0.00' }}
          </text>
        </view>
        <view
          class="i-carbon-chevron-right text-[30rpx] font-bold ml-[10rpx] text-[#999999] mb-20rpx"
        />
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'Wallet',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    function extractBalance() {
      emit('extractBalance')
    }
    function totalSpending() {
      emit('totalSpending')
    }
    function totalWithdrawn() {
      emit('totalWithdrawn')
    }
    onMounted(() => {})
    return { extractBalance, totalSpending, totalWithdrawn }
  },
})
</script>

<style lang="scss" scoped></style>
