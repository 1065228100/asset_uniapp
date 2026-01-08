<template>
  <view
    class="flex flex-col p-[8rpx_16rpx_8rpx_16rpx] rounded-[8rpx] box-border"
    :class="['border border-solid', itemColor]"
    @click.stop="onClick"
  >
    <text class="text-[28rpx] font-medium">{{ dataItem.name || '' }}</text>
    <text v-if="dataItem.desc" class="text-[#666666] text-[28rpx] mt-4rpx">
      {{ dataItem.desc || '' }}
    </text>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'ListItem',
  props: {
    edit: { type: Boolean, default: false },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const state = reactive({ dataItem: props.dataObj })

    const { dataItem } = toRefs(state)
    const itemColor = computed(() => {
      if (dataItem.value.active && props.edit) {
        return 'border-[#0366FF] text-[#333333]'
      }
      if (dataItem.value.disabled && props.edit) {
        return 'bg-[#F5FAFF] border-[#FAFAFA] text-[#999999]'
      }
      return 'bg-[#F5FAFF] border-[#FAFAFA] text-[#333333]'
    })
    watch(
      () => props.dataObj,
      () => {
        dataItem.value = props.dataObj
      },
      { deep: true },
    )
    function onClick() {
      if (!props.edit) return
      if (dataItem.value.disabled) return
      emit('click', props.dataObj)
    }
    onMounted(() => {})
    return { dataItem, itemColor, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
