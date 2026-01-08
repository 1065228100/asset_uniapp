<template>
  <view class="flex flex-col w-full relative shrink-0">
    <view class="flex flex-col w-full h-full items-center justify-center absolute">
      <image class="z-100 w-[80rpx] h-[80rpx] mb-80rpx" :src="pinIcon" mode="aspectFit" />
    </view>
    <view
      class="absolute z-101 rounded-10rpx bg-[#ffffff] bottom-40rpx right-40rpx p-[20rpx_20rpx_10rpx_20rpx] box-border"
      :class="['shadow-[0_0_4px_0_rgba(0,0,0,0.3)] active:opacity-70']"
      @click.stop="onCurrentPosition"
    >
      <image class="w-[40rpx] h-[40rpx]" :src="currentPosition" mode="aspectFit" />
    </view>
    <view class="ratio-4-3">
      <view class="ratio-content">
        <slot></slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'MapBg',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    dataList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    const pinIcon = Icons.mineIcons.pinIcon
    const currentPosition = Icons.mineIcons.currentPosition
    function onCurrentPosition() {
      emit('onCurrentPosition')
    }
    onMounted(() => {})
    return { pinIcon, currentPosition, onCurrentPosition }
  },
})
</script>

<style lang="scss" scoped>
.ratio-4-3 {
  position: relative;
  width: 100%;
}

.ratio-4-3::before {
  display: block;
  padding-top: 75%;
  content: '';
}
.ratio-content {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
}
</style>
