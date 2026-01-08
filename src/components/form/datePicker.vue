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
    <view class="date-picker-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <view class="date-picker flex items-center relative">
          <!-- 输入框显示选中值，只读模式，点击后打开时间选择器 -->
          <uv-input
            v-model="dateText"
            :placeholder="disabled ? (dateText ? placeholder : '--') : placeholder"
            readonly
            :disabled="disabled"
            prefixIcon="calendar"
            prefixIconStyle="font-size: 22px;color: #4080ff"
            :border="border"
            class="flex-1 date-input"
            @tap="openDatetimePicker"
            fontSize="28rpx"
          >
            <!-- 后缀图标：选中值时显示清除图标 -->
            <template v-slot:suffix>
              <view v-if="dateText && clearable && !disabled" @click.stop="clearDate">
                <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
              </view>
            </template>
          </uv-input>
        </view>
      </view>

      <!-- 日期时间选择器弹窗 -->
      <uv-datetime-picker
        ref="datetimePicker"
        v-model="dateValue"
        :mode="mode"
        :showToolbar="showToolbar"
        :title="title"
        :confirmText="confirmText"
        :cancelText="cancelText"
        :confirmColor="confirmColor"
        :cancelColor="cancelColor"
        :maxDate="maxDate"
        :minDate="minDate"
        :minHour="minHour"
        :maxHour="maxHour"
        :minMinute="minMinute"
        :maxMinute="maxMinute"
        :filter="filter"
        :formatter="formatter"
        :closeOnClickOverlay="closeOnClickOverlay"
        :itemHeight="itemHeight"
        :visibleItemCount="visibleItemCount"
        :loading="loading"
        :round="round"
        @confirm="confirmDate"
        @cancel="cancelSelect"
        @change="changeDate"
        @close="closeDate"
      ></uv-datetime-picker>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, watch, nextTick } from 'vue'
