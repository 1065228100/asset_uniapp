<template>
  <view class="flex flex-row w-full">
    <view class="flex flex-col items-center">
      <view
        class="flex flex-col w-[60rpx] h-[60rpx] items-center justify-center shrink-0"
        :class="['rounded-full']"
        :style="{ backgroundColor: bgColor, color: textColor }"
      >
        {{ dataObj.step }}
      </view>
      <view v-if="dataObj.type !== 'success'" class="flex-1 w-2rpx bg-[#EBEBEB]"></view>
    </view>
    <view class="flex-1 flex flex-col ml-16rpx mb-20rpx">
      <text class="text-[30rpx] text-[#333] font-medium mt-14rpx">{{ dataObj.name }}</text>
      <text class="text-[28rpx] text-[#666] mt-8rpx">{{ dataObj.desc }}</text>
      <view v-if="$props.currentStep >= $props.dataObj.step" class="flex flex-row w-full mt-8rpx">
        <view class="mt-16rpx flex flex-row" v-if="dataObj.authentication">
          <view
            v-if="dataObj.type !== 'verifiedFlag' || dataObj.type !== 'success'"
            class="text-[#0366FF] text-[30rpx] active:opacity-70"
            @click.stop="onItemClick"
          >
            {{ dataObj.doneTitle }}
          </view>
          <view v-else class="text-[#63a102] text-[30rpx]">{{ dataObj.doneTitle }}</view>
        </view>
        <view
          v-else
          class="text-[#0366FF] text-[30rpx] active:opacity-70 mt-16rpx"
          @click.stop="onItemClick"
        >
          {{ dataObj.btnTitle }}
        </view>
      </view>
      <text v-else class="text-[28rpx] text-[#999] mt-16rpx">完成上一步后解锁</text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ListItem',
  props: {
    currentStep: { type: Number, default: 1 },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const bgColor = computed(() =>
      props.currentStep >= props.dataObj.step ? '#0366FF' : '#EBEBEB',
    )
    const textColor = computed(() =>
      props.currentStep >= props.dataObj.step ? '#FFFFFF' : '#999999',
    )
    function onItemClick() {
      emit('onItemClick', props.dataObj)
    }
    onMounted(() => {})
    return { bgColor, textColor, onItemClick }
  },
})
</script>

<style lang="scss" scoped></style>
