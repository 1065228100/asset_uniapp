<template>
  <scroll-view
    scroll-y
    class="custom-scroll-view"
    :style="{ height: height === 'auto' ? '100%' : height }"
    @scrolltolower="handleLoadMore"
    refresher-enabled
    :refresher-triggered="isRefreshing"
    @refresherrefresh="handleRefresh"
  >
    <!-- 首次加载状态 -->
    <view v-if="isFirstLoading" class="loading-more flex justify-center items-center py-[20rpx]">
      <view class="loading text-[28rpx] text-[#94a3b8]">
        <text>{{ loadingText }}</text>
      </view>
    </view>

    <!-- 列表内容 - 不再处理 v-for，由父组件自己循环 -->
    <view v-else-if="data && data.length > 0" class="list-content">
      <slot name="default"></slot>
    </view>

    <!-- 空状态 - 只有在非首次加载且数据为空时才显示 -->
    <view v-else-if="!isFirstLoading" class="empty-state">
      <slot name="empty">
        <view class="default-empty flex flex-col items-center justify-center py-[40rpx]">
          <view class="empty-icon mb-[16rpx] w-[120rpx] h-[120rpx]"></view>
          <view class="empty-text text-[28rpx] text-[#94a3b8] mb-[24rpx]">{{ emptyText }}</view>
        </view>
      </slot>
    </view>

    <!-- 加载状态 -->
    <view
      class="loading-more flex justify-center items-center py-[20rpx]"
      v-if="data && data.length > 0"
    >
      <!-- <slot name="loadingStatus"> -->
      <view v-if="loadStatus === 'loading'" class="loading text-[28rpx] text-[#94a3b8]">
        <text>{{ loadingText }}</text>
      </view>
      <view v-else-if="loadStatus === 'loadmore'" class="loadmore text-[28rpx] text-[#94a3b8]">
        <text>{{ loadmoreText }}</text>
      </view>
      <view v-else class="nomore text-[28rpx] text-[#94a3b8]">
        <text>{{ nomoreText }}</text>
      </view>
      <!-- </slot> -->
    </view>
  </scroll-view>
</template>

<script lang="ts" setup name="ScrollView">
import { ref, watch } from 'vue'

const props = defineProps({
  // 列表数据
  data: {
    type: Array,
    default: () => [],
  },
  // 高度，支持各种单位
  height: {
    type: String,
    default: '500rpx',
  },
  // 是否已经加载全部数据
  hasMore: {
    type: Boolean,
    default: true,
  },
  // 加载状态：loading, loadmore, nomore
  loadStatus: {
    type: String,
    default: 'loadmore',
  },
  // 是否首次加载
  isFirstLoading: {
    type: Boolean,
    default: false,
  },
  // 空状态文本
  emptyText: {
    type: String,
    default: '暂无数据',
  },
  // 加载中文本
  loadingText: {
    type: String,
    default: '努力加载中...',
  },
  // 加载更多文本
  loadmoreText: {
    type: String,
    default: '上拉加载更多',
  },
  // 没有更多数据文本
  nomoreText: {
    type: String,
    default: '没有更多数据了',
  },
})

const emit = defineEmits(['loadMore', 'refresh'])

// 刷新状态
const isRefreshing = ref(false)

// 监听加载状态变化
watch(
  () => props.loadStatus,
  (newStatus) => {
    // 如果状态变为loading，说明正在加载
    if (newStatus === 'loading') {
      // 这里可以添加一些额外逻辑
    }
  },
)

// 处理上拉加载更多
const handleLoadMore = () => {
  // 如果当前状态是loading或者nomore，不触发加载更多
  if (props.loadStatus === 'loading' || !props.hasMore) {
    return
  }
  // 触发加载更多事件
  emit('loadMore')
}

// 处理下拉刷新
const handleRefresh = () => {
  isRefreshing.value = true
  // 触发刷新事件
  emit('refresh')
  // 模拟延迟，实际应用中应该在父组件中调用刷新完成后的回调
  setTimeout(() => {
    isRefreshing.value = false
  }, 2000)
}

// 暴露方法供父组件调用
defineExpose({
  // 完成刷新，供父组件调用
  finishRefresh: () => {
    isRefreshing.value = false
  },
})
</script>

<style lang="scss" scoped>
.custom-scroll-view {
  width: 100%;
  box-sizing: border-box;
  height: 100%;
  flex: 1;
}

.empty-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23cbd5e1' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/%3E%3Crect x='8' y='2' width='8' height='4' rx='1' ry='1'/%3E%3Cpath d='M12 11v6'/%3E%3Cpath d='M9 18h6'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.loading,
.loadmore,
.nomore {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx 0;
}

.loading::before {
  content: '';
  width: 36rpx;
  height: 36rpx;
  margin-right: 12rpx;
  border: 4rpx solid #e2e8f0;
  border-top-color: #4080ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.list-content {
  // padding-bottom: 400rpx; 
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