import { formatDate } from '@/utils/index'
import { onLoad } from '@dcloudio/uni-app'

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
    default: '选择时间',
  },
  placeholder: {
    type: String,
    default: '请选择时间',
  },
  modelValue: {
    type: [String, Number],
    default: '',
  },
  // 时间选择器模式
  mode: {
    type: String,
    default: 'datetime',
    validator: (value: any) => {
      return ['datetime', 'date', 'time', 'year-month', 'year'].includes(value)
    },
  },
  // 时间格式化函数
  formatter: {
    type: Function,
    default: null,
  },
  // 时间过滤函数
  filter: {
    type: Function,
    default: null,
  },
  // 日期时间选择器配置
  showToolbar: {
    type: Boolean,
    default: true,
  },
  title: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: '确认',
  },
  cancelText: {
    type: String,
    default: '取消',
  },
  confirmColor: {
    type: String,
    default: '#3c9cff',
  },
  cancelColor: {
    type: String,
    default: '#909193',
  },
  // 时间范围限制
  maxDate: {
    type: Number,
    default: () => {
      // 默认为当前日期后十年
      const date = new Date()
      date.setFullYear(date.getFullYear() + 10)
      return date.getTime()
    },
  },
  minDate: {
    type: Number,
    default: () => {
      // 默认为当前日期前十年
      const date = new Date()
      date.setFullYear(date.getFullYear() - 10)
      return date.getTime()
    },
  },
  // 时间模式下的范围限制
  minHour: {
    type: Number,
    default: 0,
  },
  maxHour: {
    type: Number,
    default: 23,
  },
  minMinute: {
    type: Number,
    default: 0,
  },
  maxMinute: {
    type: Number,
    default: 59,
  },
  // UI配置项
  round: {
    type: [String, Number],
    default: 10,
  },
  closeOnClickOverlay: {
    type: Boolean,
    default: true,
  },
  itemHeight: {
    type: [String, Number],
    default: 44,
  },
  visibleItemCount: {
    type: [String, Number],
    default: 5,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  // 是否可清除选择
  clearable: {
    type: Boolean,
    default: true,
  },
  // 以下是form-item相关属性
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
  // 日期格式化显示格式
  format: {
    type: String,
    default: '',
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
const datetimePicker = ref(null)
const dateText = ref('') // 输入框显示的文本

// 初始化时间选择器的值，确保类型正确
const initDateValue = () => {
  let value = props.modelValue || ''
  if (value && typeof value === 'string' && /^\d+$/.test(value)) {
    // 如果是纯数字字符串，转换为数字
    value = Number(value)
  }
  return value
}

const dateValue = ref(initDateValue()) // 时间选择器的值

const getCurrentDefaultValue = () => {
  if (props.mode === 'time') {
    // 时间模式默认返回 00:00
    return '00:00'
  }

  // 其他模式返回当天 00:00:00 的时间戳
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayTimestamp = today.getTime()
  const max = props.maxDate
  const min = props.minDate
  return Math.min(Math.max(todayTimestamp, min), max)
}

// 打开日期时间选择器
const openDatetimePicker = async () => {
  if (props.disabled) return
  if (!dateValue.value) {
    dateValue.value = getCurrentDefaultValue()
  }
  await nextTick()
  if (datetimePicker.value) {
    datetimePicker.value.open()
  }
}

// 清除日期
const clearDate = () => {
  dateText.value = ''
  dateValue.value = ''
  updateDate('' as string)
}

// 取消选择时的处理
const cancelSelect = () => {
  // 取消选择时不做任何操作
}

// 日期变更时的处理
const changeDate = (e: any) => {
  console.log('changeDate', e)
}

// 关闭日期选择器
const closeDate = () => {
  console.log('closeDate')
}

// 确认选择时的处理
const confirmDate = (e: any) => {
  console.log('confirmDate', e)

  if (!e || !e.value) return

  const value = e.value ? String(e.value) : ''

  // 更新dateValue
  dateValue.value = value

  // 根据不同模式格式化显示文本
  updateDisplayText(value)

  // 更新父组件值
  updateDate(value as string | number)
}

// 更新显示文本
const updateDisplayText = (value: string | number) => {
  if (!value) {
    dateText.value = ''
    return
  }

  try {
    // 对于时间模式，直接显示
    if (props.mode === 'time') {
      dateText.value = String(value)
      return
    }

    // 获取日期格式
    let dateFormat = 'yyyy-MM-dd'
    if (props.mode === 'datetime') {
      dateFormat = 'yyyy-MM-dd hh:mm'
    } else if (props.mode === 'year-month') {
      dateFormat = 'yyyy-MM'
    } else if (props.mode === 'year') {
      dateFormat = 'yyyy'
    }

    // 如果有自定义格式，使用自定义格式
    if (props.format) {
      dateFormat = props.format
    }
    console.log('dateFormat1111', String(value), dateFormat)
    // 使用导入的formatDate函数
    dateText.value = formatDate(String(value), dateFormat)
    console.log('dateText.value', dateText.value)
  } catch (error) {
    console.error('日期格式化错误:', error)
    dateText.value = String(value)
  }
}
// 更新日期值到父组件
const updateDate = (value: string | number) => {
  emit('update:modelValue', value)
  emit('change', value)
  // 触发表单验证
  emit('validate')
}

// 监听父组件传入的值变化
watch(
  () => props.modelValue,
  (newVal) => {
    // 转换为正确的数字类型时间戳
    let convertedValue = newVal
    if (newVal && typeof newVal === 'string' && /^\d+$/.test(newVal)) {
      // 如果是纯数字字符串，转换为数字
      convertedValue = Number(newVal)
    }

    // 更新内部值
    dateValue.value = convertedValue

    // 更新显示文本
    updateDisplayText(convertedValue)
  },
  { immediate: true },
)

// 组件挂载后设置格式化函数
onLoad(() => {
  if (props.formatter && datetimePicker.value && datetimePicker.value.setFormatter) {
    // 如果提供了formatter并且组件支持setFormatter方法
    datetimePicker.value.setFormatter(props.formatter)
  }

  // 初始化显示值
  if (props.modelValue) {
    // 确保使用正确的数值类型
    let value = props.modelValue
    if (typeof value === 'string' && /^\d+$/.test(value)) {
      value = Number(value)
    }
    updateDisplayText(value)
  }
})

// 暴露组件方法
defineExpose({
  clearDate,
  openDatetimePicker,
})
</script>

<style lang="scss" scoped>
.date-input {
  border-radius: 8rpx;
  background-color: #f8fafc;
}
</style>
