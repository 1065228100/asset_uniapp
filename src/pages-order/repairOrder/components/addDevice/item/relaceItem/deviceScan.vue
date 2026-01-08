<template>
  <view class="device-scan-content-bg">
    <view
      class="device-scan-tag"
      :style="{
        color: type == 'repair' ? '#FF7F00' : '#0366ff',
        background: type == 'repair' ? '#FFF7E2' : '#eaf2ff',
      }"
    >
      {{ title }}
    </view>
    <view class="replace-item-btn-bg" @click="onScanClick">
      <image class="scan-icon" :src="scanIconUrl" mode="aspectFit" />
      <view class="replace-item-btn-content">
        <view class="replace-item-title">
          {{ type == 'repair' ? '请扫描已拆除设备' : '请扫描替换设备' }}
        </view>
        <view class="replace-item-sub-title">点击扫描二维码获取设备信息</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { IMG_BASE_URL } from '../../../../../../utils/constants'

// 定义组件名称
defineOptions({
  name: 'DeviceScan',
})

// 定义props
interface Props {
  title?: string
  type?: string
  dataObj?: {
    repair: Record<string, any>
    replace: Record<string, any>
  }
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  type: '',
  dataObj: () => ({
    repair: {},
    replace: {},
  }),
})

// 定义emits
const emit = defineEmits<{
  onScanClick: []
}>()

// 计算图片URL
const scanIconUrl = computed(() => `${IMG_BASE_URL}/scan_icon.png`)

// 方法
const onScanClick = () => {
  emit('onScanClick')
}
</script>

<style lang="scss" scoped>
.device-scan-content-bg {
  position: relative;
  display: flex;
  flex-direction: row;
  width: 100%;
  background: #fff;
  border-radius: 10rpx;
  padding: 12rpx 0rpx 12rpx 20rpx;
  box-sizing: border-box;
  .device-scan-tag {
    position: absolute;
    right: 0;
    top: 0;
    padding: 4rpx 8rpx 4rpx 8rpx;
    box-sizing: border-box;
    border-top-right-radius: 10rpx;
    border-bottom-left-radius: 10rpx;
    font-size: 24rpx;
    font-family: PingFangSC-Medium;
  }
  .replace-item-btn-bg {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    &:active {
      opacity: 0.7;
    }
    .scan-icon {
      width: 52rpx;
      height: 52rpx;
      flex-shrink: 0;
    }
    .replace-item-btn-content {
      margin-left: 16rpx;
      display: flex;
      flex-direction: column;
      flex-flow: 1;

      .replace-item-title {
        font-family: PingFangSC-Medium;
        font-size: 28rpx;
        color: #333333;
      }
      .replace-item-sub-title {
        font-family: PingFangSC, PingFang SC;
        font-size: 24rpx;
      }
    }
  }
}
</style>
