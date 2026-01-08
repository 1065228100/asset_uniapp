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
    <view class="org-picker-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <!-- 移除原有label，使用uv-form-item提供的label -->
        <view class="selector-picker flex items-center relative">
          <!-- 输入框显示选中值，只读模式，点击后打开选择器 -->
          <uv-input
            ref="field"
            v-model="showLabel"
            readonly
            :disabled="disabled"
            :placeholder="disabled ? (showLabel ? placeholder : '--') : placeholder"
            :border="border"
            class="flex-1 org-picker-input"
            @tap="openPicker"
            fontSize="28rpx"
          >
            <!-- 后缀图标 -->
            <template v-slot:suffix>
              <view v-if="showLabel && disabled === false" @click.stop="clearSelect">
                <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
              </view>
              <view v-else>
                <uv-icon v-if="!disabled" name="arrow-down" color="#94a3b8" size="16"></uv-icon>
              </view>
            </template>
          </uv-input>
        </view>
      </view>

      <!-- 组织选择器弹窗 -->
      <OrgPopup
        ref="OrgPopupRef"
        :show="show"
        :defaultTitle="defaultTitle"
        :defaultExpand="defaultExpand"
        :placeholder="placeholder"
        :dataList="dataList"
        :org-id="id"
        @onConfirm="onConfirm"
        @alertClose="handleAlertClose"
        :disabledFiled="disabledFiled"
      />
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
// import { getProviderChildTree } from '@/apis/apply/maintenanceServices.js'
import { httpGet } from '@/utils/http'
import OrgPopup from './components/orgPopup.vue'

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
    type: [String, Number],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  defaultExpand: {
    type: Boolean,
    default: true,
  },
  defaultTitle: {
    type: String,
    default: '机构选择',
  },
  name: {
    type: String,
    default: '',
  },
  disabledFiled: {
    type: String,
    default: 'disabled',
  },
  noArrayTip: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  labelPosition: {
    type: String,
    default: 'top',
  },
  inputAlign: {
    type: String,
    default: 'right',
  },
  rules: {
    type: Array,
    default: () => [],
  },
  id: {
    type: String,
    default: '',
  },
  data: {
    type: Array,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  // 新增表单相关属性
  prop: {
    type: String,
    default: '',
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

const emit = defineEmits(['update:modelValue', 'change', 'validate'])

// 响应式数据
const curValue = ref('')
const showLabel = ref('')
const showPicker = ref(false)
const show = ref(false)
const dataList = ref<any[]>([])
const field = ref(null)
const OrgPopupRef = ref<any>(null)

// 计算属性
const hasRules = computed(() => {
  return props.rules && props.rules.length > 0
})
const getProviderChildTreeData = async () => {
  console.log('getProviderChildTreeData')
  try {
    // 获取机构树数据
    const res = await httpGet('/drsp_elf/provider/child_tree')
    console.log('res', res)
    if (res.code === 0) {
      console.log('res.data', res.data)
      const resObj = res.data || {}
      dataList.value = resObj.result || []
      if (dataList.value.length === 1) {
        // 可以在这里添加单个选项的逻辑判断
      }
      showLabel.value = getShowLabel(dataList.value, props.id)
      console.log('getProviderChildTreeData111', dataList.value)
    } else {
      console.log('res.message', res.message)
      // 如果接口返回错误，使用默认空数组
      dataList.value = []
      console.error('获取机构树数据失败', res.message || '接口返回错误')
    }
  } catch (error) {
    console.log('error', error)
    console.error('获取机构树数据失败', error)
    // 使用默认空数组
    dataList.value = []
  }
}

// 方法
const onConfirm = (obj: any, isFromUser = false) => {
  curValue.value = obj.key
  showLabel.value = obj.name
  showPicker.value = false
  emit('update:modelValue', obj.key)
  emit('change', obj, isFromUser)
  // 添加触发表单验证
  // emit('validate')
}

// 模拟OrgPopup组件中的onOrgItemClick方法
const simulateOrgItemClick = (obj: any) => {
  if (OrgPopupRef.value && OrgPopupRef.value.onOrgItemClick) {
    OrgPopupRef.value.onOrgItemClick(obj)
  }
}

// 模拟OrgPopup组件中的onConfirmClick方法
const simulateOnConfirmClick = () => {
  if (OrgPopupRef.value && OrgPopupRef.value.onConfirmClick) {
    OrgPopupRef.value.onConfirmClick()
  }
}

const openPicker = () => {
  if (props.disabled) {
    return
  }
  show.value = true
}

const getShowLabel = (list: any[], id?: string): string | null => {
  console.log('getShowLabel', list, id)
  // 循环dataList（树结构）找到id相同的item
  const findItemById = (items: any[], itemId: string): string | null => {
    for (const item of items) {
      if (item.id === itemId) {
        return item.name
      }
      if (item.children && item.children.length > 0) {
        const res = findItemById(item.children, itemId)
        if (res) {
          return res
        }
      }
    }
    return null // 如果没有找到对应的项，返回null
  }

  if (!list || list.length === 0 || !id) {
    return null // 处理空列表的情况
  }

  const result = findItemById(list, id)
  return result || null // 返回找到的项或null
}

const setShowLabel = (val?: string) => {
  showLabel.value = getShowLabel(dataList.value, props.id) || ''
}

// 清除选择
const clearSelect = () => {
  curValue.value = ''
  showLabel.value = ''
  emit('update:modelValue', '')
  emit('change', { value: '', index: -1 }, true)
  // 添加触发表单验证
  // emit('validate')
}

// 处理弹窗关闭事件
const handleAlertClose = (value: boolean) => {
  show.value = value
}
// 监听器
watch(
  () => props.id,
  (newVal) => {
    console.log('newVal-props.id', newVal, props.data)
    // 机构树回显
    if (OrgPopupRef.value) {
      OrgPopupRef.value.selectOrgId = newVal
      OrgPopupRef.value.setTraversalData(OrgPopupRef.value.treeList, newVal)
    }
    if (!Array.isArray(props.data)) {
      setShowLabel(props.id)
    }
  },
)

watch(
  () => props.data,
  (value) => {
    console.log('props.data1111', value, Array.isArray(value))
    if (Array.isArray(value)) {
      // 不需要默认回显
      dataList.value = value || []
      showLabel.value = ''
      console.log('dataList1111', dataList.value)
      return
    }
    getProviderChildTreeData()
  },
  { immediate: true },
)
// 暴露组件方法，供父组件调用
defineExpose({
  clearSelect, // 清除选择
  openPicker, // 打开选择器
  setShowLabel, // 设置显示标签
  simulateOrgItemClick, // 模拟OrgPopup组件内的点击方法
  simulateOnConfirmClick, // 模拟OrgPopup组件内的确认方法
  dataList, // 暴露数据列表，供父组件访问
})
</script>

<style lang="scss" scoped>
.org-picker-component {
  width: 100%;
}

.org-picker-input {
  background-color: #f8fafc;
  border-radius: 8rpx;
}

// .filter-item {
//   padding: 14rpx;
// }

.selector-picker {
  position: relative;
}

.org-picker-input {
  padding-right: 30rpx;
}

.required {
  margin-right: 10rpx;
  color: #ff0000;
}

.labelPosition-top {
  display: block;
}

.hasRules {
  :deep(.uv-input__label) span::before {
    margin-right: 4rpx;
    color: red;
    content: '*';
  }
}

:deep(.uv-input__label) {
  color: #333333;
}

.label {
  margin-right: 10rpx;
  color: var(--color, #333);
}

.noLabel {
  color: #c8c9cc;
}

.arrow {
  color: #c8c9cc;
}

.uv-input--error .content .label {
  color: #ee0a24;
}

.uv-input--error .content .arrow {
  color: #ee0a24;
}

.fc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fec {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
</style>
