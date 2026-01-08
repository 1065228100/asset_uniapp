<template>
  <view class="center-station-filter">
    <view class="filter-row">
      <view class="filter-item">
        <text class="filter-label">中心工位:</text>
        <view class="filter-value" @tap="openCenterPicker">
          <text :class="{ placeholder: !selectedCenter }">
            {{ selectedCenter ? selectedCenter.name : '全部中心' }}
          </text>
          <text class="arrow">▼</text>
        </view>
      </view>
      <view class="filter-item">
        <view class="filter-value" @tap="openStationPicker">
          <text :class="{ placeholder: !selectedStation }">
            {{ selectedStation ? selectedStation.name : '全部工位' }}
          </text>
          <text class="arrow">▼</text>
        </view>
      </view>
    </view>

    <!-- 中心选择弹窗 -->
    <uv-popup
      ref="centerPopupRef"
      mode="bottom"
      :overlay="true"
      round="16rpx"
      :close-on-click-overlay="true"
      @close="closeCenterPopup"
    >
      <view class="popup-container">
        <view class="popup-header">
          <text class="popup-title">选择中心</text>
          <uv-icon name="close" size="20" color="#94a3b8" @click="closeCenterPopup" />
        </view>
        <scroll-view class="popup-content" scroll-y>
          <view class="popup-item" :class="{ active: !selectedCenter }" @tap="selectCenter(null)">
            <text>全部中心</text>
            <uv-icon v-if="!selectedCenter" name="checkmark" size="18" color="#0366ff" />
          </view>
          <view
            v-for="center in centerList"
            :key="center.id"
            class="popup-item"
            :class="{ active: selectedCenter?.id === center.id }"
            @tap="selectCenter(center)"
          >
            <text>{{ center.name }}</text>
            <uv-icon
              v-if="selectedCenter?.id === center.id"
              name="checkmark"
              size="18"
              color="#0366ff"
            />
          </view>
        </scroll-view>
      </view>
    </uv-popup>

    <!-- 工位选择弹窗 -->
    <uv-popup
      ref="stationPopupRef"
      mode="bottom"
      :overlay="true"
      round="16rpx"
      :close-on-click-overlay="true"
      @close="closeStationPopup"
    >
      <view class="popup-container">
        <view class="popup-header">
          <text class="popup-title">选择工位</text>
          <uv-icon name="close" size="20" color="#94a3b8" @click="closeStationPopup" />
        </view>
        <scroll-view class="popup-content" scroll-y>
          <view class="popup-item" :class="{ active: !selectedStation }" @tap="selectStation(null)">
            <text>全部工位</text>
            <uv-icon v-if="!selectedStation" name="checkmark" size="18" color="#0366ff" />
          </view>
          <view
            v-for="station in stationList"
            :key="station.id"
            class="popup-item"
            :class="{ active: selectedStation?.id === station.id }"
            @tap="selectStation(station)"
          >
            <text>{{ station.name }}</text>
            <uv-icon
              v-if="selectedStation?.id === station.id"
              name="checkmark"
              size="18"
              color="#0366ff"
            />
          </view>
        </scroll-view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { httpPost } from '@/utils/http'

defineOptions({
  name: 'CenterStationFilter',
})

interface FilterItem {
  id: string
  name: string
}

interface FilterValue {
  centerId: string
  stationId: string
}

const props = defineProps<{
  modelValue: FilterValue
}>()

const emit = defineEmits(['update:modelValue', 'change'])

const centerPopupRef = ref<any>(null)
const stationPopupRef = ref<any>(null)
const selectedCenter = ref<FilterItem | null>(null)
const selectedStation = ref<FilterItem | null>(null)
const centerList = ref<FilterItem[]>([])
const stationList = ref<FilterItem[]>([])

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      selectedCenter.value = centerList.value.find((c) => c.id === newVal.centerId) || null
      selectedStation.value = stationList.value.find((s) => s.id === newVal.stationId) || null
    }
  },
  { immediate: true, deep: true },
)

watch(
  () => centerList.value,
  (newList) => {
    if (props.modelValue?.centerId) {
      selectedCenter.value = newList.find((c) => c.id === props.modelValue.centerId) || null
    }
  },
  { deep: true },
)

