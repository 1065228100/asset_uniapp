<template>
  <view class="item-infos-container">
    <view class="item-infos-title">备案基本信息</view>
    <view class="item-infos-content-bg">
      <view class="item-infos-content-item">
        <image
          class="item-infos-content-icon"
          :src="serviceProviderIcon"
          mode="cover"
          :style="{ width: '100%', height: '100%' }"
        />
        <view class="item-infos-content-title">服务商</view>
        <view class="item-infos-content-nun">{{ dataObj.providerNum || 0 }}</view>
      </view>
      <view class="item-placeholder"></view>
      <view class="item-infos-content-item">
        <image
          class="item-infos-content-icon"
          :src="serviceEngineerIcon"
          mode="cover"
          :style="{ width: '100%', height: '100%' }"
        />
        <view class="item-infos-content-title" :style="{ color: '#306693' }">服务工程师</view>
        <view class="item-infos-content-nun" :style="{ color: '#306693' }">
          {{ dataObj.userNum || 0 }}
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义 props
interface DataObj {
  providerNum?: number
  userNum?: number
}

const props = defineProps<{
  dataObj: DataObj
}>()

// 图片路径处理
const serviceProviderIcon = computed(() => `${IMG_BASE_URL}/service_provider_icon.png`)
const serviceEngineerIcon = computed(() => `${IMG_BASE_URL}/service_engineer_icon.png`)
</script>

<style lang="scss" scoped>
.item-infos-container {
  display: flex;
  flex-flow: column;
  width: 100%;
  height: auto;
  flex-shrink: 0;
  padding-top: 30rpx; // 15px * 2 = 30rpx
  box-sizing: border-box;

  .item-infos-title {
    width: 100%;
    height: auto;
    flex-shrink: 0;
    text-align: left;
    font-size: 32rpx; // 16px * 2 = 32rpx
    font-family: PingFangSC-Medium;
    color: #333333;
  }

  .item-infos-content-bg {
    margin-top: 30rpx; // 15px * 2 = 30rpx
    display: flex;
    flex-direction: row;
    width: 100%;
    height: auto;
    flex-shrink: 0;

    .item-infos-content-item {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 132rpx; // 66px * 2 = 132rpx
      flex-shrink: 0;
      flex-grow: 1;
      flex-basis: 0;
      box-sizing: border-box;

      .item-infos-content-icon {
        position: absolute;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .item-infos-content-title {
        z-index: 1;
        margin-left: 30rpx; // 15px * 2 = 30rpx
        margin-top: 16rpx; // 8px * 2 = 16rpx
        font-size: 28rpx; // 14px * 2 = 28rpx
        font-family: PingFangSC-Regular;
        color: #41528c;
      }

      .item-infos-content-nun {
        z-index: 1;
        margin-left: 30rpx; // 15px * 2 = 30rpx
        margin-top: 16rpx; // 8px * 2 = 16rpx
        font-size: 44rpx; // 22px * 2 = 44rpx
        font-family: Alternate-Bold;
        color: #41528c;
      }
    }

    .item-placeholder {
      flex-shrink: 0;
      width: 16rpx; // 8px * 2 = 16rpx
    }
  }
}
</style>
