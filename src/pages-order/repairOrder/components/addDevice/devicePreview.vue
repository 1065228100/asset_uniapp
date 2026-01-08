<template>
  <view class="contentCard">
    <view class="collapse-item">
      <view class="collapse-header" @click="toggleCollapse">
        <view class="detail-title">设备信息</view>
        <view class="collapse-arrow" :class="{ 'collapse-arrow-active': isExpanded }">
          <view class="i-carbon-chevron-down"></view>
        </view>
      </view>
      <view class="collapse-content" v-show="isExpanded">
        <view class="device-item-content">
          <view class="device-item-bg" v-if="repairList.length > 0">
            <view class="device-item-bg-title">维修设备</view>
            <view v-for="(item, index) in repairList" :key="index + item.fixedAssetNum">
              <RepairItemPreview :dataObj="item"></RepairItemPreview>
            </view>
          </view>
          <view class="device-item-bg" v-if="stockOutList.length > 0">
            <view class="device-item-bg-title">出库设备</view>
            <view v-for="(item, index) in stockOutList" :key="index + item.fixedAssetNum">
              <RepairItemPreview :dataObj="item"></RepairItemPreview>
            </view>
          </view>
          <view class="device-item-bg" v-if="replaceList.length > 0" style="margin-top: 30rpx">
            <view class="device-item-bg-title">更换设备</view>
            <view v-for="(item, index) in replaceList" :key="index + item.fixedAssetNum">
              <ReplaceItemPreview :dataObj="item"></ReplaceItemPreview>
            </view>
          </view>
          <view
            class="device-item-content-empty"
            v-if="repairList.length == 0 && replaceList.length == 0 && stockOutList.length == 0"
          >
            暂无设备信息
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import RepairItemPreview from './item/repairItemPreview.vue'
import ReplaceItemPreview from './item/replaceItemPreview.vue'

// 定义组件名称
defineOptions({
  name: 'DevicePreview',
})

// 定义props
interface DeviceInfo {
  operationType: 'REPAIR' | 'REPLACE' | 'STOCK_OUT'
  fixedAssetNum: string
  [key: string]: any
}

interface Props {
  deviceInfos?: DeviceInfo[]
}

const props = withDefaults(defineProps<Props>(), {
  deviceInfos: () => [],
})

// 响应式数据
const isExpanded = ref(true) // 折叠面板展开状态

// 切换折叠状态
const toggleCollapse = () => {
  isExpanded.value = !isExpanded.value
}

// 计算属性
const repairList = computed(() => {
  return props.deviceInfos.filter((item) => item.operationType === 'REPAIR')
})

const replaceList = computed(() => {
  return props.deviceInfos.filter((item) => item.operationType === 'REPLACE')
})

const stockOutList = computed(() => {
  return props.deviceInfos.filter((item) => item.operationType === 'STOCK_OUT')
})
</script>

<style lang="scss" scoped>
.collapse-item {
  background: #fff;
  border-bottom: 1rpx solid #ebedf0;
  margin: 0 32rpx;
  border-radius: 20rpx;
  &:last-child {
    border-bottom: none;
  }
}

.collapse-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  background: #fff;
  cursor: pointer;
  position: relative;
}

.collapse-arrow {
  position: absolute;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%) rotate(-90deg);
  transition: transform 0.3s ease;
  font-size: 24rpx;
  color: #969799;

  &.collapse-arrow-active {
    transform: translateY(-50%) rotate(0deg);
  }
}

.collapse-content {
  background: #fff;
  overflow: hidden;
}

.detail-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-family: PingFangSC-Bold;
  position: relative;
  font-size: 32rpx;
  color: #000000;
  padding: 20rpx;
  margin: 0 40rpx;
  flex: 1;
  border-bottom: 1rpx solid #e5e5e5;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    background-color: #366dfd;
    width: 8rpx;
    height: 40rpx;
    border-radius: 4rpx;
  }
}

.device-item-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  padding: 0 32rpx;
  .device-item-content-empty {
    font-size: 28rpx;
    font-family: PingFangSC-Medium;
    text-align: center;
    color: #999999;
    padding: 40rpx 0;
  }
}
.device-item-bg {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  .device-item-bg-title {
    font-size: 28rpx;
    color: #333333;
    font-family: PingFangSC-Medium;
  }
}
</style>
