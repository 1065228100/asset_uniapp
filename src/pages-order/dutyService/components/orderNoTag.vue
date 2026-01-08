<template>
  <view class="orderNoTag">
    <view class="order-item-level fcc">
      <text class="order-item-level-title fcc">值守单</text>
    </view>
    <view class="fc mt24">
      <view class="fc order-item-content">
        <!-- 工单号使用uv-parse支持复制 -->
        <uv-parse :content="orderNoContent" :selectable="true"></uv-parse>

        <!-- 默认插槽：用于展示额外信息 -->
        <slot></slot>
      </view>
    </view>
    <view
      class="order-item-tag fcc"
      :style="{
        color: OrderStatus[orderDetail.extStatus || orderDetail.status]?.color || '#51C318',
        backgroundColor:
          OrderStatus[orderDetail.extStatus || orderDetail.status]?.tagBack || '#F6FFEE',
      }"
    >
      {{
        OrderStatus[orderDetail.extStatus || orderDetail.status]?.label ||
        orderDetail.statusDesc ||
        '未知状态'
      }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { OrderStatus } from './formdesc.js'

defineOptions({
  name: 'orderNoTag',
})

// 定义props
interface Props {
  orderDetail: {
    orderNo: string
    extStatus?: string
    status: string
    statusDesc?: string
  }
}

const props = defineProps<Props>()

// 生成工单号的HTML内容，用于uv-parse组件
const orderNoContent = computed(() => {
  return `ID:${props.orderDetail.orderNo}`
})
</script>

<style lang="scss" scoped>
.orderNoTag {
  margin: 0 20rpx;
  overflow: hidden;
  border-radius: 20rpx;
  position: relative;
  padding: 60rpx 32rpx 32rpx;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  box-shadow: 0 8rpx 24rpx rgba(0, 123, 255, 0.08);
  border: 2rpx solid rgba(71, 91, 255, 0.1);

  .order-item-level {
    width: max-content;
    height: 52rpx;
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 26rpx;
    z-index: 2;

    .order-item-level-title {
      width: max-content;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
      border-radius: 20rpx 0 20rpx 0;
      padding: 8rpx 24rpx;
      font-weight: 600;
      letter-spacing: 1rpx;
      box-shadow: 0 4rpx 12rpx rgba(24, 144, 255, 0.3);
    }
  }

  .order-item-tag {
    position: absolute;
    top: 16rpx;
    right: -30rpx;
    width: 160rpx;
    padding: 8rpx 0;
    transform: rotate(40deg);
    font-family: PingFangSC-Bold;
    font-size: 22rpx;
    font-weight: 600;
    letter-spacing: 1rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
    z-index: 1;
  }

  .order-item-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 20rpx;
    font-size: 28rpx;
    line-height: 44rpx;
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
