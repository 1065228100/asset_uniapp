<!--
 * @Descripttion: 工程项目工单号卡片
 * @Author: hehua
 * @Date: 2024-06-14 14:23:03
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-11 15:49:50
-->
<template>
  <view class="orderNoTag">
    <view class="fc">
      <text class="order-item-orderNo">工程编号：{{ orderDetail.orderNo }}</text>
      <image
        class="order-copy"
        :src="`${IMG_BASE_URL}/copy.png`"
        :alt="orderDetail.orderNo"
        @click="copyOrderNo()"
      />
    </view>
    <!-- <view class="fc">
      <text class="order-item-orderNo">工程名称：{{ orderDetail.name }}</text>
    </view> -->
    <view class="order-item-tag fcc" :style="orderTagStyle()">
      {{ engineerStatus[orderDetail.customerOrderStatus].label }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { maintenanceServicesOrderStatus } from '@/utils/enums'
import { copyToClipboard } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'engineerDetailTag',
})

// 定义props
interface Props {
  orderDetail: {
    orderNo: string
    customerOrderStatus: string
    name?: string
  }
}

const props = defineProps<Props>()

// 工程状态配置
const engineerStatus = maintenanceServicesOrderStatus

// 工单tag的颜色
const orderTagStyle = () => {
  return {
    color: engineerStatus[props.orderDetail.customerOrderStatus].color,
    backgroundColor: engineerStatus[props.orderDetail.customerOrderStatus].tagBack,
  }
}

// 复制单号
const copyOrderNo = () => {
  copyToClipboard(props.orderDetail.orderNo)
}
</script>
<style lang="scss" scoped>
.orderNoTag {
  margin: 0 32rpx; // 16px * 2 = 32rpx
  overflow: hidden;
  border-radius: 16rpx; // 8px * 2 = 16rpx
  position: relative;
  padding: 54rpx 30rpx 40rpx; // 27px * 2 = 54rpx, 15px * 2 = 30rpx, 20px * 2 = 40rpx
  overflow: hidden;
  background-color: #fff;
  position: relative;

  .order-copy {
    width: 28rpx; // 0.3733rem * 75 ≈ 28rpx
    height: 28rpx;
    margin-left: 8rpx; // 0.1067rem * 75 ≈ 8rpx
  }

  .order-item-tag {
    width: 160rpx; // 80px * 2 = 160rpx
    height: 50rpx; // 25px * 2 = 50rpx
    transform: rotate(40deg);
    margin-top: -60rpx; // -30px * 2 = -60rpx
    margin-right: -60rpx; // -30px * 2 = -60rpx
    font-family: PingFangSC-Bold;
    position: absolute;
    top: 72rpx; // 36px * 2 = 72rpx
    right: 24rpx; // 12px * 2 = 24rpx
    font-size: 24rpx;
  }
}

/* 通用flex布局类 */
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
