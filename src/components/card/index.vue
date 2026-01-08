<!-- 折叠卡片组件 -->
<template>
  <view
    class="card-container bg-white rounded-[24rpx] overflow-hidden shadow-sm my-[24rpx] mx-[24rpx]"
  >
    <view
      class="overview-header px-[24rpx] bg-white flex justify-between items-center"
      @click="toggleContent"
    >
      <view class="overview-title text-[32rpx] font-semibold text-[#1e293b] flex items-center">
        <view class="w-[8rpx] h-[32rpx] bg-[#4080ff] rounded-[4rpx] mr-[16rpx]"></view>
        <slot name="title">卡片标题</slot>
      </view>
      <view class="arrow-icon transition-transform duration-300" :class="arrowIconClass">
        <uv-icon name="arrow-down" color="#64748b" size="18"></uv-icon>
      </view>
    </view>

    <view
      class="overview-content bg-white transition-all duration-300 overflow-hidden p-[24rpx]"
      :class="contentAreaClass"
      :style="contentStyle"
    >
      <slot name="content">卡片内容</slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 定义属性
const props = defineProps({
  // 初始展开状态，默认为展开
  defaultExpanded: {
    type: Boolean,
    default: true,
  },
  // 自定义图标大小
  iconSize: {
    type: [Number, String],
    default: 24,
  },
})

// 展开/折叠状态
const isExpanded = ref(props.defaultExpanded)
const contentHeight = ref('auto')

// 内容区域样式
const contentStyle = computed(() => {
  return isExpanded.value ? { height: contentHeight.value } : { height: '0px', padding: '0px' }
})

// 箭头图标样式
const arrowIconClass = computed(() => {
  return isExpanded.value ? '' : 'rotate-180'
})

// 内容区域样式
const contentAreaClass = computed(() => {
  return isExpanded.value ? 'pt-[24rpx]' : 'h-0 p-0'
})

// 切换展开/折叠状态
const toggleContent = () => {
  isExpanded.value = !isExpanded.value
}

// 对外暴露方法
defineExpose({
  expand: () => {
    isExpanded.value = true
  },
  collapse: () => {
    isExpanded.value = false
  },
  toggle: toggleContent,
  isExpanded,
})
</script>

<style>
/* 卡片展开/收缩样式 */
.overview-header {
  position: relative;
  flex-shrink: 0;
  min-height: 88rpx;
  cursor: pointer;
  user-select: none;
  border-bottom: 1px solid #e5e5e5;
}

.overview-header:hover {
  background-color: #f8fafc;
}

.arrow-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.overview-content {
  transition: all 0.3s ease-in-out;
}

.rotate-180 {
  transform: rotate(180deg);
}
</style>
