<template>
  <view class="flex flex-col w-full h-full bg-[#007BFF]">
    <view class="flex flex-col flex-1 overflow-hidden">
      <scroll-view
        scroll-y
        enable-flex
        scroll-with-animation
        class="flex flex-col w-full h-full"
        :scroll-into-view="bottomId"
      >
        <view class="relative flex flex-1 flex-col w-full bg-[#f4f5f6] pb-[60rpx] box-border">
          <view class="absolute flex flex-col w-full h-full z-0">
            <view
              class="flex flex-col-reverse w-full h-[320rpx]"
              :class="['bg-[linear-gradient(180deg,#007BFF_0%,#00A8FF_100%)]']"
            >
              <view
                class="w-full h-[160rpx]"
                :class="['bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#F7F7F7_100%)]']"
              ></view>
            </view>
          </view>
          <view class="flex flex-col flex-1 w-full box-border z-1 shrink-0">
            <slot></slot>
          </view>
          <!-- 底部锚点 -->
          <view id="anchor-bottom"></view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'OrderPageBg',
  props: {
    autoScrollToBottom: { type: Boolean, default: false },
  },
  setup(props) {
    const bottomId = ref(null)
    watch(
      () => props.autoScrollToBottom,
      async (val) => {
        console.log('autoScrollToBottom', val)
        if (val) {
          await nextTick()
          bottomId.value = 'anchor-bottom'
        }
      },
    )
    return { bottomId }
  },
})
</script>

<style></style>
