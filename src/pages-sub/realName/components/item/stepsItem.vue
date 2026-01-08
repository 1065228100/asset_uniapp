<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full">
      <view
        class="flex flex-1 flex-col"
        v-for="(item, index) in dataList"
        :key="index"
        :style="{ flexGrow: index !== dataList.length - 1 ? 1 : 0 }"
      >
        <view class="shrink-0">
          <text
            class="text-[26rpx] shrink-0 whitespace-nowrap"
            :style="{ color: $props.active >= index ? '#25DB9B' : '#999999' }"
          >
            {{ item.title }}
          </text>
        </view>
      </view>
    </view>
    <view class="flex flex-row w-full mt-[8rpx]">
      <view
        class="flex flex-1 flex-col"
        v-for="(item, index) in dataList"
        :key="index"
        :style="{ flexGrow: index !== dataList.length - 1 ? 1 : 0 }"
      >
        <view class="flex flex-row w-full items-center">
          <view
            class="w-[16rpx] h-[16rpx] rounded-full shrink-0"
            :style="{ background: $props.active >= index ? '#25DB9B' : '#E2F0EB' }"
          ></view>
          <view
            class="flex-1 h-[2rpx]"
            :style="{ background: $props.active > index ? '#25DB9B' : '#E2F0EB' }"
          ></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, onMounted } from 'vue'
export default defineComponent({
  name: 'StepsItem',
  props: {
    active: { type: Number, default: 0 },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
