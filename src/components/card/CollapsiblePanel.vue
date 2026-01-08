<template>
  <view
    class="flex flex-col w-full box-border shrink-0 p-[0rpx_20rpx_0rpx_20rpx] rounded-[20rpx] bg-[#ffffff] mb-[20rpx]"
  >
    <view
      class="flex flex-row h-[88rpx] items-center shrink-0 active:opacity-70"
      @click.stop="onClick"
    >
      <image v-if="showIcon" class="w-[24rpx] h-[24rpx] shrink-0 mr-[16rpx]" :src="groupIcon" />
      <view
        v-else
        class="w-[6rpx] h-[40rpx] rounded-[2rpx] bg-[#1D7BF8] shrink-0 mr-[16rpx]"
      ></view>
      <view class="flex-1 flex flex-row items-center">
        <text class="text-[#333333] text-[32rpx] font-bold">{{ $props.title }}</text>
        <text class="text-[#999999] text-[28rpx] font-normal ml-[8rpx]">{{ $props.subtitle }}</text>
        <text class="flex-1 text-[#999999] text-[28rpx] font-normal ml-[8rpx] text-right">
          {{ desc }}
        </text>
      </view>
      <view
        class="i-carbon-chevron-down text-[36rpx] font-bold ml-[10rpx] text-[#999999]"
        :class="[collapseExpand ? 'rotate-0' : '-rotate-180', 'transition-all duration-250']"
      ></view>
    </view>
    <view
      class="flex flex-col w-full overflow-hidden transition-all duration-250 ease-in-out"
      :class="collapseExpand ? 'max-h-[100000px]' : 'max-h-0'"
    >
      <view
        v-if="showLine"
        class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] shrink-0"
        :style="{ marginBottom: $props.lineBottom }"
      ></view>
      <slot></slot>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Icons } from '@/utils/iconGroups'

export default defineComponent({
  name: 'CollapsiblePanel',
  props: {
    title: { type: String, default: '' },
    expand: { type: Boolean, default: true },
    showIcon: { type: Boolean, default: false },
    showLine: { type: Boolean, default: true },
    subtitle: { type: String, default: '' },
    lineBottom: { type: String, default: '20rpx' },
    desc: { type: String, default: '' },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const collapseExpand = ref(true)
    const groupIcon = Icons.orderIcons.groupIcon
    watch(
      () => props.expand,
      (val) => {
        collapseExpand.value = val
      },
      { immediate: true },
    )
    const onClick = () => {
      collapseExpand.value = !collapseExpand.value
      emit('click')
    }
    return { groupIcon, collapseExpand, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
