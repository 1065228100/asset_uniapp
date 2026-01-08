<template>
  <view class="replace-item-bg">
    <view class="device-content-bg">
      <DeviceItem
        title="换下设备"
        type="repair"
        :showDelete="false"
        :dataObj="props.dataObj"
      ></DeviceItem>
    </view>
    <view :style="{ height: '20rpx', flexShrink: 0 }"></view>
    <view class="device-content-bg">
      <DeviceItem
        title="替换设备"
        type="replace"
        :showDelete="false"
        :dataObj="props.dataObj?.replaceDeviceInfo"
      ></DeviceItem>
    </view>
  </view>
</template>

<script lang="ts" setup>
import DeviceItem from './relaceItem/deviceItem.vue'

// 定义props
interface Props {
  dataObj?: any
}

const props = withDefaults(defineProps<Props>(), {
  dataObj: () => ({}),
})
</script>

<style lang="scss" scoped>
.replace-item-bg {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  //   background: #f9fafe;
  border-radius: 10rpx;
  //   padding: 20rpx;
  .device-content-bg {
    display: flex;
    flex-direction: column;
    width: 100%;
  }
}
</style>
