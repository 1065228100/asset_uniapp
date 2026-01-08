<route lang="json5">
{
  style: {
    navigationBarTitleText: '值守看板',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="dashboard">
    <!-- 中心选择区域 -->
    <view class="center-select-section">
      <view class="center-label">中心选择</view>
      <view class="center-picker" @tap="openCenterPicker">
        <text :class="{ placeholder: !selectedCenter }">
          {{ selectedCenter ? selectedCenter.name : '请选择中心' }}
        </text>
        <text class="arrow">▼</text>
      </view>
    </view>

    <!-- 时间周期选择区域 -->
    <view class="date-range-section">
      <view class="date-range-label">时间周期</view>
      <view class="date-range-picker" @tap="openDateRangePicker">
        <text :class="{ placeholder: !dateRangeText }">
          {{ dateRangeText || '请选择时间周期' }}
        </text>
        <text class="arrow">▼</text>
      </view>
    </view>

    <!-- 按日统计图表区域 -->
    <view class="statistics-section">
      <view class="section-title">按日统计图表</view>
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="statisticsList.length === 0" class="empty">暂无数据</view>
      <view v-else class="statistics-list">
        <view v-for="(item, index) in statisticsList" :key="index" class="statistics-item">
          <view class="date-row">
            <text class="date-text">{{ formatDisplayDate(item.date) }}</text>
            <text class="rate-text">{{ item.completeRateStr || '0.0%' }}</text>
          </view>
          <view class="progress-row">
            <uv-line-progress
              :percentage="getPercentage(item.completeRateStr)"
              :activeColor="'#3b82f6'"
              :inactiveColor="'#f1f5f9'"
              :height="24"
              :showPercent="false"
            />
          </view>
          <view class="detail-row">
            <text class="detail-item">已完成: {{ item.finishedCount || 0 }}</text>
            <text class="detail-item">待完成: {{ item.ongoingCount || 0 }}</text>
            <text class="detail-item">总计: {{ item.totalCount || 0 }}</text>
          </view>
        </view>
      </view>
    </view>
    <!-- 工位完成表格 -->
    <view class="station-table-section">
      <view class="section-title">按工位统计表格</view>
      <view v-if="stationLoading" class="loading">加载中...</view>
      <view v-else-if="stationList.length === 0" class="empty">暂无数据</view>
      <view v-else class="table-container">
        <view class="table-header">
          <view class="table-cell header-cell">工位名称</view>
          <view class="table-cell header-cell">总班次</view>
          <view class="table-cell header-cell">已完成</view>
          <view class="table-cell header-cell">待完成</view>
          <view class="table-cell header-cell">完成率</view>
        </view>
        <view v-for="(item, index) in stationList" :key="index" class="table-row">
          <view class="table-cell">{{ item.stationName || '-' }}</view>
          <view class="table-cell">{{ item.totalCount || 0 }}</view>
          <view class="table-cell finished-count">{{ item.finishedCount || 0 }}</view>
          <view class="table-cell ongoing-count">{{ item.ongoingCount || 0 }}</view>
          <view class="table-cell complete-rate">{{ item.completeRateStr || '0.0%' }}</view>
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

    <!-- 日期范围选择器 -->
    <uv-calendars
      ref="calendarRef"
      mode="range"
      :date="dateRangeArray"
      color="#4080ff"
      @confirm="confirmDateRange"
      :showMonth="true"
      :insert="false"
      :closeOnClickOverlay="true"
      :round="16"
      :allowSameDay="true"
    ></uv-calendars>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import { httpPost } from '@/utils/http'
import dayjs from 'dayjs'

// 中心列表
interface CenterItem {
  id: string
  name: string
}

// 统计数据项
interface StatisticsItem {
  date: string
  completeRateStr: string
  finishedCount: number
  ongoingCount: number
  totalCount: number
}

// 工位统计数据项
interface StationItem {
  stationId: number
  stationName: string
  totalCount: number
  finishedCount: number
  ongoingCount: number
  completeRateStr: string
}

const centerList = ref<CenterItem[]>([])
const selectedCenter = ref<CenterItem | null>(null)
const statisticsList = ref<StatisticsItem[]>([])
const loading = ref(false)
const stationList = ref<StationItem[]>([])
const stationLoading = ref(false)
const centerPopupRef = ref<any>(null)
const calendarRef = ref<any>(null)

// 日期范围相关
const dateRangeText = ref<string>('')
const dateRangeArray = ref<string[]>(['']) // 初始化为包含空字符串的数组，避免组件报错
const dateRange = ref<{ startDate: string; endDate: string }>({
  startDate: '',
  endDate: '',
})

// 获取本周的周一和周日日期（默认值）
const getWeekRange = () => {
  const today = dayjs()
  const dayOfWeek = today.day() // 0-6, 0是周日
  // 计算本周一（如果今天是周日，则本周一是7天前）
  const monday = dayOfWeek === 0 ? today.subtract(6, 'day') : today.subtract(dayOfWeek - 1, 'day')
  // 计算本周日
  const sunday = dayOfWeek === 0 ? today : today.add(7 - dayOfWeek, 'day')

  return {
    startDate: monday.format('YYYY-MM-DD'),
    endDate: sunday.format('YYYY-MM-DD'),
  }
}

// 初始化日期范围（默认本周）
const initDateRange = () => {
  const weekRange = getWeekRange()
  dateRange.value = {
    startDate: weekRange.startDate,
    endDate: weekRange.endDate,
  }
  dateRangeText.value = `${weekRange.startDate} ~ ${weekRange.endDate}`
  // 确保数组格式正确，两个日期字符串
  if (weekRange.startDate && weekRange.endDate) {
    dateRangeArray.value = [weekRange.startDate, weekRange.endDate]
  } else {
    dateRangeArray.value = ['']
  }
}

// 打开日期范围选择器
const openDateRangePicker = () => {
  calendarRef.value?.open()
}

// 确认日期范围选择
const confirmDateRange = (e: any) => {
  if (e && e.range && e.range.before && e.range.after) {
    const startDateValue = e.range.before
    const endDateValue = e.range.after

    // 确保日期格式正确
    if (startDateValue && endDateValue) {
      dateRange.value = {
        startDate: startDateValue,
        endDate: endDateValue,
      }
      dateRangeText.value = `${startDateValue} ~ ${endDateValue}`
      dateRangeArray.value = [startDateValue, endDateValue]

      // 重新获取统计数据
      if (selectedCenter.value?.id) {
        fetchStatistics()
        fetchStationStatistics()
      }
    }
  }
}

// 格式化显示日期（MM/DD格式）
const formatDisplayDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = dayjs(+dateStr)
  if (!date.isValid()) return dateStr
  return date.format('MM/DD')
}

// 将百分比字符串转换为数字（如 "85.5%" -> 85.5）
const getPercentage = (rateStr: string) => {
  if (!rateStr) return 0
  const numStr = rateStr.replace('%', '')
  const num = parseFloat(numStr)
  return isNaN(num) ? 0 : num
}

// 打开中心选择弹窗
const openCenterPicker = () => {
  centerPopupRef.value?.open()
}

// 关闭中心选择弹窗
const closeCenterPopup = () => {
  centerPopupRef.value?.close()
}

// 选择中心
const selectCenter = (center: CenterItem | null) => {
  selectedCenter.value = center
  closeCenterPopup()
  // 如果已选择日期范围，重新获取统计数据
  if (dateRange.value.startDate && dateRange.value.endDate) {
    fetchStatistics()
    fetchStationStatistics()
  }
}

// 获取值守中心列表
const getCenterList = async () => {
  try {
    const res: any = await httpPost('/drsp_elf/duty/center/list', { includeChildAll: true })
    if (res?.code === 0) {
      centerList.value = ((res.data as any[]) || []).map((item: any) => ({
        id: item.centerId || item.id,
        name: item.centerName || item.name,
      }))

      // 默认选择第一个中心
      if (centerList.value.length > 0 && !selectedCenter.value) {
        selectedCenter.value = centerList.value[0]
        // 如果已选择日期范围，自动获取统计数据
        if (dateRange.value.startDate && dateRange.value.endDate) {
          fetchStatistics()
          fetchStationStatistics()
        }
      }
    }
  } catch (error) {
    console.error('获取值守中心列表失败', error)
    centerList.value = []
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  // 检查是否选择了中心
  if (!selectedCenter.value?.id) {
    uni.showToast({
      title: '请先选择值守中心',
      icon: 'none',
    })
    return
  }

  // 检查是否选择了日期范围
  if (!dateRange.value.startDate || !dateRange.value.endDate) {
    uni.showToast({
      title: '请先选择时间周期',
      icon: 'none',
    })
    return
  }

  try {
    loading.value = true
    const params: any = {
      centerId: selectedCenter.value.id, // 中心ID必须传递
      startDate: dateRange.value.startDate,
      endDate: dateRange.value.endDate,
    }

    const res: any = await httpPost('/drsp_elf/duty/app/board/stat_by_day', params)
    if (res?.code === 0) {
      statisticsList.value = (res.data || []).map((item: any) => ({
        date: item.date || '',
        completeRateStr: item.completeRateStr || '0.0%',
        finishedCount: item.finishedCount || 0,
        ongoingCount: item.ongoingCount || 0,
        totalCount: item.totalCount || 0,
      }))
    } else {
      statisticsList.value = []
    }
  } catch (error) {
    console.error('获取统计数据失败', error)
    statisticsList.value = []
  } finally {
    loading.value = false
  }
}

// 获取工位统计数据
const fetchStationStatistics = async () => {
  // 检查是否选择了中心
  if (!selectedCenter.value?.id) {
    return
  }

  // 检查是否选择了日期范围
  if (!dateRange.value.startDate || !dateRange.value.endDate) {
    return
  }

  try {
    stationLoading.value = true
    const params: any = {
      centerId: selectedCenter.value.id,
      startDate: dateRange.value.startDate,
      endDate: dateRange.value.endDate,
    }

    const res: any = await httpPost('/drsp_elf/duty/app/board/stat_by_station', params)
    if (res?.code === 0) {
      stationList.value = (res.data || []).map((item: any) => ({
        stationId: item.stationId || 0,
        stationName: item.stationName || '-',
        totalCount: item.totalCount || 0,
        finishedCount: item.finishedCount || 0,
        ongoingCount: item.ongoingCount || 0,
        completeRateStr: item.completeRateStr || '0.0%',
      }))
    } else {
      stationList.value = []
    }
  } catch (error) {
    console.error('获取工位统计数据失败', error)
    stationList.value = []
  } finally {
    stationLoading.value = false
  }
}

// 初始化
onMounted(async () => {
  // 再初始化日期范围
  initDateRange()
  await getCenterList()
  // 不自动获取数据，等待用户选择中心后再获取
})
</script>

<style scoped lang="scss">
.dashboard {
  min-height: 100vh;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 50%, #ffffff 100%);
  padding: 24rpx 24rpx 40rpx;
}

.center-select-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  padding: 40rpx 32rpx;
  margin-bottom: 24rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid rgba(255, 255, 255, 0.8);

  .center-label {
    font-size: 26rpx;
    color: #64748b;
    margin-bottom: 20rpx;
    font-weight: 500;
    letter-spacing: 0.5rpx;
  }

  .center-picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #ffffff;
    border: 2rpx solid #e2e8f0;
    border-radius: 16rpx;
    padding: 28rpx 32rpx;
    font-size: 30rpx;
    color: #1e293b;
    transition: all 0.3s ease;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.02);

    &:active {
      transform: scale(0.98);
      border-color: #3b82f6;
      box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.15);
    }

    .placeholder {
      color: #94a3b8;
    }

    .arrow {
      font-size: 20rpx;
      color: #94a3b8;
      margin-left: 16rpx;
      transition: transform 0.3s ease;
    }
  }
}

