<template>
  <view
    class="flex flex-row w-full h-[80rpx] shrink-0 items-center"
    :class="['bg-[#EBF7FF] rounded-[8rpx]']"
  >
    <text class="text-[#3D8AF2] text-[28rpx] ml-[24rpx] font-medium ml-[16rpx] shrink-0">
      {{ orderEventsName }}
    </text>
    <text class="text-[#3D8AF2] text-[28rpx] ml-[24rpx] font-medium ml-[16rpx] shrink-0">
      {{ creatorUserName }}
    </text>
    <text
      class="flex-1 text-[#6779B4] font-medium shrink-0 text-right"
      :class="['text-[28rpx] ml-[16rpx] mr-[16rpx]']"
    >
      {{ createTimeStr }}
    </text>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'

export default defineComponent({
  name: 'OrderProgressItem',
  props: {
    dataObj: {
      type: Object,
      default: () => ({}),
    },
  },
  setup(prop) {
    const lastEventRecord = computed(() => {
      const lastEventRecord = prop.dataObj.lastEventRecord || {}
      return lastEventRecord
    })

    const orderEventsName = computed(() => {
      const orderEventsName = lastEventRecord.value.orderEventsName || ''
      return orderEventsName
    })

    const createTimeStr = computed(() => {
      const createTimeStr = lastEventRecord.value.createTimeStr || ''
      return createTimeStr
    })
    const creatorUserName = computed(() => {
      const creatorUserInfo = lastEventRecord.value.creatorUserInfo || {}
      const name = creatorUserInfo.name || ''
      return name
    })
    return { orderEventsName, creatorUserName, createTimeStr }
  },
})
</script>

<style></style>
