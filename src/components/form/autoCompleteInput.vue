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
    <view class="auto-complete-container">
      <uv-input
        ref="inputRef"
        v-model="inputValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :clearable="clearable"
        :maxlength="maxlength"
        fontSize="28rpx"
        :border="border"
        @input="handleInput"
        @focus="handleFocus"
        @clear="handleClear"
      >
      </uv-input>

      <!-- 透明遮罩层，点击关闭下拉框 -->
      <view
        v-if="showDropdown"
        class="dropdown-overlay"
        @click="closeDropdown"
      ></view>

      <!-- 下拉选项列表 -->
      <view
        v-if="showDropdown && options.length > 0"
        class="dropdown-list"
      >
        <scroll-view
          scroll-y
          :style="{ maxHeight: dropdownMaxHeight }"
          class="dropdown-scroll"
        >
          <view
            v-for="(item, index) in options"
            :key="index"
            class="dropdown-item"
            :class="{ 'dropdown-item-active': index === activeIndex }"
            @click="selectOption(item)"
          >
            <text class="dropdown-item-text">{{ item[keyName] }}</text>
          </view>
        </scroll-view>
      </view>

      <!-- 加载中提示 -->
      <view v-if="showDropdown && loading" class="dropdown-loading">
        <uv-loading-icon size="24" mode="circle"></uv-loading-icon>
        <text class="loading-text">加载中...</text>
      </view>

      <!-- 无数据提示 -->
      <view v-if="showDropdown && !loading && options.length === 0 && inputValue" class="dropdown-empty">
        <text class="empty-text">暂无匹配数据</text>
      </view>
    </view>
  </uv-form-item>
</template>

<script setup lang="ts">
import { ref, watch, PropType } from 'vue'

// 定义组件属性
const props = defineProps({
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
    default: '请输入',
  },
  prop: {
    type: String,
    default: '',
  },
  isRequired: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  maxlength: {
    type: Number,
    default: 100,
  },
  labelPosition: {
    type: String,
    default: 'top',
  },
  labelWidth: {
    type: [String, Number],
    default: 'auto',
  },
  yPadding: {
    type: String,
    default: '8rpx',
  },
  borderBottom: {
    type: Boolean,
    default: false,
  },
  border: {
    type: String,
    default: 'surround',
  },
  // 下拉选项列表
  options: {
    type: Array as PropType<any[]>,
    default: () => [],
  },
  // 显示字段名
  keyName: {
    type: String,
    default: 'label',
  },
  // 值字段名
  valKey: {
    type: String,
    default: 'value',
  },
  // 是否正在加载
  loading: {
    type: Boolean,
    default: false,
  },
  // 下拉框最大高度
  dropdownMaxHeight: {
    type: String,
    default: '240rpx',
  },
  // 输入防抖延迟（毫秒）
  debounceDelay: {
    type: Number,
    default: 300,
  },
})

// 定义事件
const emit = defineEmits(['update:modelValue', 'search', 'select', 'blur', 'focus', 'clear'])

// 本地输入值
const inputValue = ref(props.modelValue)

// 下拉框显示状态
const showDropdown = ref(false)

// 当前激活项索引
const activeIndex = ref(-1)

// 防抖定时器
let debounceTimer: ReturnType<typeof setTimeout> | null = null

// 输入框引用
const inputRef = ref(null)

// 监听外部值变化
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

// 处理输入事件
const handleInput = (event: any) => {
  const value = event.detail?.value || event.target?.value || event
  inputValue.value = value

  // 清除之前的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // 设置新的定时器进行防抖搜索
  debounceTimer = setTimeout(() => {
    if (value) {
      showDropdown.value = true
      emit('search', value)
    } else {
      showDropdown.value = false
    }
  }, props.debounceDelay)
}

// 处理聚焦事件
const handleFocus = (event: any) => {
  if (inputValue.value) {
    showDropdown.value = true
  }
  emit('focus', event)
}

// 处理清除事件
const handleClear = () => {
  inputValue.value = ''
  showDropdown.value = false
  emit('clear')
}

// 关闭下拉框（点击遮罩层时调用）
const closeDropdown = () => {
  showDropdown.value = false
}

// 选择选项
const selectOption = (item: any) => {
  inputValue.value = item[props.keyName]
  showDropdown.value = false
  activeIndex.value = -1
  emit('select', {
    value: item[props.valKey],
    label: item[props.keyName],
    selectedObj: item,
  })
}

// 暴露给父组件的方法
defineExpose({
  inputRef,
})
</script>

<style lang="scss" scoped>
.auto-complete-container {
  position: relative;
  width: 100%;
}

.dropdown-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 998;
  background-color: transparent;
}

.dropdown-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 999;
  background-color: #fff;
  border: 1rpx solid #e4e7ed;
  border-radius: 8rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  margin-top: 8rpx;
}

.dropdown-scroll {
  width: 100%;
}

.dropdown-item {
  padding: 16rpx 20rpx;
  font-size: 24rpx;
  color: #333;
  background-color: #fff;
  transition: background-color 0.2s;

  &:active {
    background-color: #f5f7fa;
  }
}

.dropdown-item-active {
  background-color: #ecf5ff;
  color: #1770ff;
}

.dropdown-item-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-loading,
.dropdown-empty {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 999;
  background-color: #fff;
  border: 1rpx solid #e4e7ed;
  border-radius: 8rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  margin-top: 8rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}

.loading-text,
.empty-text {
  font-size: 26rpx;
  color: #909399;
}
</style>

