<template>
  <view class="flex flex-col w-full mt-[20rpx]">
    <view class="text-[#333333] text-[32rpx] font-500 shrink-0">{{ $props.title }}</view>
    <view class="flex flex-row flex-wrap gap-[20rpx]">
      <view
        class="basis-[calc(50%-10rpx)] flex flex-col items-center mt-[20rpx]"
        @click.stop="onItemClick({ type: 'obverseSide' })"
      >
        <view class="relative flex flex-col w-full h-[180rpx] bg-[#F8F9FF] rounded-12rpx">
          <view class="relative flex flex-col w-full w-full h-full items-center justify-center">
            <image
              class="w-full h-full absolute z-0 rounded-12rpx"
              :src="obverseSideImg"
              mode="aspectFill"
            />
            <image class="w-[60rpx] h-[60rpx] z-1" :src="cameraIcon" mode="aspectFill" />
            <view class="text-[#666666] text-[28rpx] font-400 mt-[8rpx] z-1">
              {{ obverseSideImg ? '重新上传' : '上传' }}
            </view>
          </view>
        </view>
        <view class="text-[#666666] text-[28rpx] font-500 mt-[16rpx]">正面</view>
      </view>
      <view
        class="basis-[calc(50%-10rpx)] flex flex-col items-center mt-[20rpx]"
        @click.stop="onItemClick({ type: 'reverseSide' })"
      >
        <view class="relative flex flex-col w-full h-[180rpx] bg-[#F8F9FF] rounded-12rpx">
          <view class="relative flex flex-col w-full w-full h-full items-center justify-center">
            <image
              class="w-full h-full absolute z-0 rounded-12rpx"
              :src="reverseSideImg"
              mode="aspectFill"
            />
            <image class="w-[60rpx] h-[60rpx] z-1" :src="cameraIcon" mode="aspectFill" />
            <view class="text-[#666666] text-[28rpx] font-400 mt-[8rpx] z-1">
              {{ reverseSideImg ? '重新上传' : '上传' }}
            </view>
          </view>
        </view>
        <view class="text-[#666666] text-[28rpx] font-500 mt-[16rpx]">反面</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'UploadItem',
  props: {
    title: { type: String, default: '' },
    showReverseSide: { type: Boolean, default: true },
    dataObj: { type: Object, default: () => ({}) },
  },

  emits: ['onItemClick'],

  setup(props, { emit }) {
    const cameraIcon = Icons.images.cameraIcon
    const obverseSideImg = computed(() => {
      return props.dataObj?.exampleObj?.obverseSide?.engineerImgUrl || ''
    })

    const reverseSideImg = computed(() => {
      return props.dataObj?.exampleObj?.reverseSide?.engineerImgUrl || ''
    })
    function onItemClick(obj) {
      emit('onItemClick', obj)
    }
    onMounted(() => {})
    return { cameraIcon, obverseSideImg, reverseSideImg, onItemClick }
  },
})
</script>

<style lang="scss" scoped></style>
