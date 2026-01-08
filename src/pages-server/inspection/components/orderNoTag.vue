<template>
  <view class="orderNoTag fbc">
    <view class="order-item-level fcc">
      <!-- <image
        style="height: 100%"
        :src="`${IMG_BASE_URL}/home/priorityLevel_icon_${orderDetail.priorityLevel}.png`"
        alt=""
        width="100%"
        height="100%"
      /> -->
      <text class="order-item-level-title fcc">
        {{ keyToLabel(orderDetail.priorityLevel, OrderPriorityLevelList) }}
      </text>
    </view>
    <view class="fc">
      <text class="order-item-icon fcc">巡检</text>
      <text class="order-item-orderNo">单号：{{ orderDetail.orderNo }}</text>
    </view>
    <view
      class="order-item-tag fcc"
      :style="{
        color: maintenanceServicesOrderStatus[orderDetail.customerOrderStatus].color,
        backgroundColor: maintenanceServicesOrderStatus[orderDetail.customerOrderStatus].tagBack,
      }"
    >
      {{ orderDetail.customerOrderStatusDesc }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { maintenanceServicesOrderStatus, OrderPriorityLevelList, KeyToLabel } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'orderNoTag',
})

// 定义props
interface Props {
  orderDetail: {
    priorityLevel: string
    orderNo: string
    customerOrderStatus: string
    customerOrderStatusDesc: string
  }
}

const props = defineProps<Props>()

// 工具函数
const keyToLabel = (k: string, a: any[]) => {
  return KeyToLabel(k, a)
}
</script>
<style lang="scss" scoped>
.orderNoTag {
  margin: 20rpx; // 16px * 2 = 32rpx
  overflow: hidden;
  border-radius: 16rpx; // 8px * 2 = 16rpx
  position: relative;
  padding: 54rpx 30rpx 40rpx; // 27px * 2 = 54rpx, 15px * 2 = 30rpx, 20px * 2 = 40rpx
  overflow: hidden;
  background-color: #fff;

  .order-item-icon {
    width: 100rpx; // 50px * 2 = 100rpx
    height: 40rpx; // 20px * 2 = 40rpx
    background-color: #dbebff;
    color: #1770ff; // 替换$theme变量
    border-radius: 8rpx; // 4px * 2 = 8rpx
    margin-right: 10rpx; // 5px * 2 = 10rpx
  }

  .order-item-level {
    width: 100rpx; // 50px * 2 = 100rpx
    height: 44rpx; // 22px * 2 = 44rpx
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 24rpx; // 12px * 2 = 24rpx
    border-bottom-right-radius: 10rpx; // 5px * 2 = 10rpx

    image {
      width: 100%;
    }

    .order-item-level-title {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
    }
  }

  .order-item-tag {
    width: 160rpx; // 80px * 2 = 160rpx
    height: 50rpx; // 25px * 2 = 50rpx
    transform: rotate(40deg);
    margin-top: -60rpx; // -30px * 2 = -60rpx
    margin-right: -60rpx; // -30px * 2 = -60rpx
    font-family: PingFangSC-Bold;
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
