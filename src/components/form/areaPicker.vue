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
    <view class="area-picker-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <view class="area-picker flex items-center relative">
          <uv-input
            v-model="areaText"
            :placeholder="disabled ? (areaText ? placeholder : '--') : placeholder"
            readonly
            :disabled="disabled"
            :border="border"
            class="flex-1 area-input"
            @tap="openPicker"
            fontSize="28rpx"
          >
            <template v-slot:suffix>
              <view v-if="areaText && clearable && !disabled" @click.stop="clearArea">
                <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
              </view>
              <view v-else>
                <uv-icon v-if="!disabled" name="arrow-down" color="#94a3b8" size="16"></uv-icon>
              </view>
            </template>
          </uv-input>
        </view>
      </view>

      <!-- 省市区选择器弹窗 -->
      <uv-picker
        ref="picker"
        :columns="areaColumns"
        keyName="areaName"
        :showToolbar="true"
        :closeOnClickOverlay="true"
        :title="pickerTitle"
        :round="10"
        @cancel="cancelSelect"
        @confirm="confirmSelect"
        @change="changeSelect"
      ></uv-picker>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { httpGet } from '@/utils/http'

// 定义接口类型
interface AreaItem {
  areaId: string | number
  areaName: string
  children?: AreaItem[]
}

interface AreaValue {
  province: number
  city: number
  area: number
  branchAddress?: string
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
    default: '所在地区',
  },
  placeholder: {
    type: String,
    default: '请选择省市区',
  },
  modelValue: {
    type: [Object, Array],
    default: () => ({ province: 0, city: 0, area: 0 }),
  },
  // 标题
  pickerTitle: {
    type: String,
    default: '请选择地区',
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
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false,
  },
})

// 事件定义
const emit = defineEmits(['update:modelValue', 'change', 'validate'])

// 区域选择相关
const picker = ref(null)
const areaText = ref('')
const provinces = ref<AreaItem[]>([]) // 省
const cities = ref<AreaItem[]>([]) // 市
const areas = ref<AreaItem[]>([]) // 区
const pickerValue = ref<number[]>([0, 0, 0]) // 当前选中的索引值

// 计算属性：选择器列
const areaColumns = computed(() => [provinces.value, cities.value, areas.value])

// 计算属性：标准化输入值
const normalizedValue = computed<AreaValue>(() => {
  const value = props.modelValue

  // 如果是数组格式 [province, city, area]
  if (Array.isArray(value) && value.length === 3) {
    return {
      province: Number(value[0]) || 0,
      city: Number(value[1]) || 0,
      area: Number(value[2]) || 0,
    }
  }

  // 如果是对象格式 {province, city, area}
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const objValue = value as Record<string, any>
    return {
      province: Number(objValue.province) || 0,
      city: Number(objValue.city) || 0,
      area: Number(objValue.area) || 0,
    }
  }

  // 默认返回空对象
  return { province: 0, city: 0, area: 0 }
})

// 检测是否使用的是数组格式
const isArrayFormat = computed(() => Array.isArray(props.modelValue))

// 打开选择器
const openPicker = () => {
  if (props.disabled) return
  if (provinces.value.length === 0) {
    uni.showToast({
      title: '正在加载地区数据',
      icon: 'none',
    })
    return
  }

  if (picker.value) {
    picker.value.open()
  }
}

// 清除选择
const clearArea = () => {
  if (!areaText.value) return // 如果已经是空的，不执行任何操作

  updateAreaValue(0, 0, 0)
  areaText.value = ''
  pickerValue.value = [0, 0, 0]
}

// 取消选择
const cancelSelect = () => {
  // 取消选择时不做任何操作
}

// 选项变更时的处理
const changeSelect = (e) => {
  const { columnIndex, index } = e

  if (columnIndex === 0) {
    // 选择省份
    cities.value = provinces.value[index].children || []
    areas.value = cities.value[0]?.children || []
    pickerValue.value = [index, 0, 0]
  } else if (columnIndex === 1) {
    // 选择城市
    areas.value = cities.value[index].children || []
    pickerValue.value = [pickerValue.value[0], index, 0]
  } else if (columnIndex === 2) {
    // 选择区域
    pickerValue.value = [pickerValue.value[0], pickerValue.value[1], index]
  }
}

