<!-- 基本信息组件 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title">
      <text class="detail-title">基本信息</text>
    </view>
    <ItemLine
      label="实施时间"
      labelWidth="172rpx"
      :content="`${props.orderDetail?.startTimeDesc} / ${formatTimeSlot(props.orderDetail?.startTime, props.orderDetail?.endTime)}`"
    />
    <ItemLine
      v-if="props.orderDetail?.address || props.orderDetail?.contactAddress"
      label="实施地点"
      labelWidth="172rpx"
      :content="props.orderDetail?.address || props.orderDetail?.contactAddress || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.centerName || props.orderDetail?.planGroupName"
      label="值守中心"
      labelWidth="172rpx"
      :content="props.orderDetail?.centerName || props.orderDetail?.planGroupName || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.stationName"
      label="值守工位"
      labelWidth="172rpx"
      :content="props.orderDetail?.stationName || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.ownerUserName || props.orderDetail?.responsiblePerson"
      label="负责人"
      labelWidth="172rpx"
      :content="props.orderDetail?.ownerUserName || props.orderDetail?.responsiblePerson || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.contact"
      label="联系人"
      labelWidth="172rpx"
      :content="props.orderDetail?.contact || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.contactTel"
      label="联系电话"
      labelWidth="172rpx"
      :content="props.orderDetail?.contactTel || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.customerName"
      label="客户名称"
      labelWidth="172rpx"
      :content="props.orderDetail?.customerName || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.providerName"
      label="服务站"
      labelWidth="172rpx"
      :content="props.orderDetail?.providerName || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.engineerNames"
      label="响应工程师"
      labelWidth="172rpx"
      :content="props.orderDetail?.engineerNames || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.priorityLevelDesc"
      label="优先级"
      labelWidth="172rpx"
      :content="props.orderDetail?.priorityLevelDesc || '-'"
    />
    <ItemLine
      v-if="props.orderDetail?.createTimeDesc"
      label="创建时间"
      labelWidth="172rpx"
      :content="props.orderDetail?.createTimeDesc || '-'"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import { formatDate } from '@/utils/index'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
})

// 格式化时段
const getTimestamp = (time: string | number | null) => {
  if (time === null || time === undefined || time === '') return null
  const num = Number(time)
  if (!Number.isNaN(num) && num > 0) {
    return num
  }
  const parsed = new Date(String(time)).getTime()
  return Number.isNaN(parsed) ? null : parsed
}

const formatTimeSlot = (startTime: string | number | null, endTime: string | number | null) => {
  const startTimestamp = getTimestamp(startTime)
  const endTimestamp = getTimestamp(endTime)
  if (!startTimestamp && !endTimestamp) return '-'
  const start = startTimestamp ? formatDate(String(startTimestamp), 'hh:mm') : ''
  const end = endTimestamp ? formatDate(String(endTimestamp), 'hh:mm') : ''
  if (start && end) {
    return `${start}-${end}`
  }
  return start || end || '-'
}

// 格式化时间范围描述（使用接口返回的Desc字段）
const formatTimeRangeDesc = (startTimeDesc: string | null, endTimeDesc: string | null) => {
  if (!startTimeDesc && !endTimeDesc) return ''
  if (startTimeDesc && endTimeDesc) {
    return `${startTimeDesc}-${endTimeDesc}`
  }
  return startTimeDesc || endTimeDesc || ''
}
</script>

<style lang="scss" scoped>
.contentCard {
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04) !important;
  border: 1rpx solid rgba(0, 0, 0, 0.03) !important;
}

.title {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 28rpx;
    font-size: 34rpx;
    color: #1a1a1a;
    line-height: 60rpx;
    margin-bottom: 28rpx;
    font-weight: 600;
    letter-spacing: 0.5rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 8rpx;
      background: linear-gradient(180deg, #1890ff 0%, #096dd9 100%);
      width: 8rpx;
      height: 44rpx;
      border-radius: 4rpx;
      box-shadow: 0 2rpx 8rpx rgba(24, 144, 255, 0.3);
    }
  }
}
</style>
