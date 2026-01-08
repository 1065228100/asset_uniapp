<template>
  <view class="flex flex-row flex-wrap">
    <view
      class="flex flex-col h-[52rpx] box-border items-center justify-center rounded-[8rpx] mr-[20rpx] mb-[20rpx]"
      v-for="(item, index) in $props.dataList"
      :key="index"
      :style="{
        border: activeKey === item.key ? '2rpx solid #0366FF' : '2rpx solid #EBEBEB',
        background: activeKey === item.key ? '#E2EEFF' : '#F9F9F9',
      }"
      @click="onItemClick(item)"
    >
      <text
        class="text-[#333333] text-[26rpx] font-500 ml-[12rpx] mr-[12rpx]"
        :style="{ color: activeKey === item.key ? '#207DF5' : '#708193' }"
      >
        {{ item.label }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'CustomTagList',
  props: {
    defaultValue: { type: String, default: '' },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  emits: ['onTagClick'],
  setup(props, { emit }) {
    const activeKey = ref(props.defaultValue)
    watch(
      () => props.defaultValue,
      () => {
        activeKey.value = props.defaultValue
      },
    )
    function onItemClick(item) {
      activeKey.value = item.key
      emit('onTagClick', item)
    }
    onMounted(() => {})
    return { activeKey, onItemClick }
  },
})
</script>

<style lang="scss" scoped></style>
