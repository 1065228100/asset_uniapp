<template>
  <view class="relative flex flex-col w-[144rpx] h-[144rpx] ml-[20rpx] shrink-0 mb-[20rpx]">
    <image
      class="w-[144rpx] h-[144rpx] rounded-[8rpx]"
      :src="src"
      mode="aspectFill"
      @click="previewImage"
    />
    <view
      v-if="showDelete"
      class="absolute flex flex-col w-[36rpx] h-[36rpx] top-[0] right-[0]"
      @click="deleteClick"
    >
      <image class="w-full h-full rounded-[0rpx_8rpx_0_8rpx]" :src="roundedClose" />
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'ThumbnailItem',
  props: {
    dataObj: {
      type: Object,
      default: () => {
        return {}
      },
    },
    showDelete: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['previewImage', 'deleteClick'],
  setup(props, { emit }) {
    const roundedClose = Icons.images.roundedClose
    const src = computed(() => props.dataObj.url || '')
    function deleteClick() {
      emit('deleteClick')
    }
    function previewImage() {
      emit('previewImage')
    }
    return { roundedClose, src, previewImage, deleteClick }
  },
})
</script>

<style></style>
