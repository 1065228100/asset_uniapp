<template>
  <view class="flex flex-col w-full h-[100rpx] bg-[#f4f5f6]">
    <view
      :class="['flex flex-row w-full h-[88rpx] items-center justify-center shrink-0 box-border']"
    >
      <view class="mr-[16rpx]">
        <uv-loading-icon color="#999999" v-if="status === 'loading'" size="36rpx"></uv-loading-icon>
        <uv-icon
          v-if="status === 'complete'"
          size="36rpx"
          color="#999999"
          name="checkmark"
        ></uv-icon>
      </view>

      <text class="text-[28rpx] font-500" :style="{ color: '#999999' }">
        {{ footerText }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'RefreshFooter',
  props: {
    loadingStatus: { type: String, default: 'complete' }, // 'ready' | 'loading' | 'complete' | 'noMore'
  },
  setup(props, { emit }) {
    const status = computed(() => {
      return props.loadingStatus
    })

    const footerText = computed(() => {
      switch (props.loadingStatus) {
        case 'ready':
          return '上拉加载更多'
        case 'loading':
          return '正在加载...'
        case 'complete':
          return '加载完成'
        case 'noMore':
          return '没有更多数据'
        default:
          return ''
      }
    })

    return { status, footerText }
  },
})
</script>

<style></style>
