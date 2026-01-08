<template>
  <view class="flex flex-col w-full h-full p-[32rpx_32rpx_0rpx_32rpx] box-border">
    <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
      <view class="flex flex-col w-full p-20rpx box-border bg-[#ffffff] rounded-20rpx">
        <view class="flex flex-col w-full">
          <view class="flex flex-row w-full mt-20rpx items-center">
            <text class="flex-1 text-[#333333] text-[32rpx] font-medium">朔宇商务楼</text>
            <CheckBoxIconBtn></CheckBoxIconBtn>
          </view>
          <text class="flex-1 text-[#666666] text-[28rpx] font-medium mt-10rpx">
            祥园路与祥兴路交叉口东北160米
          </text>
          <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-20rpx"></view>
        </view>
        <view class="flex flex-col w-full">
          <view class="flex flex-row w-full mt-20rpx items-center">
            <text class="flex-1 text-[#333333] text-[32rpx] font-medium">万达广场写字楼A座</text>
            <CheckBoxIconBtn></CheckBoxIconBtn>
          </view>
          <text class="flex-1 text-[#666666] text-[28rpx] font-medium mt-10rpx">
            祥泰街与杭行路交叉口东北140米
          </text>
          <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-20rpx"></view>
        </view>
        <view class="flex flex-col w-full">
          <view class="flex flex-row w-full mt-20rpx items-center">
            <text class="flex-1 text-[#333333] text-[32rpx] font-medium">商务娱乐康体用房</text>
            <CheckBoxIconBtn></CheckBoxIconBtn>
          </view>
          <text class="flex-1 text-[#666666] text-[28rpx] font-medium mt-10rpx">
            筑研路与萍荣弄交叉口北40米
          </text>
          <!-- <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-20rpx"></view> -->
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import CheckBoxIconBtn from '@/components/checkBox/checkBoxIcon.vue'
export default defineComponent({
  name: 'AddressList',
  components: { CheckBoxIconBtn },
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    dataList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
