<template>
  <view class="flex flex-col-reverse w-full h-full" :style="{ background: $props.headerBgColor }">
    <view
      :class="['flex flex-row w-full h-[88rpx] items-center justify-center shrink-0 box-border']"
    >
      <view
        class="mr-[16rpx]"
        :style="{ transform: refreshStatus === 'ready' ? 'rotate(180deg)' : 'rotate(0deg)' }"
      >
        <uv-loading-icon
          :color="$props.headerTextColor"
          v-if="refreshStatus === 'refreshing'"
          size="36rpx"
        ></uv-loading-icon>
        <uv-icon
          v-else-if="refreshStatus === 'complete'"
          size="36rpx"
          :color="$props.headerTextColor"
          name="checkmark"
        ></uv-icon>
        <uv-icon
          v-else
          size="36rpx"
          :color="$props.headerTextColor"
          name="arrow-downward"
        ></uv-icon>
      </view>

      <text class="text-[28rpx] font-500" :style="{ color: $props.headerTextColor }">
        {{ title }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue'
export default defineComponent({
  name: 'RefreshHeader',
  props: {
    title: { type: String, default: '' },
    refresh: { type: Boolean, default: false },
    headerTextColor: { type: String, default: '#999999' },
    headerBgColor: { type: String, default: '#f4f5f6' },
    refreshStatus: { type: String, default: 'complete' }, // pulling:下拉过程中  ready:达到触发阈值，可释放刷新   refreshing:正在刷新  complete:刷新完成
  },
  setup(props, { emit }) {
    const status = computed(() => {
      return props.refreshStatus
    })

    return { status }
  },
})
</script>

<style lang="scss" scoped></style>
