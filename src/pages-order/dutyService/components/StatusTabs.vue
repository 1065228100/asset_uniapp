<template>
  <view class="status-tabs">
    <uv-tabs
      :current="internalIndex"
      :activeColor="'#0366ff'"
      @change="onTabChange"
      :list="tabList"
      keyName="label"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'

defineOptions({
  name: 'StatusTabs',
})

interface TabItem {
  key: string
  label: string
}

const props = defineProps<{
  tabList: TabItem[]
  modelValue: string
}>()

const emit = defineEmits(['update:modelValue', 'change'])

// 内部维护的索引状态
const internalIndex = ref(0)

// 根据 modelValue 计算并更新内部索引
const updateInternalIndex = () => {
  if (!props.tabList || props.tabList.length === 0) {
    internalIndex.value = 0
    return
  }
  const index = props.tabList.findIndex((tab) => tab.key === props.modelValue)
  internalIndex.value = index >= 0 ? index : 0
}

// 初始化内部索引
updateInternalIndex()

// 监听外部 modelValue 变化，同步到内部索引
watch(
  () => props.modelValue,
  () => {
    nextTick(() => {
      updateInternalIndex()
    })
  },
  { immediate: true },
)

// 监听 tabList 变化，重新计算索引
watch(
  () => props.tabList,
  () => {
    nextTick(() => {
      updateInternalIndex()
    })
  },
  { deep: true, immediate: true },
)

// 标签切换事件
const onTabChange = (tabInfo: any) => {
  // uv-tabs 的 change 事件传递的是对象，包含 { value, label, rect, index } 等属性
  const index = tabInfo?.index ?? (typeof tabInfo === 'number' ? tabInfo : -1)

  if (typeof index !== 'number' || index < 0 || index >= props.tabList.length) {
    return
  }

  const tab = props.tabList[index]

  if (!tab) return

  // 更新内部索引
  internalIndex.value = index

  // 如果选中的是同一个，不触发事件
  if (tab.key === props.modelValue) return

  // 先更新 modelValue
  emit('update:modelValue', tab.key)
  // 然后触发 change 事件，让父组件调用接口
  emit('change', tab, index)
}
</script>

<style lang="scss" scoped>
.status-tabs {
  background-color: #fff;
  padding: 24rpx 0;
}
</style>
