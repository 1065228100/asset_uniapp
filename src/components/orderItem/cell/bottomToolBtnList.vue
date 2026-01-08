<template>
  <view class="flex flex-col w-full min-h-[520rpx] bg-[#ffffff]">
    <view class="flex flex-row h-[92rpx] items-stretch">
      <view class="flex-1 flex flex-row items-center pl-[30rpx] box-border">
        <text class="text-[#333333] text-[32rpx] font-bold">工单工具箱</text>
      </view>
      <view
        class="shrink-0 px-[30rpx] box-border flex items-center justify-center active:opacity-70"
        @click.stop="onClose"
      >
        <view class="text-[#999999] w-[40rpx] h-[40rpx]" :class="['i-line-md-close']"></view>
      </view>
    </view>
    <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mb-[30rpx]"></view>
    <view class="flex-1 flex flex-col w-full pr-[30rpx] box-border shrink-0">
      <view class="flex flex-row w-full flex-wrap">
        <view
          class="flex flex-col shrink-0 ml-[30rpx] items-center active:opacity-70"
          v-for="(item, index) in $props.dataList"
          :key="index"
          @click.stop="onClick(item)"
        >
          <image class="w-[80rpx] h-[80rpx]" :src="item.icon" />
          <text class="text-[#333333] text-[28rpx] font-medium mt-[10px]">
            {{ item.name || '' }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
interface DataItem {
  name: string
  key: string
  type: string
  icon: string
}
export default defineComponent({
  name: 'BottomToolBtnList',
  props: {
    dataList: {
      type: Array as () => DataItem[],
      default: () => {
        return []
      },
    },
  },
  emits: ['close', 'itemClick'],
  setup(props, { emit }) {
    function onClose() {
      emit('close')
    }
    function onClick(item) {
      emit('itemClick', item)
    }
    onMounted(() => {})
    return { onClose, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