.date-range-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  padding: 40rpx 32rpx;
  margin-bottom: 24rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid rgba(255, 255, 255, 0.8);

  .date-range-label {
    font-size: 26rpx;
    color: #64748b;
    margin-bottom: 20rpx;
    font-weight: 500;
    letter-spacing: 0.5rpx;
  }

  .date-range-picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #ffffff;
    border: 2rpx solid #e2e8f0;
    border-radius: 16rpx;
    padding: 28rpx 32rpx;
    font-size: 30rpx;
    color: #1e293b;
    transition: all 0.3s ease;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.02);

    &:active {
      transform: scale(0.98);
      border-color: #3b82f6;
      box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.15);
    }

    .placeholder {
      color: #94a3b8;
    }

    .arrow {
      font-size: 20rpx;
      color: #94a3b8;
      margin-left: 16rpx;
      transition: transform 0.3s ease;
    }
  }
}

.statistics-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  padding: 40rpx 32rpx;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;

  .section-title {
    font-size: 34rpx;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 36rpx;
    position: relative;
    padding-left: 16rpx;
    letter-spacing: 0.5rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 32rpx;
      background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%);
      border-radius: 3rpx;
    }
  }

  .loading,
  .empty {
    text-align: center;
    padding: 120rpx 0;
    color: #94a3b8;
    font-size: 28rpx;
    background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
    border-radius: 16rpx;
    margin: 20rpx 0;
  }

  .statistics-list {
    .statistics-item {
      background: #ffffff;
      padding: 32rpx;
      border-radius: 16rpx;
      margin-bottom: 20rpx;
      box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
      border: 1rpx solid #f1f5f9;
      transition: all 0.3s ease;

      &:last-child {
        margin-bottom: 0;
      }

      &:active {
        transform: translateY(-2rpx);
        box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
      }

      .date-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20rpx;

        .date-text {
          font-size: 30rpx;
          font-weight: 600;
          color: #1e293b;
          letter-spacing: 0.5rpx;
        }

        .rate-text {
          font-size: 32rpx;
          font-weight: 700;
          color: #3b82f6;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      }

      .progress-row {
        margin-bottom: 20rpx;
      }

      .detail-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 26rpx;
        color: #64748b;
        padding-top: 16rpx;
        border-top: 1rpx solid #f1f5f9;

        .detail-item {
          flex: 1;
          text-align: left;
          font-weight: 500;

          &:nth-child(2) {
            text-align: center;
          }

          &:nth-child(3) {
            text-align: right;
          }
        }
      }
    }
  }
}

