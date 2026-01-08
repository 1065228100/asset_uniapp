<template>
  <view class="flex flex-row w-full">
    <text
      id="titleText"
      class="text-[30rpx] text-[#999999] shrink-0 mr-[16rpx]"
      :class="['[text-align:justify] [text-align-last:justify] max-w-[200rpx]']"
      :style="{ width: $props.width }"
    >
      {{ $props.title }}
    </text>
    <uv-rate class="w-[100rpx]" :readonly="true" activeColor="#ffca3e" :value="$props.value" />
    <text class="text-[#333333] text-[28rpx] ml-[16rpx]">{{ evaluationText }}</text>
  </view>
</template>

<script lang="ts">
import { defineComponent, onMounted, nextTick } from 'vue'
export default defineComponent({
  name: 'LabelRateCell',
  props: {
    title: { type: String, default: '' },
    value: { type: Number, default: 0 },
    width: { type: String, default: 'auto' },
    autoWidth: { type: Boolean, default: false }, // 是否计算宽度
    isClick: { type: Boolean, default: false },
  },
  emits: ['widthChange', 'click'],

  setup(props, { emit }) {
    const internal = getCurrentInstance()!
    const commentMap = {
      1: '非常差',
      2: '差',
      3: '一般',
      4: '好',
      5: '非常好',
    }

    const evaluationText = computed(() => {
      return commentMap[props.value]
    })
    const measure = () => {
      const vm: any = internal.proxy
      uni
        .createSelectorQuery()
        // 指定查询作用域到当前组件
        .in(vm.$scope)
        .select('#titleText')
        .boundingClientRect((rect) => {
          const targetRect = Array.isArray(rect) ? rect[0] : rect
          if (targetRect) {
            const width = targetRect.width
            emit('widthChange', width)
          }
        })
        .exec()
    }
    onMounted(() => {})
    onReady(() => {
      if (!props.autoWidth) {
        return
      }
      nextTick(function () {
        setTimeout(() => {
          measure()
        }, 200)
      })
    })
    return { evaluationText }
  },
})
</script>

<style lang="scss" scoped></style>
