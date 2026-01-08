<template>
  <view
    class="flex flex-row w-full items-center"
    :class="[!$props.disabled && 'active:opacity-70']"
    @click.stop="onClick"
  >
    <text class="font-normal" :style="{ color: $props.titleColor, fontSize: $props.titleFontSize }">
      {{ $props.title }}
    </text>
    <view
      class="h-[15px] w-[15px] shrink-0 rounded-full ml-[8px] flex items-center justify-center"
      :style="{ border: borderColor, background: checkBgColor }"
    >
      <uv-icon v-if="showIcon" name="checkbox-mark" :color="iconColor" size="13"></uv-icon>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue'
export default defineComponent({
  //* * * * 自定义复选框 */
  //* * * * 暂时这样定义 后面 再优化 value暂时只接受  Boolean类型 */
  name: 'CustomCheckBox',
  props: {
    title: { type: String, default: '' },
    value: { type: Boolean, default: false },
    titleColor: { type: String, default: '#333333' },
    titleFontSize: { type: String, default: '30rpx' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:value', 'change'],
  setup(props, { emit }) {
    const checkBgColor = computed(() => {
      if (props.disabled) {
        return '#ebedf0'
      } else if (innerValue.value) {
        return '#0366FF'
      } else {
        return '#ffffff'
      }
    })
    const borderColor = computed(() => {
      if (props.disabled) {
        return '1px solid #D0D0D0'
      }
      if (innerValue.value) {
        return '1px solid #0366FF'
      }
      return '1px solid #D0D0D0'
    })

    const showIcon = computed(() => {
      if (innerValue.value) {
        return true
      }
      if (props.disabled) {
        return false
      }
      return true
    })

    const innerValue = computed<boolean>({
      get: () => props.value,
      set: (val) => {
        emit('update:value', val)
        emit('change', val)
      },
    })
    const iconColor = computed(() => {
      if (props.disabled) {
        return '#D0D0D0'
      }
      return '#ffffff'
    })
    function onClick() {
      if (props.disabled) {
        return
      }
      innerValue.value = !innerValue.value
    }

    onMounted(() => {})
    return { checkBgColor, borderColor, iconColor, showIcon, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
