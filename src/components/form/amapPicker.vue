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
    <view class="amap-picker-component">
      <view class="filter-item flex gap-[14rpx] flex-col">
        <view class="amap-picker flex items-start relative">
          <view class="prefix-icon" @click="openMapPicker">
            <uv-icon name="map-fill" color="#4080ff" size="22"></uv-icon>
          </view>
          <uv-textarea
            v-model="addressText"
            :placeholder="disabled ? (addressText ? placeholder : '--') : placeholder"
            readonly
            :disabled="disabled"
            :border="border"
            class="flex-1 amap-input"
            :textStyle="{ fontSize: '28rpx' }"
            :height="60"
            :autoHeight="true"
            :maxlength="-1"
          />
          <view
            v-if="addressText && clearable && !disabled"
            class="suffix-icon"
            @click.stop="clearAddress"
          >
            <uv-icon name="close-circle-fill" color="#C6C7CB" size="20"></uv-icon>
          </view>
        </view>
      </view>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue'
import { httpGet } from '@/utils/http'

// 定义接口类型
interface Location {
  longitude: number
  latitude: number
}

interface AddressInfo {
  name?: string
  address: string
  location?: Location
  district?: string
  city?: string
  province?: string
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
    default: '地址选择',
  },
  placeholder: {
    type: String,
    default: '请选择地址',
  },
  modelValue: {
    type: [String, Object],
    default: '',
  },
  // 是否可清除选择
  clearable: {
    type: Boolean,
    default: true,
  },
  // 默认地图中心点
  defaultCenter: {
    type: Object as () => Location,
    default: () => ({ longitude: 116.397428, latitude: 39.90923 }), // 北京天安门
  },
  // 站点/网点信息，包含pointInfo经纬度
  stationInfo: {
    type: Object,
    default: () => ({}),
  },
  // 区域限制相关属性（保留以兼容旧代码，微信原生地图选择不支持区域限制）
  areaCode: {
    type: [String, Number],
    default: '',
  },
  areaList: {
    type: [Array, String],
    default: '',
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

// 响应式变量
const addressText = ref('')
const selectedAddress = ref<AddressInfo | null>(null)
const amapKey = ref('') // 高德地图key

// 获取高德地图key
const getAmapKey = async () => {
  // #ifdef MP-WEIXIN
  try {
    const res = await httpGet<{
      androidKey: string
      jsKey: string
      jsSecret: string
      key: string
      wxKey: string
    }>('/drsp_operation/config/map/info')
    if (res.code === 0 && res.data) {
      amapKey.value = res.data.wxKey || res.data.key
    }
  } catch (error) {
    console.error('获取地图key失败:', error)
  }
  // #endif
}

// 地理编码：将地址转换为经纬度
const geocodeAddress = (address: string): Promise<Location | null> => {
  return new Promise((resolve) => {
    if (!amapKey.value || !address) {
      resolve(null)
      return
    }

    // 使用高德地图Web服务API进行地理编码
    uni.request({
      url: 'https://restapi.amap.com/v3/geocode/geo',
      method: 'GET',
      data: {
        key: amapKey.value,
        address: address,
        output: 'JSON',
      },
      success: (res: any) => {
        if (
          res.data &&
          res.data.status === '1' &&
          res.data.geocodes &&
          res.data.geocodes.length > 0
        ) {
          const location = res.data.geocodes[0].location
          if (location) {
            const [lng, lat] = location.split(',')
            resolve({
              longitude: parseFloat(lng),
              latitude: parseFloat(lat),
            })
            return
          }
        }
        resolve(null)
      },
      fail: () => {
        resolve(null)
      },
    })
  })
}

// 打开地图选择器 - 使用微信小程序原生地图选择
const openMapPicker = async () => {
  if (props.disabled) return

  // 获取默认中心点
  let latitude = props.defaultCenter.latitude
  let longitude = props.defaultCenter.longitude

  // 如果有站点信息，使用站点位置
  if (props.stationInfo?.pointInfo?.location) {
    const location = props.stationInfo.pointInfo.location
    latitude = location.lat || location.latitude
    longitude = location.lng || location.longitude
  }

  // 如果已有选中的地址
  if (selectedAddress.value) {
    if (selectedAddress.value.location) {
      // 有经纬度，直接使用
      latitude = selectedAddress.value.location.latitude
      longitude = selectedAddress.value.location.longitude
    } else if (addressText.value) {
      // 没有经纬度但有地址文本，使用高德地理编码获取经纬度
      uni.showLoading({ title: '定位中...' })
      const location = await geocodeAddress(addressText.value)
      uni.hideLoading()
      if (location) {
        latitude = location.latitude
        longitude = location.longitude
        // 更新selectedAddress的location
        selectedAddress.value.location = location
      }
    }
  }

  // #ifdef MP-WEIXIN
  uni.chooseLocation({
    latitude,
    longitude,
    success: (res) => {
      console.log('选择位置成功:', res)
      if (res.name || res.address) {
        const addressInfo: AddressInfo = {
          name: res.name,
          address: res.address,
          location: {
            longitude: res.longitude,
            latitude: res.latitude,
          },
        }
        selectedAddress.value = addressInfo
        addressText.value = res.name || res.address

        // 更新到父组件
        const addressValue =
          typeof props.modelValue === 'object' ? addressInfo : res.name || res.address
        updateAddress(addressValue)
      }
    },
    fail: (err) => {
      console.error('选择位置失败:', err)
      // 用户取消选择不提示错误
      if (err.errMsg && !err.errMsg.includes('cancel')) {
        uni.showToast({
          title: '选择位置失败',
          icon: 'none',
        })
      }
    },
  })
  // #endif

  // #ifndef MP-WEIXIN
  uni.showToast({
    title: '当前平台不支持地图选择',
    icon: 'none',
  })
  // #endif
}

// 清除地址选择
const clearAddress = () => {
  if (!addressText.value) return
  addressText.value = ''
  selectedAddress.value = null
  updateAddress('')
}

// 更新地址值到父组件
const updateAddress = (value: string | AddressInfo) => {
  emit('update:modelValue', value)
  emit('change', value)
  emit('validate')
}

// 监听父组件传入的值变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (!newVal) {
      addressText.value = ''
      selectedAddress.value = null
      return
    }

    if (typeof newVal === 'string') {
      addressText.value = newVal
      // 字符串类型时，创建一个没有location的AddressInfo
      selectedAddress.value = {
        address: newVal,
      }
    } else if (typeof newVal === 'object' && newVal !== null) {
      const addressObj = newVal as AddressInfo
      addressText.value = addressObj.name || addressObj.address || ''
      selectedAddress.value = addressObj
    }
  },
  { immediate: true, deep: true },
)

// 组件挂载时获取地图key
onMounted(() => {
  getAmapKey()
})

// 暴露组件方法
defineExpose({
  clearAddress,
  openMapPicker,
})
</script>

<style lang="scss" scoped>
.amap-picker {
  .prefix-icon {
    margin-top: 16rpx;
    margin-left: 10rpx;
  }

  .suffix-icon {
    margin-top: 16rpx;
    margin-right: 10rpx;
  }
}

.amap-input {
  background-color: #f8fafc;
  border-radius: 8rpx;
}
</style>
