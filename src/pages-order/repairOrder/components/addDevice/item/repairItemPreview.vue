<template>
  <view class="repair-item-bg">
    <view class="device-content-bg">
      <view class="device-content-item">
        <view class="device-content-top-title">
          {{ dataObj.deviceName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备型号</view>
        <view class="device-content-item-content">
          {{ dataObj.specification || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备类型</view>
        <view class="device-content-item-content">
          {{ dataObj.productName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备序列号</view>
        <view class="device-content-item-content">
          {{ dataObj.deviceSn || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备厂商</view>
        <view class="device-content-item-content">
          {{ dataObj.manufacturerName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">安装地址</view>
        <view class="device-content-item-content">{{ getAddress(dataObj) }}</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'repairItemPreview',
})

// 定义props
interface DataObj {
  deviceName?: string
  specification?: string
  productName?: string
  deviceSn?: string
  manufacturerName?: string
  installationArea?: string
  installationLocation?: string
  [key: string]: any
}

interface Props {
  dataObj: DataObj
}

const props = withDefaults(defineProps<Props>(), {
  dataObj: () => ({}),
})

// 方法
const getAddress = ({ installationArea = '', installationLocation = '' } = {}) => {
  return [installationArea, installationLocation].filter(Boolean).join(' - ')
}
</script>

<style lang="scss" scoped>
.repair-item-bg {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;

  .device-content-bg {
    display: flex;
    flex-direction: column;
    width: 100%;
    background: #f9fafe;
    border-radius: 10rpx;
    padding: 20rpx;
    box-sizing: border-box;
    .device-content-item {
      display: flex;
      flex-direction: row;
      width: 100%;
      align-items: center;
      .device-content-top-title {
        flex-grow: 1;
        font-size: 26rpx;
        font-family: PingFangSC-Medium;
        color: #000000;
      }
      .rescan-btn {
        padding: 12rpx;
        flex-shrink: 0;
        background: #eaf2ff;
        border-radius: 6rpx;
        font-size: 24rpx;
        color: #0366ff;
        font-family: PingFangSC-Medium;
        &:active {
          opacity: 0.7;
        }
      }
      .device-content-item-title {
        font-size: 24rpx;
        font-family: PingFangSC-Medium;
      }
      .device-content-item-content {
        flex-grow: 1;
        margin-left: 16rpx;
        font-size: 26rpx;
        font-family: PingFangSC, PingFang SC;
        color: #000000;
        text-align: right;
      }
    }
  }
}
</style>
