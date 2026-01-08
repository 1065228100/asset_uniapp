<template>
  <view
    class="flex flex-col w-full px-[50rpx] box-border shrink-0 bg-[#ffffff]"
    :class="[
      '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
    ]"
  >
    <view class="flex w-full mt-[30rpx]" :style="{ marginBottom: isSafeArea ? '0' : '30rpx' }">
      <CustomButton
        class="w-full h-full"
        :title="$props.title"
        :disabled="$props.disabled"
        @onClick="handleClick"
      ></CustomButton>
    </view>
  </view>
</template>

<script lang="ts">
import CustomButton from '@/components/button/custom_button.vue'
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'BottomButton',
  components: {
    CustomButton,
  },
  props: {
    title: {
      type: String,
      default: '确定',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const isSafeArea = ref(false)
    const handleClick = () => {
      emit('click')
    }
    onMounted(() => {
      const res = uni.getWindowInfo()
      isSafeArea.value = false
      if (res?.safeAreaInsets.bottom > 0) {
        isSafeArea.value = true
      }
    })
    return { isSafeArea, handleClick }
  },
})
</script>

<style lang="scss" scoped></style>
