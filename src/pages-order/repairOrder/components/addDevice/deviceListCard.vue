<template>
  <view class="device-item-content">
    <view class="device-item-bg" v-if="repairList.length > 0">
      <view class="device-item-bg-title">维修设备</view>
      <view v-for="(item, index) in repairList" :key="index + item.fixedAssetNum">
        <RepairItemPreview :dataObj="item"></RepairItemPreview>
      </view>
    </view>
    <view class="device-item-bg" v-if="replaceList.length > 0" :style="{ marginTop: '30rpx' }">
      <view class="device-item-bg-title">更换设备</view>
      <view v-for="(item, index) in replaceList" :key="index + item.fixedAssetNum">
        <ReplaceItemPreview :dataObj="item"></ReplaceItemPreview>
      </view>
    </view>
    <view class="device-item-bg" v-if="stockOutList.length > 0" :style="{ marginTop: '30rpx' }">
      <view class="device-item-bg-title">出库设备</view>
      <view v-for="(item, index) in stockOutList" :key="index + item.fixedAssetNum">
        <RepairItemPreview :dataObj="item"></RepairItemPreview>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
// @ts-ignore
import RepairItemPreview from './item/repairItemPreview.vue'
// @ts-ignore
import ReplaceItemPreview from './item/replaceItemPreview.vue'

// 定义组件名称
defineOptions({
  name: 'DeviceListCard',
})

// 定义props
const props = defineProps<{
  deviceInfos: Array<any>
}>()

// 计算属性
const repairList = computed(() => {
  return props.deviceInfos?.filter((item: any) => item.operationType === 'REPAIR') || []
})

const replaceList = computed(() => {
  return props.deviceInfos?.filter((item: any) => item.operationType === 'REPLACE') || []
})

const stockOutList = computed(() => {
  return props.deviceInfos?.filter((item: any) => item.operationType === 'STOCK_OUT') || []
})
</script>

<style lang="scss" scoped>
.device-item-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 20rpx;
}
.device-item-bg {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  flex-shrink: 0;
  .device-item-bg-title {
    font-size: 28rpx;
    color: #999999;
    font-family: PingFangSC-Medium;
  }
}
</style>
