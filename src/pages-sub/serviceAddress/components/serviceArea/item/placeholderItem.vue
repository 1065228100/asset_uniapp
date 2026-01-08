<template>
  <view
    class="flex flex-row w-full h-[80rpx] items-center active:opacity-70 shrink-0"
    @click.stop="onClick"
  >
    <text class="flex-1 truncate text-[#999999] text-[28rpx]">
      {{ '请选择区域' }}
    </text>
    <view class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]" />
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'PlaceholderItem',
  setup(props, { emit }) {
    function onClick() {
      emit('click')
    }
    onMounted(() => {})
    return { onClick }
  },
})
</script>

<style lang="scss" scoped></style>
