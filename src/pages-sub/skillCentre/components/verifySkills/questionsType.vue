<template>
  <view class="flex flex-row w-full">
    <view
      class="flex items-center justify-center p-[4rpx_20rpx_4rpx_20rpx] box-border rounded-[20rpx_0_20rpx_0rpx]"
      :style="{ background: typeObj.background }"
    >
      <text class="text-[28rpx] shrink-0" :style="{ color: typeObj.color }">
        {{ typeObj.label }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'QuestionsType',
  props: {
    type: { type: String, default: '' },
  },
  setup(props, { emit }) {
    const typeObj = computed(() => {
      const obj = { background: '', color: '', label: '' }
      if (props.type === 'SINGLE_CHOICE') {
        obj.background = '#EFF6FF'
        obj.color = '#1D4ED8'
        obj.label = '单选题'
      }
      if (props.type === 'MULTIPLE_CHOICE') {
        obj.background = '#ECFDF5'
        obj.color = '#047857'
        obj.label = '多选题'
      }
      if (props.type === 'TRUE_OR_FALSE') {
        obj.background = '#FFFBEB'
        obj.color = '#F59E0B'
        obj.label = '判断题'
      }
      return obj
    })

    onMounted(() => {})
    return { typeObj }
  },
})
</script>

<style lang="scss" scoped></style>
