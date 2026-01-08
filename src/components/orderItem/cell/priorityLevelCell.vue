<template>
  <view class="flex flex-row w-full h-full">
    <view
      class="flex p-[2rpx_20rpx_4rpx_20rpx] box-border rounded-[20rpx_0_20rpx_0]"
      :style="{ background: priorityLevelBg }"
    >
      <text class="text-[20rpx] text-[#ffffff] font-medium">
        {{ priorityLevelDesc }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'PriorityLevelCell',
  props: {
    dataObj: {
      type: Object,
      default: () => ({}),
    },
  },
  setup(props) {
    const priorityLevelDesc = computed(() => {
      const priorityLevelDesc = props.dataObj.priorityLevelDesc || ''

      return priorityLevelDesc
    })
    const priorityLevelBg = computed(() => {
      const priorityLevelBg = props.dataObj.priorityLevelBg || ''

      return priorityLevelBg
    })
    return { priorityLevelBg, priorityLevelDesc }
  },
})
</script>

<style></style>
