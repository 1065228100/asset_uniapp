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
    <uv-input
      v-else
      ref="field"
      v-model="inputValue"
      :placeholder="disabled ? (inputValue ? placeholder : '--') : placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      :clearable="clearable"
      :type="type"
      :password="showPassword && passwordVisible"
      :readonly="readonly"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
      @clear="handleClear"
      fontSize="28rpx"
      :border="border"
    >
      <template v-if="showPassword" #suffix>
        <view
          class="px-[16rpx] text-[#CDCDCD] w-36rpx h-36rpx"
          :class="passwordVisible ? 'i-carbon-view' : 'i-carbon-view-off'"
          @click="togglePassword"
        ></view>
        <!-- <uv-icon
            size="26"
            :name="passwordVisible ? 'eye' : 'eye-off-outline'"
            
            style="padding: 0 8px"
        /> -->
      </template>
    </uv-input>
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
    default: 30,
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
  clearable: {
    type: Boolean,
    default: true,
  },
  // 用于表单验证的属性名
  prop: {
    type: String,
    default: '',
  },
  // 输入框类型
  type: {
    type: String,
    default: 'text',
  },
  // 是否显示密码切换按钮
  showPassword: {
    type: Boolean,
    default: false,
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
  readonly: {
    type: Boolean,
    default: false,
  },
})

// 定义事件
const emit = defineEmits(['update:modelValue', 'input', 'blur', 'focus', 'clear', 'validate'])

// 本地输入值
const inputValue = ref(props.modelValue)

// 引用uv-input元素
const field = ref(null)

// 密码可见状态
const passwordVisible = ref(true)

// 计算默认placeholder
const placeholder = computed(() => {
  if (props.placeholder) return props.placeholder

  return props.type === 'password' ? '请输入密码' : '请输入'
})

// 监听值变化
watch(
  () => props.modelValue,
  (newVal) => {
    // console.log('newVal-modelValue', newVal)
    inputValue.value = newVal
  },
)

// 监听本地值变化
watch(
  () => inputValue.value,
  (newVal) => {
    // console.log('newVal-inputValue', newVal)
    emit('update:modelValue', newVal)
  },
)

// 判断是否有必填规则
// const isRequired = computed(() => {
//   return props.rules.some((rule) => rule.required)
// })

// 事件处理
const handleInput = (event: any) => {
  // 实时更新输入值并发出事件
  const value = event.detail?.value || event.target?.value || event
  inputValue.value = value
  emit('input', event)
}

const handleBlur = (event: any) => {
  emit('blur', event)
}

const handleFocus = (event: any) => {
  emit('focus', event)
}

const handleClear = () => {
  emit('clear')
}

// 切换密码显示状态
const togglePassword = () => {
  passwordVisible.value = !passwordVisible.value
}

// 暴露给父组件的方法
defineExpose({
  field,
})
</script>

<style lang="scss" scoped>
// 根据textAlign或inputAlign设置输入框文本对齐方式
:deep(.uv-input) {
  text-align: v-bind('inputAlign || textAlign');
}

.text-mode {
  padding: 12rpx 0;
  font-size: 32rpx;
  line-height: 1.5;
  text-align: v-bind('inputAlign || textAlign');
  word-break: break-all; /* 允许在任何字符处换行 */
  white-space: normal; /* 允许文本换行 */
  background-color: #fff;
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
