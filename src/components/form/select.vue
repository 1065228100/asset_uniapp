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
    <view class="select-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <!-- 不再需要这个label，因为已经由uv-form-item提供了 -->
        <!-- <view class="filter-label text-[28rpx] text-[#64748b]">{{ label || '选择项' }}</view> -->
        <view class="selector-picker flex items-center relative">
          <!-- 输入框显示选中值，只读模式，点击后打开选择器 -->
          <uv-input
            v-model="selectText"
            :placeholder="disabled ? (selectText ? placeholder : '--') : placeholder"
            readonly
            :disabled="disabled"
            :prefixIcon="prefixIcon"
            :prefixIconStyle="prefixIconStyle || 'font-size: 22px;color: #4080ff'"
            :border="border"
            class="flex-1 select-input"
            @tap="openPicker"
            fontSize="28rpx"
          >
            <!-- 后缀图标：选中值时显示清除图标，否则显示下拉箭头 -->
            <template v-slot:suffix>
              <view v-if="selectText && clearable && !disabled" @click.stop="clearSelect">
                <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
              </view>
              <view v-else>
                <uv-icon v-if="!disabled" name="arrow-down" color="#94a3b8" size="16"></uv-icon>
              </view>
            </template>
          </uv-input>
        </view>
      </view>

      <!-- 选择器弹窗 -->
      <uv-picker
        ref="picker"
        :columns="columns"
        :keyName="keyName"
        :showToolbar="showToolbar"
        :closeOnClickOverlay="closeOnClickOverlay"
        :defaultIndex="localDefaultIndex"
        :confirmText="confirmText"
        :cancelText="cancelText"
        :confirmColor="confirmColor"
        :cancelColor="cancelColor"
        :visibleItemCount="visibleItemCount"
        :itemHeight="itemHeight"
        :loading="loading"
        :title="title"
        :round="round"
        :immediateChange="immediateChange"
        @cancel="cancelSelect"
        @confirm="confirmSelect"
        @change="changeSelect"
      ></uv-picker>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'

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
    default: '选择项',
  },
  placeholder: {
    type: String,
    default: '请选择',
  },
  modelValue: {
    type: [String, Number, Object],
    default: '',
  },
  // 选择器选项数组
  options: {
    type: Array,
    default: () => [],
  },
  /**
   * 对象数组时的显示属性名
   * 自定义 columns 参数中需要展示的 text 属性键名
   */
  keyName: {
    type: String,
    default: 'label',
  },
  /**
   * 对象数组时的值属性名
   * 用于返回给父组件的值属性键名，如不传则默认使用keyName
   */
  valKey: {
    type: String,
    default: 'value',
  },
  /**
   * 默认选中的索引值
   * 各列的默认索引，如果设置该值不生效，请使用下方的 setIndexs() 方法
   */
  defaultIndex: {
    type: Array,
    default: () => [0],
  },
  // 输出是否使用对象格式
  useObjectValue: {
    type: Boolean,
    default: false,
  },
  // 图标配置
  prefixIcon: {
    type: String,
    default: '',
  },
  prefixIconStyle: {
    type: String,
    default: 'font-size: 22px;color: #4080ff',
  },
  // 是否可清除选择
  clearable: {
    type: Boolean,
    default: true,
  },
  /**
   * 是否显示顶部的操作栏
   * @default true
   */
  showToolbar: {
    type: Boolean,
    default: true,
  },
  /**
   * 顶部中间的标题
   */
  title: {
    type: String,
    default: '',
  },
  /**
   * 确认按钮的文字
   * @default 确认
   */
  confirmText: {
    type: String,
    default: '确认',
  },
  /**
   * 取消按钮的文字
   * @default 取消
   */
  cancelText: {
    type: String,
    default: '取消',
  },
  /**
   * 确认按钮的颜色
   * @default #3c9cff
   */
  confirmColor: {
    type: String,
    default: '#3c9cff',
  },
  /**
   * 取消按钮的颜色
   * @default #909193
   */
  cancelColor: {
    type: String,
    default: '#909193',
  },
  /**
   * 弹窗圆角
   * @default 0
   */
  round: {
    type: [String, Number],
    default: 0,
  },
  /**
   * 是否允许点击遮罩关闭选择器
   * @default true
   */
  closeOnClickOverlay: {
    type: Boolean,
    default: true,
  },
  /**
   * 每列中可见选项的数量
   * @default 5
   */
  visibleItemCount: {
    type: [String, Number],
    default: 5,
  },
  /**
   * 各列中，单个选项的高度
   * @default 44
   */
  itemHeight: {
    type: [String, Number],
    default: 44,
  },
  /**
   * 加载状态
   * @default false
   */
  loading: {
    type: Boolean,
    default: false,
  },
  /**
   * 是否在手指松开时立即触发 change 事件。
   * 若不开启则会在滚动动画结束后触发 change 事件，仅在微信 2.21.1 及以上有效
   * @default true
   */
  immediateChange: {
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

// 选择相关的响应式变量
const picker = ref(null) // 选择器的引用
const selectText = ref('') // 输入框显示的文本
const selectedIndex = ref(props.defaultIndex[0] || 0) // 选中的索引
// 声明一个响应式的defaultIndex，用于绑定到uv-picker
const localDefaultIndex = ref<Array<number>>(
  Array.isArray(props.defaultIndex) && props.defaultIndex.length > 0
    ? [Number(props.defaultIndex[0])]
    : [0],
)

/**
 * 计算属性：格式化选项为 picker 需要的格式
 * 设置每一列的数据，见上方说明
 */
const columns = computed(() => {
  // 创建一个新的选项数组
  const options = Array.isArray(props.options) ? [...props.options] : []

  // uv-picker 的 columns 需要是一个数组，包含一个或多个列
  return [options]
})

// 判断选项是否为对象类型数组
const isObjectOptions = computed(() => {
  if (props.options.length === 0) return false
  return typeof props.options[0] === 'object' && props.options[0] !== null
})

// 打开选择器
const openPicker = () => {
  if (props.disabled) return
  // 检查选项是否为空
  if (props.options.length === 0) {
    // 如果选项为空，可以添加提示或其他处理
    uni.showToast({
      title: '暂无可选项',
      icon: 'none',
    })
    return
  }

  if (picker.value) {
    picker.value.open()
  }
}

// 清除选择内容
const clearSelect = () => {
  if (!selectText.value) return // 如果已经是空的，不执行任何操作

  updateSelect('')
  selectText.value = ''
  selectedIndex.value = -1 // 重置索引
  localDefaultIndex.value = [0] // 重置默认索引
}

// 取消选择时的处理
const cancelSelect = () => {
  // 取消选择时不做任何操作
}

// 选项变更时的处理
const changeSelect = (e) => {
  //   if (e && e.detail && typeof e.detail.value === 'object' && e.detail.value.length > 0) {
  //     selectedIndex.value = e.detail.value[0]
  //   }
  console.log('changeSelect', e)
}

// 确认选择时的处理
const confirmSelect = (e) => {
  console.log('confirmSelect', e)
  if (!e || !e.value || !Array.isArray(e.value) || e.value.length === 0) return

  // 根据选项类型处理选择结果
  if (isObjectOptions.value) {
    // 对象选项情况：e.value 是 [{label: "新设备库", data: "1"}] 格式
    const selectedObj = e.value[0]
    if (!selectedObj) return
    console.log('confirmSelect1-selectedObj', selectedObj)
    try {
      // 添加安全检查
      if (
        typeof selectedObj !== 'object' ||
        selectedObj === null ||
        !(props.keyName in selectedObj)
      ) {
        console.warn('选项不包含指定的keyName属性:', props.keyName)
        selectText.value = String(selectedObj || '')
        updateSelect(props.useObjectValue ? selectedObj : '', selectedObj)
      } else {
        // 设置显示文本为对象的 keyName 属性值
        selectText.value = String(selectedObj[props.keyName])
        console.log('confirmSelect0', selectedObj[props.keyName])
        // 获取返回值键名，如果valKey未设置则使用keyName
        const valueKey = props.valKey || props.keyName

        // 根据 useObjectValue 决定是返回整个对象还是只返回 valueKey 属性值
        const returnValue = props.useObjectValue ? selectedObj : selectedObj[valueKey]

        console.log('confirmSelect1', returnValue)
        updateSelect(returnValue, selectedObj)
      }
    } catch (error) {
      console.error('处理选项时出错:', error)
      selectText.value = ''
      updateSelect('')
    }
  } else {
    // 简单选项情况：e.value 是 ['1'] 格式
    const selectedValue = e.value[0]

    // 如果值为undefined或null，不进行处理
    if (selectedValue === undefined || selectedValue === null) return
    console.log('confirmSelect2', selectedValue)
    // 设置显示文本和返回值
    selectText.value = String(selectedValue)

    updateSelect(selectedValue)
  }
}

// 更新选择值到父组件
const updateSelect = (value: string | number | object | unknown, selectedObj?: object) => {
  console.log('updateSelect', value)
  emit('update:modelValue', value)
  emit('change', { value, selectedObj }, true)
  // 触发表单验证
  emit('validate')
}

// 监听父组件传入的值变化
watch(
  () => props.modelValue,
  (newVal: any) => {
    console.log('watch modelValue', newVal, isObjectOptions.value)
    // 1. 处理 null/undefined 或空字符串的情况
    if (newVal === undefined || newVal === null || newVal === '') {
      selectText.value = ''
      selectedIndex.value = -1
      localDefaultIndex.value = [0] // 重置默认索引
      emit('change', { value: '', selectedObj: null })
      emit('validate')
      return
    }

    // 2. 处理有值的情况
    if (isObjectOptions.value) {
      // 对象类型选项的处理
      let index = -1
      let selectedObj = null
      console.log('watch type check', typeof newVal === 'object' && newVal !== null)

      // 获取返回值键名，如果valKey未设置则使用keyName
      const valueKey = props.valKey || props.keyName

      if (typeof newVal === 'object' && newVal !== null) {
        // 如果选中值是对象，使用对象的 keyName 属性进行匹配和显示
        index = props.options.findIndex(
          (item: any) => item[props.keyName] === newVal[props.keyName],
        )
        selectText.value = newVal[props.keyName] ? String(newVal[props.keyName]) : ''
        selectedObj = newVal
        console.log('watch object match', newVal[props.keyName])
      } else {
        // 如果选中值是简单类型（字符串/数字），尝试根据 valueKey 和 keyName 查找匹配项
        index = props.options.findIndex((item: any) => {
          // 首先尝试使用 valKey 进行匹配 (如果 valKey 与 keyName 不同)
          if (valueKey !== props.keyName && valueKey in item) {
            return String(item[valueKey]) === String(newVal)
          }
          // 如果没有找到，再使用 keyName 进行匹配
          return String(item[props.keyName]) === String(newVal)
        })

        if (index > -1) {
          // 找到匹配项，显示该项的 keyName 属性
          selectText.value = String(props.options[index][props.keyName])
          selectedObj = props.options[index]
        } else {
          // 未找到匹配项，直接显示值
          selectText.value = String(newVal)
        }
      }

      if (index > -1) {
        selectedIndex.value = index
        localDefaultIndex.value = [index] // 设置默认索引为找到的项的索引
      } else {
        // 未找到匹配项时，设置默认索引为0或-1
        localDefaultIndex.value = [0]
      }

      // 触发change事件
      emit('change', {
        value: props.useObjectValue ? selectedObj : selectedObj ? selectedObj[valueKey] : newVal,
        selectedObj,
      })
      emit('validate')
    } else {
      // 简单类型选项的处理
      const index = props.options.findIndex((item: any) => String(item) === String(newVal))
      if (index > -1) {
        // 如果在选项中找到对应值，更新显示文本和索引
        selectText.value = String(newVal)
        selectedIndex.value = index
        localDefaultIndex.value = [index] // 设置默认索引为找到的项的索引
      } else {
        // 如果在选项中未找到，只更新显示文本
        selectText.value = String(newVal)
        // 未找到匹配项时，设置默认索引为0或-1
        localDefaultIndex.value = [0]
      }

      // 触发change事件
      emit('change', { value: newVal, selectedObj: null })
      emit('validate')
    }
  },
  { immediate: true, deep: true },
)

// 监听选项变化，这是解决问题的关键
watch(
  () => props.options,
  () => {
    // 当选项变化时，如果已经有值，重新尝试匹配
    if (props.modelValue) {
      // 简单地重新触发 modelValue 的 watch
      // 这样会重新执行上面的逻辑，尝试根据新的选项找到匹配项
      const currentValue = props.modelValue
      // 简单的技巧：先清空再设置，强制触发watch
      emit('update:modelValue', '')
      // 使用nextTick确保UI更新后再设置回原值
      nextTick(() => {
        emit('update:modelValue', currentValue)
      })
    }
  },
  { deep: true },
)

// 暴露组件方法，供父组件调用
defineExpose({
  clearSelect, // 清除选择
  openPicker, // 打开选择器
  refreshDisplay: () => {
    // 简单地重新触发 modelValue 的 watch
    const currentValue = props.modelValue
    // 先清空再设置，强制触发watch
    emit('update:modelValue', '')
    // 使用nextTick确保UI更新后再设置回原值
    nextTick(() => {
      emit('update:modelValue', currentValue)
    })
  }, // 刷新显示
})
</script>

<style lang="scss" scoped>
.select-input {
  border-radius: 8rpx;
  background-color: #f8fafc;
}
</style>
