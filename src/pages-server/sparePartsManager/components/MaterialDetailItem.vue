<!-- 领料详情组件 -->
<template>
  <view class="material-detail-container">
    <view class="detail-header">
      <text class="detail-title">领料详情</text>
      <view class="status-tag" :style="statusTagStyle">
        {{ statusText }}
      </view>
    </view>

    <view class="detail-content">
      <ItemLine labelWidth="140rpx" label="领料单" :content="orderDetail.orderNo" />
      <ItemLine labelWidth="140rpx" label="领料方式" :content="orderDetail.flowTypeDesc" />
      <ItemLine labelWidth="140rpx" label="分配时间" :content="orderDetail.assignTimeDesc || orderDetail.assignTime" />
      <PhoneItemLine
        labelWidth="140rpx"
        label="分配人"
        :content="orderDetail.assignUserName"
        :phone="orderDetail.assignUserContactTel || ''"
      />
      <template v-if="showStockOutInfo">
        <ItemLine labelWidth="140rpx" label="出库时间" :content="(orderDetail.outStoreTime && formatDate(orderDetail.outStoreTime, 'yyyy-MM-dd hh:mm')) || '-'" />
        <PhoneItemLine
          labelWidth="140rpx"
          label="出库人"
          :content="orderDetail.outStoreUserName || '-'"
          :phone="orderDetail.outStoreUserContactTel || ''"
        />
      </template>
      <template v-else>
        <ItemLine labelWidth="140rpx" label="出库时间" content="-" />
        <ItemLine labelWidth="140rpx" label="出库人" content="-" />
      </template>
      <PhoneItemLine
        labelWidth="140rpx"
        label="收货人"
        :content="orderDetail.receiver"
        :phone="orderDetail.receiverPhone || ''"
      />
      <ItemLine labelWidth="140rpx" label="收货人地址" :content="orderDetail.address" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { DistributionStatusEnum, KeyToLabel } from '../formDes.js'
import { formatDate } from '@/utils/index'

// 定义props
const props = defineProps({
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
  status: {
    type: String,
    default: '',
  },
})

// 计算属性
const statusText = computed(() => {
  const currentStatus = props.status || props.orderDetail.flowStatus
  return DistributionStatusEnum[currentStatus]?.label || '未知状态'
})

const statusTagStyle = computed(() => {
  const currentStatus = props.status || props.orderDetail.flowStatus
  const statusConfig = DistributionStatusEnum[currentStatus]

  if (statusConfig) {
    return {
      color: statusConfig.color,
      backgroundColor: statusConfig.tagBack,
    }
  }

  return {
    color: '#666666',
    backgroundColor: '#f0f0f0',
  }
})

// 是否显示出库信息（待出库状态不显示出库时间和出库人）
const showStockOutInfo = computed(() => {
  const currentStatus = props.status || props.orderDetail.flowStatus
  return currentStatus !== 'READY_STOCK_OUT'
})

// 方法
const formatTime = (timeStr: string) => {
  if (!timeStr) return '-'
  // 这里可以根据需要格式化时间
  return timeStr
}
</script>

<style lang="scss" scoped>
.material-detail-container {
  margin: 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.detail-header {
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .detail-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    position: relative;
    padding-left: 20rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      background-color: #007bff;
      width: 8rpx;
      height: 32rpx;
      border-radius: 2px;
    }
  }

  .status-tag {
    padding: 8rpx 16rpx;
    border-radius: 8rpx;
    font-size: 24rpx;
    font-weight: 600;
    min-width: 80rpx;
    text-align: center;
  }
}

.detail-content {
  padding: 32rpx;
}
</style>
