<template>
  <view class="flex flex-col w-full mt-[20rpx]">
    <view class="text-[#333333] text-[32rpx] font-500 shrink-0">{{ $props.title }}</view>
    <view class="flex flex-col">
      <view class="flex flex-col items-center mt-[20rpx]">
        <view class="flex flex-col w-full bg-[#F8F9FF] rounded-12rpx">
          <image
            class="flex flex-col items-center justify-center w-full h-full rounded-12rpx"
            :src="obverseSideImg"
            mode="widthFix"
          ></image>
        </view>
        <view class="text-[#666666] text-[28rpx] font-500 mt-[16rpx]">{{ $props.title }}正面</view>
      </view>
      <view class="flex flex-col items-center mt-[20rpx]">
        <view class="flex flex-col w-full bg-[#F8F9FF] rounded-12rpx">
          <image
            class="flex flex-col items-center justify-center w-full h-full rounded-12rpx"
            :src="reverseSideImg"
            mode="widthFix"
          ></image>
        </view>
        <view class="text-[#666666] text-[28rpx] font-500 mt-[16rpx]">{{ $props.title }}反面</view>
      </view>
    </view>
    <view class="flex flex-col mt-[30rpx] text-[#999999] text-[26rpx]">
      提交证书须知：
      <view>1、照片需完整、清晰可见。</view>
      <view>2、您需要对您上传的证件的真实性及准确性负责，否则您需要承担由此造成的不利后果。</view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ExampleItem',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const obverseSideImg = computed(() => {
      return props.dataObj?.exampleObj?.obverseSide?.imgUrl || ''
    })

    const reverseSideImg = computed(() => {
      console.log(props.dataObj?.exampleObj?.reverseSide?.imgUrl)
      return props.dataObj?.exampleObj?.reverseSide?.imgUrl || ''
    })
    onMounted(() => {})
    return { obverseSideImg, reverseSideImg }
  },
})
</script>

<style lang="scss" scoped></style>
