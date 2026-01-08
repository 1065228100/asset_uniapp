<template>
  <view class="flex flex-col w-full">
    <text class="text-[#333333] text-[26rpx]">提现金额</text>
    <view class="flex flex-row w-full h-88rpx items-center mt-20rpx">
      <text class="text-[#000000] text-[50rpx] font-bold">￥</text>
      <view class="flex-1 flex flex-row h-full text-[60rpx] font-bold">
        <view
          v-for="(item, index) in list"
          :key="index"
          class="flex flex-col text-[#000000]"
          :class="[item === '.' ? 'items-end justify-end' : 'items-center justify-center']"
        >
          {{ item }}
        </view>
        <view v-if="$props.showCursor" class="cursor"></view>
      </view>
    </view>
    <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-[20rpx]"></view>
    <view class="flex flex-col w-full">
      <text class="text-[#666666] text-[28rpx] mt-[20rpx] mt-8rpx">
        当前余额 {{ dataObj.amountStr || '￥0.00' }}
      </text>
      <view class="flex flex-row w-full mt-8rpx">
        <text class="text-[#666666] text-[28rpx]">
          其中{{ dataObj.availableAmountStr || '￥0.00' }}可以提现，
        </text>
        <text class="text-[#0366FF] text-[28rpx]" @click.stop="onAllClick">全部提出</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'AmountInput',
  props: {
    content: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    showCursor: { type: Boolean, default: true },
  },
  setup(props, { emit }) {
    const list = computed(() => {
      return props.content.split('')
    })

    function onAllClick() {
      const availableAmount = props.dataObj.availableAmount || 0
      emit('allClick', `${availableAmount}`)
    }
    onMounted(() => {})
    return { list, onAllClick }
  },
})
</script>

<style lang="scss" scoped>
.cursor {
  flex-shrink: 0;
  width: 2px;
  height: 100%;
  background: #0b84ff;
  border-radius: 2px;
  animation: twinkling 1s infinite;
}
@keyframes twinkling {
  0% {
    background: #fff;
  }

  100% {
    background: #0b84ff;
  }
}
@-webkit-keyframes twinkling {
  0% {
    background: #fff;
  }

  100% {
    background: #0b84ff;
  }
}
</style>
