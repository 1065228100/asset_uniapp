<template>
  <view class="flex flex-col w-full h-full">
    <!-- 自定义下拉刷新头部 -->
    <view
      v-if="!$props.disabled && refreshStatus !== 'complete'"
      class="flex flex-col w-full"
      :style="{ height: refreshHeaderHeight + 'px' }"
    >
      <refreshHeader
        class="w-full h-full"
        :title="refreshTopTitle"
        :headerTextColor="$props.headerTextColor"
        :headerBgColor="$props.headerBgColor"
        :refreshStatus="refreshStatus"
      ></refreshHeader>
    </view>

    <!-- 滚动内容区域 -->
    <scroll-view
      scroll-y
      enable-flex
      class="flex flex-col w-full flex-1"
      :refresher-enabled="!$props.disabled"
      :refresher-triggered="isRefreshing"
      :refresher-threshold="threshold"
      @refresherrefresh="handleRefresh"
      @refresherpulling="onPulling"
    >
      <view v-if="$props.isEmpty && $props.showEmpty" class="flex flex-col w-full h-full">
        <emptyView class="w-full h-full" :emptyText="$props.emptyText"></emptyView>
      </view>
      <slot v-else></slot>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch } from 'vue'
import refreshHeader from './item/refreshHeader.vue'
import emptyView from '../emptyView/index.vue'

export default defineComponent({
  name: 'PullRefresh',
  components: {
    refreshHeader,
    emptyView,
  },
  props: {
    refreshing: { type: Boolean, default: false }, // 是否正在刷新
    topArea: { type: Boolean, default: false }, // 顶部区域（主要是为了没有导航，又有顶部安全域，设置为true时 不会被遮挡）
    emptyText: { type: String, default: '暂无数据' }, // 空数据提示文案
    showEmpty: { type: Boolean, default: true }, // 是否显示空数据，默认展示
    headerTextColor: { type: String, default: '#999999' }, //  刷新头部文字和icon的颜色
    isEmpty: { type: Boolean, default: true },
    showLine: { type: Boolean, default: true },
    placeholder: { type: String, default: '请输入密码' },
    disabled: { type: Boolean, default: false }, // 禁用下拉刷新
    headerBgColor: { type: String, default: '#f4f5f6' },
  },
  emits: ['onRefresh'],
  setup(props, { emit }) {
    const { safeAreaInsets } = uni.getWindowInfo()
    const isRefreshing = ref(false)
    // pulling:下拉过程中  ready:达到触发阈值，可释放刷新   refreshing:正在刷新  complete:刷新完成
    const refreshStatus = ref('complete')

    // 刷新头部高度
    const refreshHeaderHeight = ref(0)

    // 下拉阈值 默认50
    const threshold = computed(() => {
      if (props.topArea && safeAreaInsets) {
        const top = safeAreaInsets.top || 0
        console.log('top', top)
        return 50 + top
      }
      return 50
    })

    const refreshTopTitle = computed(() => {
      if (refreshStatus.value === 'refreshing') {
        return '正在刷新...'
      }
      if (refreshStatus.value === 'complete') {
        return '刷新完成'
      }
      return '释放立即刷新'
    })

    watch(
      () => props.refreshing,
      (newValue) => {
        if (newValue) {
          refreshStatus.value = 'refreshing'
          isRefreshing.value = newValue
        } else {
          refreshStatus.value = 'complete'
          setTimeout(() => {
            isRefreshing.value = newValue
          }, 300)
        }
      },
    )

    function handleRefresh() {
      if (props.disabled) {
        return
      }
      isRefreshing.value = true
      refreshStatus.value = 'refreshing'
      emit('onRefresh')
    }

    function onPulling(e: any) {
      if (props.disabled) {
        return
      }
      if (isRefreshing.value) {
        return
      }

      const pullDistance = e.detail.dy
      refreshHeaderHeight.value = Math.min(pullDistance, threshold.value)

      if (pullDistance < threshold.value) {
        refreshStatus.value = 'pulling'
      } else {
        refreshStatus.value = 'ready'
      }
    }

    return {
      refreshTopTitle,
      threshold,
      refreshStatus,
      isRefreshing,
      refreshHeaderHeight,
      handleRefresh,
      onPulling,
    }
  },
})
</script>

<style lang="scss" scoped></style>
