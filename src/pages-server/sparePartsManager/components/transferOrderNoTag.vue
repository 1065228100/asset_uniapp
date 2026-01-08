<template>
  <view class="orderNoTag fbc">
    <view class="order-item-level fcc">
      <text class="order-item-level-title fcc">
        {{ orderDetail.flowTypeDesc || '--' }}
      </text>
    </view>
    <view class="fc mt24">
      <text class="fc order-item-orderNo">
        <text>单号：{{ orderDetail.orderNo }}</text>
        <image
          class="order-copy"
          :src="`${IMG_BASE_URL}/copy.png`"
          alt=""
          @click="copyOrderNo(orderDetail.orderNo)"
          style="width: 28rpx; height: 28rpx"
        />
      </text>
    </view>
    <view
      class="order-item-tag fcc"
      :style="{
        color: FlowStatusEnum[orderDetail.flowStatus]?.color || '#666666',
        backgroundColor: FlowStatusEnum[orderDetail.flowStatus]?.tagBack || '#f0f0f0',
      }"
    >
      {{ FlowStatusEnum[orderDetail.flowStatus]?.label || orderDetail.flowStatusDesc || '--' }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { KeyToLabel } from '../formDes.js'
import { IMG_BASE_URL } from '@/utils/constants'
import { copyToClipboard } from '@/utils/index'

defineOptions({
  name: 'orderNoTag',
})

// 定义props
interface Props {
  orderDetail: {
    orderNo: string
    flowStatus?: string
    flowStatusDesc?: string
    flowTypeDesc?: string
  }
}

const props = defineProps<Props>()

// 流转状态枚举
const FlowStatusEnum = {
  READY_CONFIRM: { key: 'READY_CONFIRM', label: '待确认', color: '#1890ff', tagBack: '#e6f7ff' },
  FINISH: { key: 'FINISH', label: '已完成', color: '#52c41a', tagBack: '#f6ffed' },
  CLOSE: { key: 'CLOSE', label: '已关单:', color: '#f5222d', tagBack: '#f0f0f0' },
}

// 工具函数
const keyToLabel = (k: string, a: any[]) => {
  return KeyToLabel(k, a)
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  copyToClipboard(orderNo).then(() => {
    uni.showToast({
      title: '已复制该单号',
      icon: 'none',
    })
  })
}
</script>

<style lang="scss" scoped>
.orderNoTag {
  margin: 0 20rpx;
  overflow: hidden;
  border-radius: 16rpx;
  position: relative;
  padding: 54rpx 20rpx 40rpx;
  overflow: hidden;
  background-color: #fff;

  .order-item-icon {
    width: 100rpx;
    height: 40rpx;
    background-color: #dbebff;
    color: #1770ff;
    border-radius: 8rpx;
    margin-right: 10rpx;
  }

  .order-item-level {
    width: max-content;
    height: 44rpx;
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 24rpx;

    .order-item-level-title {
      width: max-content;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      background: linear-gradient(90deg, #899fff 0%, #475bff 100%);
      border-radius: 10rpx 0 10rpx 0;
      padding: 4rpx 12rpx;
    }
  }

  .order-item-tag {
    width: 160rpx;
    height: 50rpx;
    transform: rotate(40deg);
    margin-top: -85rpx;
    margin-right: -50rpx;
    font-family: PingFangSC-Bold;
  }

  .order-copy {
    margin-left: 16rpx;
  }

  .mt24 {
    margin-top: 24rpx;
  }
}

/* 通用flex布局类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
