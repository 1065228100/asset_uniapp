<template>
  <view
    class="background_view bg-amber"
    :class="{ disabled: $props.disabled }"
    @click.stop="onClick"
    :style="styleObject"
  >
    <text class="text-[32rpx]" :style="{ color: titleColor }">
      {{ $props.title }}
    </text>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'

const CustomButton = defineComponent({
  name: 'CustomButton',
  props: {
    title: {
      type: String,
      default: '确定',
    },
    height: {
      type: [String, Number],
      default: 94,
    },
    width: {
      type: [String, Number],
      default: '',
    },
    borderRadius: {
      type: [String, Number],
      default: 94,
    },
    background: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: '#FFFFFF',
    },
  },
  emits: ['onClick', 'click'],
  setup(props, { emit }) {
    // 文字颜色（这里只固定白色，如果禁用可以在样式里处理灰色）
    const titleColor = computed(() => {
      return props.color || '#FFFFFF'
    })

    // 背景色计算
    const backgroundColor = computed(() => {
      if (props.disabled) {
        return '#99CDFF'
      }
      return props.background ? props.background : '#0366FF'
    })

    // style 对象
    const styleObject = computed(() => ({
      height: `${props.height}rpx`,
      width: props.width === '' ? 'auto' : `${props.width}rpx`,
      'border-radius': `${props.borderRadius}rpx`,
      background: backgroundColor.value,
    }))

    // 点击事件
    function onClick() {
      if (!props.disabled) {
        emit('onClick') // 兼容旧版本
        emit('click') // 兼容新版本统一事件名称，为了兼容，保留两个事件
      }
    }

    return {
      titleColor,
      styleObject,
      onClick,
    }
  },
})

export default CustomButton
</script>

<style scoped lang="scss">
.background_view {
  display: flex;
  align-items: center;
  justify-content: center;

  &:not(.disabled):active {
    opacity: 0.7;
  }

  &.disabled {
    pointer-events: none;
  }
}
</style>
