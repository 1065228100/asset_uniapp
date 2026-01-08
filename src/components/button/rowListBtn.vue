<template>
  <view class="flex flex-col w-full shrink-0">
    <view class="flex flex-row flex-wrap w-full shrink-0">
      <view
        class="flex flex-col shrink-0 items-center mr-[30rpx] active:opacity-70"
        v-for="(item, index) in $props.dataList"
        :key="index"
        @click.stop="onClick(item)"
      >
        <image class="w-[50rpx] h-[50rpx]" :src="item.icon" />
        <text class="text-[#333333] text-[24rpx] mt-[12rpx]">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

interface DataItem {
  icon: string
  label: string
  type: string
}
export default defineComponent({
  name: 'RowListBtn',
  props: {
    dataList: {
      type: Array as () => DataItem[],
      default: () => {
        return []
      },
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    function onClick(item) {
      emit('click', item)
    }
    return { onClick }
  },
})
</script>

<style></style>
