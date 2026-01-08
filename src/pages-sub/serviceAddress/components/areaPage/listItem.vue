<template>
  <view
    class="flex flex-col w-full"
    @click.stop="onItemClick"
    :class="[$props.dataObj.disabled ? 'active:opacity-100' : 'active:opacity-70']"
  >
    <view class="flex flex-row w-full justify-center p-[20rpx_0rpx_20rpx_0rpx] box-border">
      <text
        class="flex-1 text-[30rpx] font-medium"
        :class="[$props.dataObj.disabled ? 'text-[#999999]' : 'text-[#333333]']"
      >
        {{ dataObj.areaName || '' }}
      </text>
      <view
        class="text-[28rpx] text-[#666666]"
        v-if="!$props.dataObj.isLeaf && $props.dataObj.checkMark"
      >
        已选择
      </view>
      <view
        v-if="!$props.dataObj.isLeaf"
        class="i-carbon-chevron-right text-[36rpx] font-bold ml-[8rpx] text-[#999999]"
      />
      <view
        v-if="$props.dataObj.isLeaf && $props.dataObj.checkMark"
        class="i-carbon-checkmark text-[34rpx] font-bold ml-[8rpx] text-[#0366FF]"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ListItem',
  props: {
    dataObj: { type: Object, default: () => ({}) },
    showLine: { type: Boolean, default: true },
  },
  setup(props, { emit }) {
    function onItemClick() {
      if (props.dataObj.disabled) {
        return
      }
      emit('onItemClick', props.dataObj)
    }
    onMounted(() => {})
    return { onItemClick }
  },
})
</script>

<style lang="scss" scoped></style>
