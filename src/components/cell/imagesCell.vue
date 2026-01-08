<template>
  <view class="flex flex-col w-full shrink-0">
    <view v-if="$props.showTitle" class="flex flex-row w-full">
      <text class="text-[30rpx] text-[#999999]">{{ title }}</text>
      <text v-if="$props.dataList.length === 0" class="text-[28rpx] text-[#999999] ml-[20rpx]">
        暂无图片
      </text>
    </view>
    <view class="flex flex-row flex-wrap w-full shrink-0 mt-[20rpx]">
      <ThumbnailItem
        v-for="(item, index) in $props.dataList"
        :key="index"
        :dataObj="{ url: item }"
        @previewImage="previewImage(index)"
      ></ThumbnailItem>
      <text
        v-if="$props.dataList.length === 0 && !$props.showTitle"
        class="text-[28rpx] text-[#999999] mb-[20rpx]"
      >
        暂无图片
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import ThumbnailItem from './item/thumbnailItem.vue'
export default defineComponent({
  name: 'ImagesCell',
  components: { ThumbnailItem },
  props: {
    title: { type: String, default: '' },
    dataList: {
      type: Array as () => string[],
      default: () => {
        return []
      },
    },
    showTitle: { type: Boolean, default: true },
  },
  setup(prop) {
    function previewImage(index) {
      uni.previewImage({
        showmenu: false,
        urls: prop.dataList,
        current: index,
      })
    }
    return { previewImage }
  },
})
</script>

<style></style>
