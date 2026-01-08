<template>
  <view class="repair-item-bg">
    <view class="device-content-bg" v-for="(item, index) in dataList" :key="item.deviceSn + index">
      <view class="device-content-item">
        <view class="device-content-top-title">{{ item.deviceName || '' }}</view>
        <view class="btn-item-bg" @click="onDeleteClick(item)">
          <image class="delete-btn-icon" :src="deleteWarningIcon" />
          <view class="delete-btn" :style="{ color: '#FF7F00' }">删除重选</view>
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备型号</view>
        <view class="device-content-item-content">
          {{ item.specification || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备类型</view>
        <view class="device-content-item-content">
          {{ item.productName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备序列号</view>
        <view class="device-content-item-content">
          {{ item.deviceSn || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备厂商</view>
        <view class="device-content-item-content">
          {{ item.manufacturerName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">安装地址</view>
        <view class="device-content-item-content">{{ getAddress(item) }}</view>
      </view>
    </view>
    <view class="repair-item-btn-bg">
      <image class="scan-icon" :src="scanIcon" @click="onScanClick" />
      <view class="repair-item-btn-content">
        <!-- <view class="repair-item-title">请输入或者扫描设备标签</view> -->
        <view class="repair-item-input-wrapper">
          <input
            class="repair-item-input"
            v-model="deviceTagInput"
            placeholder="请输入或者扫描设备标签"
            :maxlength="50"
            @confirm="onInputConfirm"
            @blur="onInputBlur"
          />
          <view class="repair-item-confirm-btn" @click="onInputConfirm">确认</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, ref, PropType } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义设备数据类型
interface DeviceItem {
  deviceSn: string
  deviceName: string
  specification: string
  productName: string
  manufacturerName: string
  installationArea?: string
  installationLocation?: string
}

export default defineComponent({
  name: 'RepairItem',
  props: {
    dataList: {
      type: Array as PropType<DeviceItem[]>,
      default: () => {
        return []
      },
    },
  },
  emits: ['onScanClick', 'onDeleteClick', 'onInputConfirm'],
  setup(_, { emit }) {
    // 图片资源
    const scanIcon = computed(() => `${IMG_BASE_URL}/scan_icon.png`)
    const deleteWarningIcon = computed(() => `${IMG_BASE_URL}/delete_warning_icon.png`)

    // 设备标签输入值
    const deviceTagInput = ref('')

    // 获取地址信息
    const getAddress = ({
      installationArea = '',
      installationLocation = '',
    }: Partial<DeviceItem> = {}) => {
      return [installationArea, installationLocation].filter(Boolean).join(' - ')
    }

    // 扫描点击事件
    const onScanClick = () => {
      emit('onScanClick')
    }

    // 删除点击事件
    const onDeleteClick = (obj: DeviceItem) => {
      emit('onDeleteClick', obj)
    }

    // 输入确认事件
    const onInputConfirm = () => {
      const tag = deviceTagInput.value?.trim()
      if (tag) {
        emit('onInputConfirm', tag)
        // 清空输入框
        // deviceTagInput.value = ''
      } else {
        uni.showToast({
          title: '请输入设备标签号',
          icon: 'none',
        })
      }
    }

    // 输入框失去焦点事件
    const onInputBlur = () => {
      // 可以在这里处理失焦逻辑，如果需要的话
    }

    return {
      scanIcon,
      deleteWarningIcon,
      deviceTagInput,
      getAddress,
      onScanClick,
      onDeleteClick,
      onInputConfirm,
      onInputBlur,
    }
  },
})
</script>

<style lang="scss" scoped>
.repair-item-bg {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;

  .repair-item-btn-bg {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    background: #f9fafe;
    border-radius: 10rpx;
    padding: 20rpx;
    box-sizing: border-box;
    &:active {
      opacity: 0.7;
    }
    .scan-icon {
      width: 52rpx;
      height: 52rpx;
      flex-shrink: 0;
    }
    .repair-item-btn-content {
      margin-left: 16rpx;
      display: flex;
      flex-direction: column;
      flex: 1;

      .repair-item-title {
        font-family: PingFangSC-Medium;
        font-size: 28rpx;
        color: #333333;
        margin-bottom: 16rpx;
      }
      .repair-item-sub-title {
        font-family:
          PingFangSC,
          PingFang SC;
        font-size: 24rpx;
      }
      .repair-item-input-wrapper {
        display: flex;
        flex-direction: row;
        align-items: center;
        width: 100%;
        background: #ffffff;
        border-radius: 8rpx;
        padding: 8rpx 12rpx;
        box-sizing: border-box;
        border: 1rpx solid #e5e5e5;

        .repair-item-input {
          flex: 1;
          font-size: 26rpx;
          font-family:
            PingFangSC,
            PingFang SC;
          color: #333333;
          height: 60rpx;
          line-height: 60rpx;
        }
        .repair-item-confirm-btn {
          flex-shrink: 0;
          padding: 8rpx 20rpx;
          background: #0366ff;
          color: #ffffff;
          font-size: 24rpx;
          font-family: PingFangSC-Medium;
          border-radius: 6rpx;
          margin-left: 12rpx;
          &:active {
            opacity: 0.7;
          }
        }
      }
    }
  }
  .device-content-bg {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin-bottom: 20rpx;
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
      .btn-item-bg {
        margin-top: 8rpx;
        display: flex;
        flex-direction: row;
        flex-shrink: 0;
        align-items: center;
        &:active {
          opacity: 0.7;
        }
        .delete-btn-icon {
          width: 30rpx;
          height: 30rpx;
          flex-shrink: 0;
        }
        .delete-btn {
          flex-shrink: 0;
          font-size: 24rpx;
          font-family: PingFangSC-Medium;
          padding: 4rpx 8rpx 4rpx 8rpx;
          box-sizing: border-box;
          border-radius: 4rpx;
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
        font-family:
          PingFangSC,
          PingFang SC;
        color: #000000;
        text-align: right;
      }
    }
  }
}
</style>