watch(
  () => stationList.value,
  (newList) => {
    if (props.modelValue?.stationId) {
      selectedStation.value = newList.find((s) => s.id === props.modelValue.stationId) || null
    }
  },
  { deep: true },
)

const openCenterPicker = () => {
  centerPopupRef.value?.open()
}

const closeCenterPopup = () => {
  centerPopupRef.value?.close()
}

const openStationPicker = () => {
  stationPopupRef.value?.open()
}

const closeStationPopup = () => {
  stationPopupRef.value?.close()
}

const selectCenter = (center: FilterItem | null) => {
  selectedCenter.value = center
  selectedStation.value = null // 切换中心时清空工位选择
  const value: FilterValue = {
    centerId: center?.id || '',
    stationId: '',
  }
  emit('update:modelValue', value)
  emit('change', value)
  // 如果选择了中心，获取该中心的工位列表
  if (center?.id) {
    getStationList(center.id)
  } else {
    stationList.value = []
  }
  closeCenterPopup()
}

const selectStation = (station: FilterItem | null) => {
  selectedStation.value = station
  const value: FilterValue = {
    centerId: props.modelValue?.centerId || '',
    stationId: station?.id || '',
  }
  emit('update:modelValue', value)
  emit('change', value)
  closeStationPopup()
}

// 获取值守中心列表
const getCenterList = async () => {
  try {
    const res: any = await httpPost('/drsp_elf/duty/center/list', { includeChildAll: true })
    if (res?.code === 0) {
      centerList.value = ((res.data as any[]) || []).map((item: any) => ({
        id: item.centerId,
        name: item.name || item.centerName,
      }))
    }
  } catch (error) {
    console.error('获取值守中心列表失败', error)
    centerList.value = []
  }
}

// 获取工位列表
const getStationList = async (centerId?: string) => {
  try {
    if (!centerId && !props.modelValue?.centerId) {
      stationList.value = []
      return
    }
    const res: any = await httpPost('/drsp_elf/duty/station/list', {
      centerId: centerId || props.modelValue?.centerId,
      status: 1,
    })
    if (res?.code === 0) {
      stationList.value = ((res.data as any[]) || []).map((item: any) => ({
        id: item.stationId,
        name: item.name || item.stationName,
      }))
    }
  } catch (error) {
    console.error('获取工位列表失败', error)
    stationList.value = []
  }
}

// 组件挂载时获取中心列表
onMounted(async () => {
  await getCenterList()
  // 如果初始值中有 centerId，获取对应的工位列表
  if (props.modelValue?.centerId) {
    await getStationList(props.modelValue.centerId)
  }
})

// 监听中心选择变化，获取工位列表
watch(
  () => props.modelValue?.centerId,
  (newVal, oldVal) => {
    // 避免初始化时重复调用
    if (newVal && newVal !== oldVal) {
      getStationList(newVal)
    } else if (!newVal) {
      stationList.value = []
    }
  },
)
</script>

<style lang="scss" scoped>
.center-station-filter {
  background-color: #fff;
  padding: 24rpx 32rpx;

  .filter-row {
    display: flex;
    align-items: center;
    gap: 24rpx;
  }

  .filter-item {
    display: flex;
    align-items: center;
    gap: 12rpx;

    .filter-label {
      font-size: 28rpx;
      color: #64748b;
      white-space: nowrap;
    }

    .filter-value {
      display: flex;
      align-items: center;
      gap: 8rpx;
      padding: 8rpx 16rpx;
      background-color: #f8fafc;
      border-radius: 8rpx;
      font-size: 26rpx;
      color: #1e293b;

      .placeholder {
        color: #94a3b8;
      }

      .arrow {
        font-size: 20rpx;
        color: #94a3b8;
      }
    }
  }
}

.popup-container {
  max-height: 60vh;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 16rpx 16rpx 0 0;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 32rpx;
    border-bottom: 1rpx solid #f1f5f9;

    .popup-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #1e293b;
    }
  }

  .popup-content {
    flex: 1;
    max-height: calc(60vh - 120rpx);
  }

  .popup-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 32rpx;
    border-bottom: 1rpx solid #f8fafc;
    font-size: 28rpx;
    color: #1e293b;

    &.active {
      background-color: #f0f9ff;
      color: #0366ff;
    }

    &:active {
      background-color: #f8fafc;
    }
  }
}
</style>
