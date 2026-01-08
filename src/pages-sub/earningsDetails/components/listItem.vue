<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full mb-20rpx mt-20rpx items-center">
      <image class="shrink-0 w-[20rpx] h-[30rpx] shrink-0 mr-16rpx" :src="itemIcon" />
      <view class="flex flex-1 flex-col">
        <view class="flex flex-row w-full">
          <text class="text-[#333333] text-[28rpx] font-medium flex-1">{{ dataObj.title }}</text>
          <text class="text-[#333333] text-[30rpx] font-bold">{{ dataObj.amountStr }}</text>
        </view>
        <view class="flex flex-row w-full">
          <text class="text-[#666666] text-[26rpx] flex-1">{{ dataObj.info || '' }}</text>
          <text class="text-[#666666] text-[26rpx]">{{ createTime }}</text>
        </view>
      </view>
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'ListItem',
  props: {
    title: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const declineIcon = Icons.mineIcons.declineIcon
    const riseIcon = Icons.mineIcons.riseIcon
    const itemIcon = computed(() => {
      if (props.dataObj.flowType === 1) {
        return declineIcon
      }
      return riseIcon
    })

    const createTime = computed(() => {
      const time = props.dataObj.createTime
      if (time) {
        return dayjs(time * 1).format('YYYY-MM-DD HH:mm')
      }
      return ''
    })
    onMounted(() => {})
    return { itemIcon, createTime }
  },
})
</script>

<style lang="scss" scoped></style>
