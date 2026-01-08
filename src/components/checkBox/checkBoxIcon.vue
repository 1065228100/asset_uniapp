<template>
  <view
    class="h-[15px] w-[15px] shrink-0 rounded-full flex items-center justify-center"
    :style="{ border: borderColor, background: checkBgColor }"
  >
    <uv-icon v-if="showIcon" name="checkbox-mark" :color="iconColor" size="13"></uv-icon>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'CheckBoxIconBtn',
  props: {
    disabled: { type: Boolean, default: false },
    value: { type: Boolean, default: false },
  },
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
    const iconColor = computed(() => {
      if (props.disabled) {
        return '#D0D0D0'
      }
      return '#ffffff'
    })
    const innerValue = computed<boolean>({
      get: () => props.value,
      set: (val) => {
        emit('update:value', val)
        emit('change', val)
      },
    })
    // function onClick() {
    //   if (props.disabled) {
    //     return
    //   }
    //   innerValue.value = !innerValue.value
    // }

    onMounted(() => {})
    return { checkBgColor, borderColor, showIcon, iconColor }
  },
})
</script>

<style lang="scss" scoped></style>
