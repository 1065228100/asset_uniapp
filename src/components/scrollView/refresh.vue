<template>
  <view class="flex flex-col w-full h-full">
    <!-- 滚动内容区域 -->
    <scroll-view
      scroll-y
      enable-flex
      class="flex flex-col w-full h-full"
      :refresher-enabled="!isLoadingMore"
      :refresher-triggered="isRefreshing"
      :refresher-threshold="threshold"
      :lower-threshold="$props.lowerThreshold"
      @refresherrefresh="handleRefresh"
      @refresherpulling="onPulling"
      @scrolltolower="handleLoadMore"
    >
      <!-- 空状态显示 -->
      <view v-if="$props.isEmpty" class="flex flex-col w-full h-full">
        <emptyView class="w-full h-full" :emptyText="$props.emptyText" />
      </view>
      <view v-else class="flex flex-col w-full h-full">
        <!-- 列表内容插槽 -->
        <view class="flex flex-1 flex-col w-full shrink-0">
          <slot></slot>
        </view>
        <!-- 上拉加载更多 显示区 -->
        <refreshFooter :loadingStatus="loadMoreStatus"></refreshFooter>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch } from 'vue'
import refreshHeader from './item/refreshHeader.vue'
import emptyView from '../emptyView/index.vue'
import refreshFooter from './item/refreshFooter.vue'

export default defineComponent({
  name: 'Refresh',
  components: { refreshHeader, emptyView, refreshFooter },
  props: {
    refreshing: { type: Boolean, default: false }, // 父组件正在下拉刷新
    loadingMore: { type: Boolean, default: false }, // 父组件正在上拉加载
    topArea: { type: Boolean, default: false }, // 是否有顶部安全区
    emptyText: { type: String, default: '暂无数据' },
    headerTextColor: { type: String, default: '#999999' },
    dataList: { type: Array, default: () => [] },
    lowerThreshold: { type: Number, default: 10 }, // 上拉加载触发阈值
    hasMore: { type: Boolean, default: false },
    isEmpty: { type: Boolean, default: true },
  },
  emits: ['onRefresh', 'onLoadMore'],
  setup(props, { emit }) {
    // 获取安全区高度
    const { safeAreaInsets } = uni.getWindowInfo()

    // —— 下拉刷新 相关 ——
    const isRefreshing = ref(false)
    const refreshStatus = ref<'pulling' | 'ready' | 'refreshing' | 'complete'>('complete')
    const loadMoreStatus = ref<'ready' | 'loading' | 'complete' | 'noMore'>('ready')

    const threshold = computed(() => {
      return props.topArea ? 50 + (safeAreaInsets.top || 0) : 50
    })

    // 同步父组件 refreshing 状态
    watch(
      () => props.refreshing,
      (newVal) => {
        if (newVal) {
          refreshStatus.value = 'refreshing'
          isRefreshing.value = true
        } else {
          refreshStatus.value = 'complete'
          setTimeout(() => {
            isRefreshing.value = false
          }, 300)
        }
      },
    )

    watch(
      () => props.loadingMore,
      (newVal) => {
        if (newVal) {
          loadMoreStatus.value = 'loading'
          isLoadingMore.value = true
        } else {
          loadMoreStatus.value = 'complete'
          setTimeout(() => {
            if (props.hasMore) {
              loadMoreStatus.value = 'noMore'
            } else {
              loadMoreStatus.value = 'ready'
            }
            isLoadingMore.value = false
          }, 300)
        }
      },
    )

    watch(
      () => props.hasMore,
      (newVal) => {
        if (newVal) {
          loadMoreStatus.value = 'noMore'
        } else {
          loadMoreStatus.value = 'ready'
        }
      },
    )

    function handleRefresh() {
      // 正在加载更多时，不允许下拉刷新
      if (isLoadingMore.value) {
        return
      }
      isRefreshing.value = true
      refreshStatus.value = 'refreshing'
      emit('onRefresh')
    }
    function onPulling(e: { detail: { dy: number } }) {
      if (isRefreshing.value) {
        return
      }
      refreshStatus.value = e.detail.dy < threshold.value ? 'pulling' : 'ready'
    }

    // —— 上拉加载 相关 ——
    const isLoadingMore = ref(false)

    function handleLoadMore() {
      if (props.hasMore || props.isEmpty) {
        return
      }
      // 正在刷新或已经在加载更多时，不重复触发
      if (isRefreshing.value || isLoadingMore.value) {
        return
      }
      isLoadingMore.value = true
      loadMoreStatus.value = 'loading'
      emit('onLoadMore')
    }

    // —— 计算属性 ——
    // const isEmpty = computed(() => props.dataList.length === 0)

    const refreshTopTitle = computed(() => {
      switch (refreshStatus.value) {
        case 'refreshing':
          return '正在刷新...'
        case 'complete':
          return '刷新完成'
        default:
          return '释放立即刷新'
      }
    })

    return {
      // 下拉
      threshold,
      refreshStatus,
      isRefreshing,
      handleRefresh,
      onPulling,
      refreshTopTitle,
      handleLoadMore,
      isLoadingMore,
      loadMoreStatus,
    }
  },
})
</script>

<style scoped lang="scss">
/* 可根据项目需求定制样式 */
</style>
