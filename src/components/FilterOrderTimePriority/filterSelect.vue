<!--  筛选条件  -->
<template>
  <view class="filter-select">
    <OrderStatus
      v-bind="$attrs"
      :tabList="computedTabList"
      @onChange="onOrderChange"
      :defaultStatus="computedDefaultOrderStatus"
      @update:defaultStatus="updateDefaultOrderStatus"
    />
    <ServiceScenario v-if="isShowServiceScenario" @onChange="onSceneChange" />
    <TimeSelect
      @onChange="onTimeChange"
      :defaultTime="defaultTime"
      :defaultKey="computedDefaultKey"
      @update:defaultKey="updateDefaultKey"
    />
    <ServiceProvider
      v-if="isShowServiceProvider"
      @onChange="onServiceProviderChange"
      :defaultValue="defaultServiceProvider"
      @update:defaultValue="updateDefaultValue"
      :defaultLabel="serviceDefaultLabel"
    />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OrderStatus from '@/components/FilterOrderTimePriority/components/OrderStatus.vue'
import TimeSelect from '@/components/FilterOrderTimePriority/components/TimeSelect.vue'
import ServiceScenario from '@/components/FilterOrderTimePriority/components/ServiceScenario.vue'
import ServiceProvider from '@/components/FilterOrderTimePriority/components/ServiceProvider.vue'
import dayjs from 'dayjs'

// Props定义
const props = defineProps({
  serviceDefaultLabel: {
    type: String,
    default: '服务商', // 默认显示内容
  },
  tabList: {
    type: Array,
    default: () => [],
  },
  defaultOrderStatus: {
    type: String,
    default: '',
  },
  defaultKey: {
    type: String,
    default: '',
  },
  defaultTime: {
    type: Array,
    default: () => [dayjs().subtract(1, 'year').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
  },
  isShowServiceScenario: {
    type: Boolean,
    default: true,
  },
})

// Emits定义
const emit = defineEmits([
  'update:defaultKey',
  'update:defaultOrderStatus',
  'onOrderChange',
  'onTimeChange',
  'onSceneChange',
  'onServiceProviderChange',
])

// 响应式状态
const isShowServiceProvider = ref(false)
const defaultServiceProvider = ref('')

// 计算属性
const computedTabList = computed(() => {
  const data = uni.getStorageSync('currentRoute') || {}
  return ['moreOrder'].includes(data.goTo)
    ? props.tabList.filter((item) => item.key !== 'ERROR')
    : props.tabList
})

const computedDefaultKey = computed(() => props.defaultKey)
const computedDefaultOrderStatus = computed(() => props.defaultOrderStatus)

// 更新方法
function updateDefaultKey(value) {
  emit('update:defaultKey', value)
}

function updateDefaultOrderStatus(value) {
  emit('update:defaultOrderStatus', value)
}

function updateDefaultValue(value) {
  defaultServiceProvider.value = value
}

// 生命周期钩子
onMounted(() => {
  const data = uni.getStorageSync('currentRoute') || {}
  isShowServiceProvider.value = data.goTo !== 'moreOrder'
})

// 方法
/**
 * 点击选中工单状态
 */
function onOrderChange(data) {
  emit('onOrderChange', data)
}

/**
 * 点击选中时间
 */
function onTimeChange(time) {
  emit('onTimeChange', time)
}

/**
 * 点击选中场景服务id
 */
function onSceneChange(id) {
  emit('onSceneChange', id)
}

/**
 * 点击选择服务商
 * @param id
 */
function onServiceProviderChange(id) {
  emit('onServiceProviderChange', id)
}
</script>

<style scoped lang="scss">
.filter-select {
  background-color: #fff;
  padding: 24rpx 0rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
</style>
