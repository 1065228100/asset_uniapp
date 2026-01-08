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
    <view class="checkbox-component">
      <uv-checkbox-group
        v-model="checkboxValue"
        :shape="shape"
        :disabled="disabled"
        :activeColor="activeColor"
        :inactiveColor="inactiveColor"
        :size="size"
        :placement="placement"
        :labelSize="labelSize"
        :labelColor="labelColor"
        :labelDisabled="labelDisabled"
        :iconColor="iconColor"
        :iconSize="iconSize"
        :iconPlacement="iconPlacement"
        :borderBottom="borderBottom"
        @change="handleChange"
      >
        <uv-checkbox
          v-for="(item, index) in options"
          :key="index"
          :name="isObjectOptions ? item[valueKey] : item"
          :label="isObjectOptions ? item[labelKey] : item"
          :disabled="getItemDisabled(item)"
          :customStyle="checkboxStyle"
        ></uv-checkbox>
      </uv-checkbox-group>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'

// 组件属性定义
const props = defineProps({
  // borderBottom: {
  //   type: Boolean,
  //   default: false,
  // },
  // 基本配置
  modelValue: {
    type: Array,
    default: () => [],
  },
  label: {
    type: String,
    default: '选择项',
  },
  // 选项数组，可以是简单数组或对象数组
  options: {
    type: Array,
    default: () => [],
  },
  // 对象数组时的显示属性名
  labelKey: {
    type: String,
    default: 'label',
  },
  // 对象数组时的值属性名
  valueKey: {
    type: String,
    default: 'value',
  },
  // 是否禁用所有选择框
  disabled: {
    type: Boolean,
    default: false,
  },
  // 复选框形状，square-方形，circle-圆形
  shape: {
    type: String,
    default: 'square',
  },
  // 选中状态下的颜色
  activeColor: {
    type: String,
    default: '#2979ff',
  },
  // 未选中状态下的颜色
  inactiveColor: {
    type: String,
    default: '#c8c9cc',
  },
  // 整体大小
  size: {
    type: [String, Number],
    default: 18,
  },
  // 布局方式，row-横向，column-纵向
  placement: {
    type: String,
    default: 'row',
  },
  // 标签大小
  labelSize: {
    type: [String, Number],
    default: 14,
  },
  // 标签颜色
  labelColor: {
    type: String,
    default: '#303133',
  },
  // 是否禁止点击文本操作
  labelDisabled: {
    type: Boolean,
    default: false,
  },
  // 图标颜色
  iconColor: {
    type: String,
    default: '#ffffff',
  },
  // 图标大小
  iconSize: {
    type: [String, Number],
    default: 12,
  },
  // 图标对齐方式，left-左边，right-右边
  iconPlacement: {
    type: String,
    default: 'left',
  },
  // 是否显示下划线
  borderBottom: {
    type: Boolean,
    default: false,
  },
  // 单个复选框自定义样式
  checkboxStyle: {
    type: [Object, String],
    default: () => ({ marginRight: '16rpx', marginBottom: '8rpx' }),
  },
  // 以下是表单相关的属性
  prop: {
    type: String,
    default: '',
  },
  labelPosition: {
    type: String,
    default: 'top',
  },
  isRequired: {
    type: Boolean,
    default: false,
  },
  labelWidth: {
    type: [String, Number],
    default: 'auto',
  },
})

// 事件定义
const emit = defineEmits(['update:modelValue', 'change', 'validate'])

// 本地选中值
const checkboxValue = ref(props.modelValue || [])

// 判断选项是否为对象类型数组
const isObjectOptions = computed(() => {
  if (props.options.length === 0) return false
  return typeof props.options[0] === 'object' && props.options[0] !== null
})

// 获取项目的禁用状态
const getItemDisabled = (item: any): boolean => {
  if (typeof item === 'object' && item !== null) {
    return 'disabled' in item ? !!item.disabled : false
  }
  return false
}

// 处理复选框变化事件
const handleChange = (e: any) => {
  emit('update:modelValue', e.detail)
  emit('change', e.detail)
  // 触发表单验证
  emit('validate')
}

// 监听modelValue变化
watch(
  () => props.modelValue,
  (newVal) => {
    // 确保newVal是数组
    if (Array.isArray(newVal)) {
      checkboxValue.value = newVal
    } else {
      // 如果不是数组，转换为空数组
      checkboxValue.value = []
      console.warn('checkbox的modelValue应该是一个数组')
    }
  },
  { immediate: true, deep: true },
)

// 监听本地选中值变化
watch(
  () => checkboxValue.value,
  (newVal) => {
    if (newVal !== props.modelValue) {
      emit('update:modelValue', newVal)
    }
  },
  { deep: true },
)

// 清除选择，可供父组件调用
const clearSelect = () => {
  checkboxValue.value = []
}

// 暴露组件方法，供父组件调用
defineExpose({
  clearSelect,
})
</script>

<style lang="scss" scoped>
.checkbox-component {
  padding: 8rpx 0;
}
</style>
