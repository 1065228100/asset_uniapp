<template>
  <view class="flex flex-row w-full h-100rpx items-center">
    <view
      class="flex flex-col h-full justify-center items-center w-[120rpx]"
      :class="['text-[#666666] active:opacity-70']"
      @click.stop="onCancelClick"
    >
      取消
    </view>
    <text class="flex-1 text-[#333333] text-[32rpx] font-medium text-center">{{ title }}</text>
    <view
      v-if="showConfirm"
      class="flex flex-col h-full justify-center items-center w-[120rpx]"
      :class="['text-[#0366FF] active:opacity-70']"
      @click.stop="onConfirmClick"
    >
      确定
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ItemTop',
  props: {
    title: { type: String, default: '' },
    showConfirm: { type: Boolean, default: true },
  },
  setup(props, { emit }) {
    function onCancelClick() {
      emit('onCancelClick')
    }
    function onConfirmClick() {
      emit('onConfirmClick')
    }
    onMounted(() => {})
    return { onCancelClick, onConfirmClick }
  },
})
</script>

<style lang="scss" scoped></style>
