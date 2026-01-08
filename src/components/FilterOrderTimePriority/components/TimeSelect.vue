<!-- 时间选择组件  -->
<template>
  <div class="time-select">
    <div class="flex items-center justify-center" @click="onClick">
      <div
        class="label font-PingFang-Bold font-semibold text-32rpx"
        :style="{
          '--color': ['week', 'month', 'year', 'customize'].includes(computedDefaultKey)
            ? '#0366FF'
            : '#000',
        }"
      >
        {{ defaultLabel }}
      </div>
      <div
        class="triangle relative w-0 h-0 ml-5rpx"
        :style="{
          '--color': ['week', 'month', 'year', 'customize'].includes(computedDefaultKey)
            ? '#0366FF'
            : '#666',
        }"
      ></div>
    </div>
    <uv-popup
      ref="popup"
      mode="bottom"
      round="16rpx"
      :overlay="true"
      :close-on-click-overlay="true"
      @close="closePopup"
      @maskClick="closePopup"
    >
      <div class="w-auto p-40rpx p-x-30rpx min-h-300rpx">
        <div class="flex items-center flex-wrap">
          <div
            @click="onClickTabItem(item)"
            v-for="item in tabList"
            :key="item.key"
            class="tab-item w-116rpx h-52rpx flex items-center justify-center mr-32rpx rounded-8rpx text-26rpx font-PingFang-Bold font-medium mb-40rpx"
            :class="{ active: item.key === computedDefaultKey }"
          >
            {{ item.label }}
          </div>
        </div>
        <DateRange
          v-if="computedDefaultKey === 'customize'"
          label=""
          labelWidth="0rpx"
          @change="changeTime"
          :modelValue="internalTime"
          @update:modelValue="updateInternalTime"
        />
        <button
          v-if="computedDefaultKey === 'customize'"
          class="confirm-btn mt-30rpx mx-auto w-full rounded-full text-white h-80rpx"
          @click="onConfirm"
        >
          确认
        </button>
      </div>
    </uv-popup>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import DateRange from '@/components/form/dateRange.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// Props定义
const props = defineProps({
  defaultTime: {
    type: Array,
    default: () => [dayjs().subtract(1, 'year').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')], // 默认当天
  },
  defaultKey: {
    type: String,
    default: 'customize',
  }, // 默认选中的key
})

// Emits定义
const emit = defineEmits(['update:defaultKey', 'onChange'])

// 响应式状态
const popup = ref(null)
const defaultLabel = ref('时间') // 默认显示内容
const selectTime = ref([]) // 自定义选择的时间
const internalTime = ref([]) // 内部使用的时间值，用于替代直接修改props

// 监听props.defaultTime的变化，更新内部时间
watch(
  () => props.defaultTime,
  (newVal) => {
    internalTime.value = [...newVal]
  },
  { immediate: true },
)

// 更新内部时间并发出事件
function updateInternalTime(value) {
  internalTime.value = value
  selectTime.value = value
}

// 计算属性
const computedDefaultKey = computed({
  get: () => props.defaultKey,
  set: (value) => emit('update:defaultKey', value),
})

// 数据列表
const tabList = ref([
  {
    key: 'week',
    label: '近一周',
    value: [dayjs().subtract(1, 'week').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
  },
  {
    key: 'month',
    label: '近一月',
    value: [dayjs().subtract(1, 'month').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
  },
  {
    key: 'year',
    label: '近一年',
    value: [dayjs().subtract(1, 'year').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
  },
  {
    key: 'customize',
    label: '自定义',
  },
])

// 生命周期钩子
onLoad(() => {
  // 默认值赋值
  const result = tabList.value.find((item) => item.key === computedDefaultKey.value)
  onClickTabItem(result)
})

// 方法
/**
 * 点击选中下拉列表
 */
function onClick() {
  // 通过ref打开popup
  popup.value?.open()
}

/**
 * 关闭弹窗
 */
function closePopup() {
  popup.value?.close()
}

/**
 * 点击tab
 */
function onClickTabItem(data) {
  computedDefaultKey.value = data.key
  // 自定义不隐藏
  if (data.key === 'customize') {
    return
  }
  closePopup()
  emit('onChange', data.value)
}

/**
 * 自定义时间变更
 * @param time
 */
function changeTime(time) {
  selectTime.value = time
}

/**
 * 确认自定义时间
 */
function onConfirm() {
  closePopup()
  emit('onChange', selectTime.value)
}
</script>

<style scoped lang="scss">
.time-select {
  .label {
    color: var(--color);
  }

  .triangle::before {
    position: absolute;
    top: -4rpx;
    left: 6rpx;
    content: '';
    border-top: 12rpx solid var(--color);
    border-right: 12rpx solid transparent;
    /* 倒三角形的尺寸 */
    border-left: 12rpx solid transparent;
  }

  .tab-item {
    color: #708193;
    background: #f9f9f9;
    border: 2rpx solid #ebebeb;
  }

  .active {
    color: #207df5;
    background: #e2eeff;
    border: 2rpx solid #0366ff;
  }

  .confirm-btn {
    display: block;
    font-size: 28rpx;
    line-height: 80rpx;
    text-align: center;
    background-color: #0366ff;
  }
}
</style>