// 确认选择
const confirmSelect = () => {
  const provinceIndex = pickerValue.value[0]
  const cityIndex = pickerValue.value[1]
  const areaIndex = pickerValue.value[2]

  if (!provinces.value[provinceIndex] || !cities.value[cityIndex] || !areas.value[areaIndex]) {
    return
  }

  const province = provinces.value[provinceIndex]
  const city = cities.value[cityIndex]
  const area = areas.value[areaIndex]

  // 设置显示文本
  areaText.value = `${province.areaName} ${city.areaName} ${area.areaName}`

  // 更新父组件值
  updateAreaValue(
    Number(province.areaId),
    Number(city.areaId),
    Number(area.areaId),
    `${province.areaName}${city.areaName}${area.areaName}`,
  )
}

// 更新区域值到父组件
const updateAreaValue = (
  provinceId: number,
  cityId: number,
  areaId: number,
  branchAddress?: string,
) => {
  const allInfo = { province: provinceId, city: cityId, area: areaId, branchAddress }
  // 根据原始输入格式决定输出格式
  const value = isArrayFormat.value ? [provinceId, cityId, areaId] : allInfo

  emit('update:modelValue', value)
  emit('change', value, allInfo)
  emit('validate')
}

// 初始化地区数据
const initAreaData = async () => {
  try {
    const res = await httpGet('/drsp_operation/area/tree')
    if (res?.code !== 0) {
      uni.showToast({
        title: '获取地区数据失败',
        icon: 'none',
      })
      return
    }

    const list = (res?.data as any).result || []
    const provinceList = list.sort((left, right) => Number(left.areaId) - Number(right.areaId))
    provinces.value = provinceList || []

    // 初始化城市和区域数据
    if (provinces.value.length > 0) {
      cities.value = provinces.value[0].children || []
      if (cities.value.length > 0) {
        areas.value = cities.value[0].children || []
      }
    }

    // 如果有默认值，设置选中项
    setDefaultValue()
  } catch (e) {
    uni.showToast({
      title: '网络异常',
      icon: 'none',
    })
  }
}

// 设置默认值
const setDefaultValue = () => {
  if (!provinces.value.length) return

  const { province, city, area } = normalizedValue.value

  if (!province && !city && !area) {
    // 没有默认值，使用第一项
    pickerValue.value = [0, 0, 0]
    return
  }

  // 查找省份索引
  const provinceIndex = provinces.value.findIndex((item) => Number(item.areaId) === province)
  if (provinceIndex === -1) return

  // 设置城市数据
  cities.value = provinces.value[provinceIndex].children || []

  // 查找城市索引
  const cityIndex = cities.value.findIndex((item) => Number(item.areaId) === city)
  if (cityIndex === -1) return

  // 设置区域数据
  areas.value = cities.value[cityIndex].children || []

  // 查找区域索引
  const areaIndex = areas.value.findIndex((item) => Number(item.areaId) === area)
  if (areaIndex === -1) return

  // 设置选中索引
  pickerValue.value = [provinceIndex, cityIndex, areaIndex]

  // 设置显示文本
  const provinceName = provinces.value[provinceIndex].areaName
  const cityName = cities.value[cityIndex].areaName
  const areaName = areas.value[areaIndex].areaName

  areaText.value = `${provinceName} ${cityName} ${areaName}`
}

// 监听父组件传入的值变化
watch(
  () => props.modelValue,
  () => {
    if (provinces.value.length > 0) {
      setDefaultValue()
    }
  },
  { deep: true },
)

// 组件挂载时初始化
onMounted(() => {
  initAreaData()
})

// 暴露组件方法
defineExpose({
  clearArea,
  openPicker,
})
</script>

<style lang="scss" scoped>
.area-input {
  background-color: #f8fafc;
  border-radius: 8rpx;
}
</style>
