<!--  筛选条件  -->
<template>
  <div class="bg-white py-24rpx px-0 grid grid-cols-4">
    <OrderStatus
      v-bind="$attrs"
      :tabList="computedTabList"
      @onChange="onOrderChange"
      :defaultStatus="computedDefaultOrderStatus"
      @update:defaultStatus="(val) => emit('update:defaultOrderStatus', val)"
    />
    <TimeSelect
      @onChange="onTimeChange"
      :defaultTime="defaultTime"
      :defaultKey="computedDefaultKey"
      @update:defaultKey="(val) => emit('update:defaultKey', val)"
    />

    <PrioritySelect
      v-show="showPrioritySelect"
      @onChange="onPrioritySelect"
      :tab-list="priorityList"
      :defaultStatus="computedDefaultPriority"
      @update:defaultStatus="(val) => emit('update:defaultPriority', val)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import OrderStatus from './components/OrderStatus.vue'
import TimeSelect from './components/TimeSelect.vue'
import dayjs from 'dayjs'
import PrioritySelect from './components/PrioritySelect.vue'
import { onLoad } from '@dcloudio/uni-app'

defineOptions({
  name: 'FilterOrderTimePriority',
})

// Props
const props = defineProps({
  tabList: {
    type: Array,
    default: () => [],
  },
  defaultOrderStatus: {
    default: undefined,
  },
  defaultKey: {
    type: String,
    default: '',
  },
  defaultPriority: {
    type: String,
    default: '',
  },
  defaultTime: {
    type: Array,
    default: () => [dayjs().subtract(1, 'year').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
  },
  showPrioritySelect: {
    type: Boolean,
    default: true,
  },
})

// Emits
const emit = defineEmits([
  'update:defaultOrderStatus',
  'update:defaultKey',
  'update:defaultPriority',
  'onOrderChange',
  'onTimeChange',
  'onPrioritySelect',
  'onSceneChange',
])

const isShowServiceProvider = ref(false)
const routeQuery = ref<any>({})

// 数据
const priorityList = ref([
  { label: '全部', key: '' },
  { label: '一般', key: 'NORMAL' },
  { label: '重要', timeoutNum: '', key: 'HIGH' },
  { label: '紧急', key: 'URGENT' },
])

// 组件挂载时执行
onLoad((query) => {
  routeQuery.value = query || {}
  isShowServiceProvider.value = routeQuery.value.goTo !== 'moreOrder'
})

/**
 * 我的工单和全部工单【工单状态】：全部且不含异常
 * 查看更多的默认值 工单状态：服务中
 */
const computedTabList = computed(() => {
  return ['moreOrder'].includes(routeQuery.value.goTo as string)
    ? props.tabList.filter((item: any) => item.key !== 'ERROR')
    : props.tabList
})

// 计算属性 - 默认时间键
const computedDefaultKey = computed({
  get: () => props.defaultKey,
  set: (value: string) => emit('update:defaultKey', value),
})

// 计算属性 - 默认工单状态
const computedDefaultOrderStatus = computed({
  get: () => props.defaultOrderStatus,
  set: (value: any) => emit('update:defaultOrderStatus', value),
})

// 计算属性 - 默认优先级
const computedDefaultPriority = computed({
  get: () => props.defaultPriority,
  set: (value: string) => emit('update:defaultPriority', value),
})

/**
 * 点击选中工单状态
 */
function onOrderChange(data: any) {
  emit('onOrderChange', data)
}

/**
 * 点击选中时间
 */
function onTimeChange(time: any) {
  emit('onTimeChange', time)
}

/**
 * 点击选中场景服务id
 */
function onPrioritySelect(id: string) {
  emit('onPrioritySelect', id)
}

/**
 * 点击选中场景服务id
 */
function onSceneChange(id: string) {
  emit('onSceneChange', id)
}
</script>

<style>
/* 保留空样式块，因为原来的样式已通过UnoCSS实现 */
</style>
