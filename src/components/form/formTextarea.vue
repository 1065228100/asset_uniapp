<template>
  <uv-form-item
    :label="label"
    :labelPosition="labelPosition"
    :prop="prop"
    :required="isRequired"
    :labelWidth="labelWidth"
    :customStyle="{ padding: labelPosition === 'top' ? `${yPadding} 0` : 'auto' }"
    :borderBottom="borderBottom"
  >
    <view v-if="textMode" class="text-mode">
      <text :class="{ 'text-gray-400': !inputValue }">{{ inputValue || '--' }}</text>
    </view>
    <uv-textarea
      v-else
      ref="field"
      v-model="inputValue"
      :placeholder="disabled ? (inputValue ? placeholder : '--') : placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      :height="height"
      :autoHeight="autoHeight"
      :count="count"
      :border="border"
      @blur="handleBlur"
      @focus="handleFocus"
      @input="handleInput"
      @linechange="handleLineChange"
      @confirm="handleConfirm"
      :textStyle="textStyle"
      :countStyle="countStyle"
      :customStyle="customStyle"
    />
  </uv-form-item>
</template>

<script setup lang="ts">
import { computed, ref, watch, PropType, inject, nextTick } from 'vue'

// 定义组件属性
const props = defineProps({
  borderBottom: {
    type: Boolean,
    default: false,
  },
  border: {
    type: String,
    default: 'surround',
  },
  modelValue: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  maxlength: {
    type: [Number],
    default: 140,
  },
  // 文本对齐方式
  textAlign: {
    type: String,
    default: 'left',
  },
  // 也支持旧的属性名(为了兼容)
  inputAlign: {
    type: String,
    default: '',
  },
  labelPosition: {
    type: String,
    default: 'top',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  // 用于表单验证的属性名
  prop: {
    type: String,
    default: '',
  },
  // 是否必填
  isRequired: {
    type: Boolean,
    default: false,
  },
  labelWidth: {
    type: [String, Number],
    default: 'auto',
  },
  yPadding: {
    type: [String],
    default: '8rpx',
  },
  textMode: {
    type: Boolean,
    default: false,
  },
  // textarea特有属性
  height: {
    type: [String, Number],
    default: 70,
  },
  autoHeight: {
    type: Boolean,
    default: false,
  },
  count: {
    type: Boolean,
    default: false,
  },
  textStyle: {
    type: Object,
    default: () => ({}),
  },
  countStyle: {
    type: Object,
    default: () => ({}),
  },
  customStyle: {
    type: Object,
    default: () => ({}),
  },
})

// 定义事件
const emit = defineEmits([
  'update:modelValue',
  'blur',
  'focus',
  'input',
  'linechange',
  'confirm',
  'validate',
])

// 本地输入值
const inputValue = ref(props.modelValue)

// 引用uv-textarea元素
const field = ref(null)

// 计算默认placeholder
const placeholder = computed(() => {
  if (props.placeholder) return props.placeholder
  return '请输入内容'
})

// 监听值变化
watch(
  () => props.modelValue,
  (newVal) => {
    inputValue.value = newVal
  },
)

// 监听本地值变化
watch(
  () => inputValue.value,
  (newVal) => {
    emit('update:modelValue', newVal)
  },
)

// 事件处理
const handleBlur = (event: any) => {
  emit('blur', event)
}

const handleFocus = (event: any) => {
  emit('focus', event)
}

const handleInput = (event: any) => {
  emit('input', event)
}

const handleLineChange = (event: any) => {
  emit('linechange', event)
}

const handleConfirm = (event: any) => {
  emit('confirm', event)
}

// 暴露给父组件的方法
defineExpose({
  field,
})
</script>

<style lang="scss" scoped>
// 根据textAlign或inputAlign设置文本域文本对齐方式
:deep(.uv-textarea) {
  text-align: v-bind('inputAlign || textAlign');
}

.text-mode {
  padding: 12rpx 0;
  font-size: 32rpx;
  line-height: 1.5;
  text-align: v-bind('inputAlign || textAlign');
  word-break: break-all; /* 允许在任何字符处换行 */
  white-space: normal; /* 允许文本换行 */
  background-color: #f5f7fa;
  padding-top: 6px;
  padding-bottom: 6px;
  padding-left: 9px;
  padding-right: 9px;
  border-radius: 4px;
  border-width: 0.5px !important;
  border-color: #dadbde !important;
  border-style: solid;
}
</style>