.popup-container {
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.08);

  .popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 40rpx 32rpx;
    border-bottom: 1rpx solid #f1f5f9;
    background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);

    .popup-title {
      font-size: 34rpx;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: 0.5rpx;
    }
  }

  .popup-content {
    flex: 1;
    max-height: calc(70vh - 140rpx);
    background: #ffffff;

    .popup-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx;
      border-bottom: 1rpx solid #f1f5f9;
      font-size: 30rpx;
      color: #1e293b;
      transition: all 0.2s ease;
      font-weight: 500;

      &:active {
        background: #f8fafc;
      }

      &.active {
        color: #3b82f6;
        background: linear-gradient(90deg, #eff6ff 0%, #dbeafe 100%);
        font-weight: 600;
      }

      &:last-child {
        border-bottom: none;
      }
    }
  }
}

.station-table-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  padding: 40rpx 32rpx;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.8);
  margin-top: 24rpx;

  .section-title {
    font-size: 34rpx;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 36rpx;
    position: relative;
    padding-left: 16rpx;
    letter-spacing: 0.5rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 32rpx;
      background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%);
      border-radius: 3rpx;
    }
  }

  .loading,
  .empty {
    text-align: center;
    padding: 120rpx 0;
    color: #94a3b8;
    font-size: 28rpx;
    background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
    border-radius: 16rpx;
    margin: 20rpx 0;
  }

  .table-container {
    background: #ffffff;
    border-radius: 16rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
    border: 1rpx solid #f1f5f9;

    .table-header {
      display: flex;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-bottom: 2rpx solid #e2e8f0;

      .header-cell {
        flex: 1;
        font-weight: 600;
        color: #1e293b;
        font-size: 28rpx;
        padding: 24rpx 16rpx;
        text-align: center;
        border-right: 1rpx solid #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: center;

        &:first-child {
          flex: 1.5;
          text-align: left;
          justify-content: flex-start;
          padding-left: 24rpx;
        }

        &:last-child {
          border-right: none;
        }
      }
    }

    .table-row {
      display: flex;
      border-bottom: 1rpx solid #f1f5f9;
      transition: background-color 0.2s ease;

      &:last-child {
        border-bottom: none;
      }

      &:active {
        background-color: #f8fafc;
      }

      .table-cell {
        flex: 1;
        padding: 28rpx 16rpx;
        font-size: 26rpx;
        color: #1e293b;
        text-align: center;
        border-right: 1rpx solid #f1f5f9;
        word-break: break-all;
        display: flex;
        align-items: center;
        justify-content: center;

        &:first-child {
          flex: 1.5;
          text-align: left;
          justify-content: flex-start;
          padding-left: 24rpx;
        }

        &:last-child {
          border-right: none;
        }

        &.finished-count {
          color: #10b981;
          font-weight: 600;
        }

        &.ongoing-count {
          color: #f59e0b;
          font-weight: 600;
        }

        &.complete-rate {
          color: #3b82f6;
          font-weight: 600;
        }
      }
    }
  }
}
</style>
