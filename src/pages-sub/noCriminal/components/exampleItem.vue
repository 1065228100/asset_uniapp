<template>
  <view class="flex flex-col w-full mt-[20rpx]">
    <view class="text-[#333333] text-[32rpx] font-500 shrink-0">{{ $props.title }}</view>
    <view class="flex flex-col">
      <view class="flex flex-col items-center mt-[20rpx]">
        <view class="flex flex-col w-full bg-[#F8F9FF] rounded-12rpx">
          <image
            class="flex flex-col items-center justify-center w-full h-full rounded-12rpx"
            src="https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/no-Proof-Crime.png"
            mode="widthFix"
          ></image>
        </view>
      </view>
    </view>
    <view class="flex flex-col mt-[30rpx] text-[#999999] text-[26rpx]">
      提交证明须知：
      <view>1、照片需完整、清晰可见。</view>
      <view>2、您需要对您上传的证明的真实性及准确性负责，否则您需要承担由此造成的不利后果。</view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ExampleItem',
  props: { title: { type: String, default: '' } },
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
