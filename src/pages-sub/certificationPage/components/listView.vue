<template>
  <view class="flex flex-col w-full mt-[20rpx]">
    <view class="text-[#333333] text-[32rpx] font-500 shrink-0">{{ $props.title }}</view>
    <view class="flex flex-row flex-wrap gap-[20rpx]">
      <view
        class="basis-[calc(50%-10rpx)] flex flex-col items-center mt-[20rpx]"
        v-for="(item, index) in $props.dataList"
        :key="index"
        @click.stop="onItemClick(item)"
      >
        <view class="relative flex flex-col w-full h-[180rpx] bg-[#F8F9FF] rounded-12rpx">
          <view
            v-if="item.submitFlag !== 1"
            class="flex flex-col w-full w-full h-full items-center justify-center"
          >
            <image class="w-[60rpx] h-[60rpx]" :src="uploadingIcon" mode="aspectFill" />
            <view class="text-[#666666] text-[28rpx] font-400 mt-[8rpx]">上传</view>
          </view>
          <image
            v-else
            class="flex flex-col w-full w-full h-full rounded-12rpx"
            :src="uploadImage(item)"
            mode="aspectFill"
          />
          <view
            class="absolute flex flex-col top-0 right-0 p-[6rpx_12rpx_6rpx_12rpx]"
            :class="[
              item.submitFlag === 1
                ? 'bg-[#ECF4FF] text-[#1187F7] text-[26rpx] rounded-[0_12rpx_0_12rpx]'
                : 'bg-[#EEEFF7] text-[#999999] text-[26rpx] rounded-[0_12rpx_0_12rpx]',
            ]"
          >
            {{ item.submitFlag === 1 ? '已上传' : '未上传' }}
          </view>
        </view>
        <view class="text-[#666666] text-[28rpx] font-500 mt-[16rpx]">{{ item.name || '' }}</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'ListView',
  props: {
    title: { type: String, default: '' },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },

  emits: ['onItemClick'],

  setup(props, { emit }) {
    const uploadingIcon = Icons.images.uploadingIcon

    function uploadImage(obj) {
      const exampleObj = obj.exampleObj || {
        obverseSide: { engineerImgUrl: '' },
        reverseSide: { engineerImgUrl: '' },
      }
      const obverseSide = exampleObj.obverseSide
      const reverseSide = exampleObj.reverseSide
      if (obverseSide.engineerImgUrl.length > 0) {
        return obverseSide.engineerImgUrl
      }
      if (reverseSide.engineerImgUrl.length > 0) {
        return reverseSide.engineerImgUrl
      }
      return ''
    }
    function onItemClick(obj) {
      emit('onItemClick', obj)
    }
    onMounted(() => {})
    return { uploadingIcon, uploadImage, onItemClick }
  },
})
</script>

<style lang="scss" scoped></style>
