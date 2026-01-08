<template>
  <view class="flex flex-col w-full h-full items-center justify-center">
    <image class="w-[160rpx] h-[160rpx] shrink-0" :src="dataEmpty" mode="aspectFill" />
    <text class="text-[28rpx] text-[#999999] mt-[16rpx]">
      {{ $props.emptyText || '暂无数据' }}
    </text>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'EmptyView',
  props: {
    emptyText: { type: String, default: '暂无数据' },
  },
  setup(props, { emit }) {
    const dataEmpty = Icons.images.dataEmpty
    return { dataEmpty }
  },
})
</script>

<style></style>
