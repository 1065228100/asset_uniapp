<template>
  <view class="flex flex-col w-full mt-[20rpx]">
    <view class="text-[#333333] text-[32rpx] font-500 shrink-0">预览</view>
    <view class="flex flex-col">
      <view class="flex flex-col items-center mt-[20rpx]">
        <view class="flex flex-col w-full bg-[#F8F9FF] rounded-12rpx">
          <image
            class="flex flex-col items-center justify-center w-full h-full rounded-12rpx"
            :src="$props.noProofCrime"
            mode="widthFix"
          ></image>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'UploadedItem',
  props: {
    noProofCrime: { type: String, default: '' },
  },
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
