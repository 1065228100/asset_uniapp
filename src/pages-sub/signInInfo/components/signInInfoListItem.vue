<template>
  <view class="flex flex-row w-full items-stretch">
    <view class="flex flex-col items-center shrink-0">
      <view
        class="flex w-[20rpx] h-[20rpx] items-center justify-center rounded-full shrink-0 mt-[10rpx]"
        :style="{ background: $props.isFirst ? '#D0ECFF' : '' }"
      >
        <view
          class="w-[12rpx] h-[12rpx] rounded-full shrink-0"
          :style="{ background: $props.isFirst ? '#1C8BFE' : '#D8D8D8' }"
        ></view>
      </view>
      <view
        v-if="!$props.isLast"
        class="flex-1 border-r-[2rpx] border-r-dashed border-r-[#D8D8D8] mt-[10rpx]"
      ></view>
    </view>
    <view class="flex-1 flex flex-col ml-[16rpx]">
      <view class="flex flex-row w-full">
        <view class="flex-1">
          <view class="flex flex-row items-center active:opacity-70" @click.stop="onCall">
            <text class="text-[#666666] text-[28rpx]">{{ userName }}</text>
            <image class="w-[20rpx] h-[20rpx] ml-[12rpx]" :src="orderPhone" />
          </view>
        </view>
        <!-- 对接微信定位时打开 -->
        <view
          v-if="signType.length > 0"
          class="flex flex-col items-center bg-[#00C777] rounded-[6rpx] shrink-0"
          :class="['p-[2rpx_8rpx_4rpx_8rpx] box-border ml-[10rpx]']"
        >
          <text class="text-[#ffffff] text-[24rpx]">已签到</text>
        </view>
        <view
          v-else
          class="flex flex-col items-center bg-[#FF6868] rounded-[6rpx] shrink-0"
          :class="['p-[2rpx_8rpx_4rpx_8rpx] box-border  ml-[10rpx]']"
        >
          <text class="text-[#ffffff] text-[24rpx]">未签到</text>
        </view>
      </view>
      <view class="flex flex-row w-full mt-[16rpx]">
        <text class="flex-1 text-[#666666] text-[28rpx] shrink-0">{{ createTime }}</text>
      </view>
      <text v-if="memo" class="text-[#666666] text-[28rpx] mt-[16rpx]">{{ memo }}</text>
      <view class="mb-[20rpx]"></view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { Icons } from '@/utils/iconGroups'

export default defineComponent({
  name: 'SignInInfoListItem',
  props: {
    isFirst: { type: Boolean, default: false },
    dataObj: { type: Object, default: () => ({}) },
    orderEvents: { type: Object, default: () => ({}) },
    isLast: { type: Boolean, default: false },
  },
  setup(props) {
    const orderPhone = Icons.orderIcons.orderPhone

    const signType = computed(() => {
      return props.dataObj.signType || ''
    })

    const createTime = computed(() => {
      return props.dataObj.createTimeStr || ''
    })

    const userName = computed(() => {
      const creatorUserInfo = props.dataObj.creatorUserInfo || {}
      return creatorUserInfo.name || ''
    })

    const phone = computed(() => {
      const creatorUserInfo = props.dataObj.creatorUserInfo || {}
      return creatorUserInfo.phone || ''
    })

    const memo = computed(() => {
      return props.dataObj.memo || ''
    })

    function onCall() {
      uni.makePhoneCall({ phoneNumber: phone.value, success() {}, fail() {} })
    }

    return { orderPhone, signType, createTime, memo, userName, phone, onCall }
  },
})
</script>

<style lang="scss" scoped></style>
