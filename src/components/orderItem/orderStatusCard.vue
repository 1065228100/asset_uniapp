<template>
  <view
    class="relative flex flex-col w-full h-[124rpx] items-center justify-center shrink-0"
    :class="['overflow-hidden bg-[#ffffff] rounded-[20rpx]']"
  >
    <view class="flex flex-row w-full items-center">
      <view class="flex p-[2rpx_8rpx_4rpx_8rpx] box-border rounded-[6rpx] bg-[#DBEBFF] ml-[30rpx]">
        <text class="text-[#007AFF] text-[22rpx] font-medium">{{ orderType }}</text>
      </view>
      <view class="flex flex-1 flex-row items-center active:opacity-70" @click.stop="onCopy">
        <text class="text-[#333333] text-[28rpx] ml-[16rpx] shrink-0 font-medium">单号</text>
        <text class="text-[#333333] text-[28rpx] ml-[16rpx] shrink-0 font-bold">{{ orderNo }}</text>
        <image class="w-[20rpx] h-[20rpx] shrink-0 ml-[8rpx]" :src="copy" />
      </view>
    </view>
    <PriorityLevelCell
      v-if="showPriorityLevel"
      class="absolute left-0 top-0"
      :dataObj="$props.dataObj"
    ></PriorityLevelCell>
    <view
      v-if="statusLabel"
      class="absolute flex flex-col right-[-28rpx] w-[176rpx] h-[176rpx]"
      :class="['top-[96rpx] transform origin-top-right rotate-45']"
    >
      <view
        class="flex flex-col w-full p-[4rpx_0_6rpx_0rpx] items-center justify-center box-border"
        :style="{ background: background }"
      >
        <text class="text-[24rpx] font-medium" :style="{ color: color }">{{ statusLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import PriorityLevelCell from './cell/priorityLevelCell.vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'OrderStatusCard',
  components: { PriorityLevelCell },
  props: {
    orderType: { type: String, default: '' },
    dataObj: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  setup(props) {
    const copy = Icons.orderIcons.copy
    const showPriorityLevel = computed(() => {
      const { priorityLevel = '' } = props.dataObj
      if (priorityLevel) {
        return true
      }
      return false
    })

    const background = computed(() => {
      const tagBack = props.dataObj.statusBg || '#F9F9F9'
      return tagBack
    })
    const color = computed(() => {
      const color = props.dataObj.statusColor || '#708193'
      return color
    })

    const statusLabel = computed(() => {
      const statusLabel = props.dataObj.statusLabel || ''
      return statusLabel
    })
    const orderNo = computed(() => {
      const orderNo = props.dataObj.orderNo || ''
      return orderNo
    })
    function onCopy() {
      uni.setClipboardData({
        data: props.dataObj.orderNo,
        success: () => {
          uni.showToast({ title: '复制成功', icon: 'none' })
        },
        fail: () => {
          console.log('复制失败')
        },
      })
    }
    return { copy, orderNo, showPriorityLevel, background, statusLabel, color, onCopy }
  },
})
</script>

<style></style>
