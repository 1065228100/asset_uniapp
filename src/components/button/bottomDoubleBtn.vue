<template>
  <view
    class="flex flex-row w-full px-[50rpx] pt-[30rpx] box-border shrink-0 bg-[#ffffff]"
    :class="[
      '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
    ]"
  >
    <view
      v-if="$props.showLeft"
      class="flex-1 basis-0 flex h-[94rpx] justify-center items-center"
      :class="[
        'rounded-full border border-solid ',
        $props.disabledLeft
          ? 'active:opacity-100 text-[#999999] border-[#D1D1D1]'
          : 'active:opacity-70 text-[#0366FF] border-[#0366FF]',
      ]"
      :style="{ marginBottom: isSafeArea ? '0' : '30rpx' }"
      @click.stop="leftClick"
    >
      <text class="text-[32rpx]">{{ $props.leftTitle }}</text>
    </view>
    <view v-if="showPlaceholder" class="w-[30rpx] shrink-0"></view>
    <view
      v-if="$props.showRight"
      class="flex-1 basis-0 flex h-[94rpx] justify-center items-center active:opacity-70"
      :class="[
        'rounded-full',
        $props.disabledRight ? 'active:opacity-100 bg-[#99CDFF]' : 'active:opacity-70 bg-[#0366FF]',
      ]"
      :style="{ marginBottom: isSafeArea ? '0' : '30rpx' }"
      @click.stop="rightClick"
    >
      <text class="text-[#ffffff] text-[32rpx]">{{ $props.rightTitle }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'BottomDoubleBtn',
  props: {
    leftTitle: { type: String, default: '取消' },
    rightTitle: { type: String, default: '确定' },
    showLeft: { type: Boolean, default: true },
    showRight: { type: Boolean, default: true },
    disabledLeft: { type: Boolean, default: false },
    disabledRight: { type: Boolean, default: false },
  },
  emits: ['leftClick', 'rightClick'],
  setup(props, { emit }) {
    const isSafeArea = ref(false)
    function leftClick() {
      if (props.disabledLeft) {
        return
      }
      emit('leftClick')
    }
    function rightClick() {
      if (props.disabledRight) {
        return
      }
      emit('rightClick')
    }
    const showPlaceholder = computed(() => {
      return props.showLeft && props.showRight
    })
    onMounted(() => {
      const res = uni.getWindowInfo()
      isSafeArea.value = false
      if (res?.safeAreaInsets.bottom > 0) {
        isSafeArea.value = true
      }
    })
    return { isSafeArea, showPlaceholder, leftClick, rightClick }
  },
})
</script>

<style lang="scss" scoped></style>
