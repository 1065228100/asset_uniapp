<template>
  <view
    class="flex flex-col w-full h-full"
    :class="['rounded-t-[40rpx] p-[0rpx_30rpx_0_30rpx] box-border']"
  >
    <view class="flex flex-col w-full h-full overflow-hidden">
      <scroll-view enable-flex scroll-y class="flex flex-col w-full h-full">
        <slot></slot>
      </scroll-view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ContentBg',
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
