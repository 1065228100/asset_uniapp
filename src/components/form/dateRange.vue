<template>
  <uv-form-item
    :label="label"
    :labelPosition="labelPosition"
    :prop="prop"
    :required="isRequired"
    :labelWidth="labelWidth"
    :customStyle="{ padding: labelPosition === 'top' ? '8rpx' : 'auto' }"
    :borderBottom="borderBottom"
  >
    <view class="date-range-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <view class="date-range-picker flex items-center relative">
          <uv-input
            v-model="dateRangeText"
            :placeholder="disabled ? (dateRangeText ? placeholder : '--') : placeholder"
            readonly
            :disabled="disabled"
            prefixIcon="calendar"
            prefixIconStyle="font-size: 22px;color: #4080ff"
            :border="border"
            class="flex-1 date-range-input"
            @tap="openCalendar"
            fontSize="28rpx"
          >
            <template v-slot:suffix>
              <view v-if="dateRangeText && clearable && !disabled" @click.stop="clearDateRange">
                <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
              </view>
            </template>
          </uv-input>
        </view>
      </view>

      <!-- 日历弹窗 -->
      <uv-calendars
        ref="calendar"
        mode="range"
        :date="dateRangeArray"
        :startDate="minDate"
        :endDate="maxDate"
        :color="color"
        @confirm="confirmDateRange"
        :showMonth="showMonth"
        :insert="false"
        :closeOnClickOverlay="true"
        :round="round"
        :allowSameDay="true"
      ></uv-calendars>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 定义接口类型
interface DateRange {
  startDate: string
  endDate: string
}

// 组件属性定义
const props = defineProps({
  borderBottom: {
    type: Boolean,
    default: false,
  },
  border: {
    type: String,
    default: 'surround',
  },
  // 基本配置
  label: {
    type: String,
    default: '时间范围',
  },
  placeholder: {
    type: String,
    default: '请选择时间范围',
  },
  modelValue: {
    type: [Object, Array],
    default: () => ({ startDate: '', endDate: '' }),
  },
  // 日期范围限制
  minDate: {
    type: [String, Date],
    default: '',
  },
  maxDate: {
    type: [String, Date],
    default: '',
  },
  // 日历组件配置
  color: {
    type: String,
    default: '#4080ff',
  },
  showMonth: {
    type: Boolean,
    default: true,
  },
  round: {
    type: [Number, String],
    default: 10,
  },
  // 是否可清除选择
  clearable: {
    type: Boolean,
    default: true,
  },
  // 以下是新增的form-item相关属性
  // 用于表单验证的属性名
  prop: {
    type: String,
    default: '',
  },
  // 标签位置
  labelPosition: {
    type: String,
    default: 'top',
  },
  // 是否必填
  isRequired: {
    type: Boolean,
    default: false,
  },
  // 标签宽度
  labelWidth: {
    type: [String, Number],
    default: 'auto',
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false,
  },
})

// 事件定义
const emit = defineEmits(['update:modelValue', 'change', 'validate'])

// 日期选择相关
const calendar = ref(null)
const dateRangeText = ref('')
const dateRangeArray = ref(['']) // 用于日历组件回显的日期数组

// 计算属性：标准化输入值，支持数组和对象两种格式
const normalizedValue = computed<DateRange>(() => {
  const value = props.modelValue

  // 如果是数组格式 [startDate, endDate]
  if (Array.isArray(value) && value.length === 2) {
    return {
      startDate: value[0] || '',
      endDate: value[1] || '',
    }
  }

  // 如果是对象格式 {startDate, endDate}
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const objValue = value as Record<string, any>
    return {
      startDate: objValue.startDate || '',
      endDate: objValue.endDate || '',
    }
  }

  // 默认返回空对象
  return { startDate: '', endDate: '' }
})

// 计算属性：获取开始日期和结束日期
const startDate = computed(() => normalizedValue.value.startDate)
const endDate = computed(() => normalizedValue.value.endDate)

// 检测是否使用的是数组格式
const isArrayFormat = computed(() => Array.isArray(props.modelValue))

// 格式化日期为YYYY-MM-DD格式
const formatDate = (date) => {
  if (!date) return ''

  try {
    const d = date instanceof Date ? date : new Date(date)
    if (isNaN(d.getTime())) return '' // 无效日期返回空字符串

    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  } catch (error) {
    console.error('日期格式化错误:', error)
    return ''
  }
}

// 打开日历选择器
const openCalendar = () => {
  if (props.disabled) return
  if (calendar.value) {
    calendar.value.open()
  }
}

// 清除日期范围
const clearDateRange = () => {
  if (!dateRangeText.value) return // 如果已经是空的，不执行任何操作

  updateDateRange('', '')
  dateRangeText.value = ''
  dateRangeArray.value = [''] // 清空日期数组
}

// 日历选择确认
const confirmDateRange = (e) => {
  if (e && e.range && e.range.before && e.range.after) {
    const startDateValue = e.range.before
    const endDateValue = e.range.after

    // 设置显示文本
    dateRangeText.value = `${startDateValue}~${endDateValue}`

    // 更新日期数组用于回显
    dateRangeArray.value = [startDateValue, endDateValue]

    // 更新父组件值
    updateDateRange(startDateValue, endDateValue)
  }
}

// 更新日期范围值到父组件，按原始格式返回
const updateDateRange = (startDateValue: string, endDateValue: string) => {
  // 根据原始输入格式决定输出格式
  const value = isArrayFormat.value
    ? [startDateValue, endDateValue]
    : { startDate: startDateValue, endDate: endDateValue }

  emit('update:modelValue', value)
  emit('change', value)
}

// 监听父组件传入的值变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (!newVal) return

    // 使用标准化后的值
    if (startDate.value && endDate.value) {
      // 格式化日期以确保一致性
      const formattedStartDate = formatDate(startDate.value) || startDate.value
      const formattedEndDate = formatDate(endDate.value) || endDate.value

      dateRangeText.value = `${formattedStartDate}~${formattedEndDate}`
      dateRangeArray.value = [formattedStartDate, formattedEndDate]
    } else {
      dateRangeText.value = ''
      dateRangeArray.value = ['']
    }
  },
  { immediate: true, deep: true },
)

// 组件挂载时初始化
onLoad(() => {
  // 如果已有日期范围，初始化日期显示
  if (startDate.value && endDate.value) {
    const formattedStartDate = formatDate(startDate.value) || startDate.value
    const formattedEndDate = formatDate(endDate.value) || endDate.value

    dateRangeText.value = `${formattedStartDate}~${formattedEndDate}`
    dateRangeArray.value = [formattedStartDate, formattedEndDate]
  }
})

// 暴露组件方法
defineExpose({
  clearDateRange,
  openCalendar,
})
</script>

<style lang="scss" scoped>
.date-range-input {
  background-color: #f8fafc;
  border-radius: 8rpx;
}
</style>
