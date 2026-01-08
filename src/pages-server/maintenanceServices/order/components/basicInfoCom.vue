<!--
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-07-03 13:08:50
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 13:52:34
-->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <view class="detail-title">报修信息</view>
      <!--      <uv-button class="check-btn" @click="openProgress">查看流程</uv-button>-->
    </view>
    <ItemLine
      label="服务场景"
      :content="get(orderDetail, 'sceneBriefResponse.sceneName') || '--'"
    />
    <ItemLine label="设备类型" :content="orderDetail.originalDeviceTypeName || '-'" />
    <ItemLine label="设备名称" :content="orderDetail.originalDeviceAliasName || '-'" />
    <ItemLine label="故障描述" :content="orderDetail.description || '-'" />
    <ItemLine
      label="故障图片"
      :labelPosition="orderDetail.faultImgList?.length ? 'top' : 'left'"
      :isSlot="true"
    >
      <template #isSlot>
        <view class="cont">
          <view class="imgList" v-if="orderDetail.faultImgList && orderDetail.faultImgList.length">
            <image
              v-for="(item, index) in orderDetail.faultImgList"
              :src="item"
              :key="index"
              mode="aspectFill"
              style="width: 180rpx; height: 180rpx"
              @tap="onImagePreview(orderDetail.faultImgList, index)"
            />
          </view>
          <text v-else style="color: #ccc">暂无图片</text>
        </view>
      </template>
    </ItemLine>
    <ItemLine label="报修时间" :content="orderDetail.createTime" />
    <ItemLine label="上门时间" :content="orderDetail.visitTime" />
    <view class="line" v-if="orderDetail.contact"></view>
    <ItemLine label="报修机构" labelWidth="140rpx" :content="orderDetail.customerName" />

    <ItemLine label="报修人" labelWidth="140rpx" :content="orderDetail.creatorName" />

    <ItemLine
      label="联系人"
      labelWidth="140rpx"
      :labelPosition="orderDetail.contact ? 'left' : 'left'"
      :isSlot="true"
    >
      <template #isSlot>
        <view style="flex: 1">
          <view class="line-engineer fbc" style="width: 100%">
            <view>
              {{ orderDetail.contact || '-' }}
            </view>
            <view
              class="fc"
              v-if="orderDetail.contact"
              @tap="makePhoneCall(orderDetail.contactTel)"
            >
              <image
                :style="{ width: '24rpx', height: '24rpx' }"
                :src="IMG_BASE_URL + '/home/order_icon_phone.png'"
              />
              <text style="margin-left: 8rpx; color: #1770ff">联系Ta</text>
            </view>
          </view>
        </view>
      </template>
    </ItemLine>

    <LocationItemLine
      label="报修地址"
      labelWidth="140rpx"
      :content="orderDetail.contactAddress"
      :locationTitle="orderDetail.pointAddress?.replaceAll?.('$', '') || ''"
    />
  </view>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits } from 'vue'
import get from 'lodash/get'
import ItemLine from '@/components/itemLine/index.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'BasicInfoCom',
})

// 定义props
const props = defineProps<{
  orderDetail: any
}>()

// 定义emits
const emit = defineEmits<{
  openProgress: []
}>()

// 打开流程
const openProgress = () => {
  emit('openProgress')
}

// 图片预览
const onImagePreview = (urls: string[], startPosition: number) => {
  uni.previewImage({
    urls,
    current: startPosition,
  })
}

// 拨打电话
const makePhoneCall = (phoneNumber: string) => {
  if (!phoneNumber) return
  uni.makePhoneCall({
    phoneNumber,
  })
}
</script>
<style lang="scss" scoped>
.imgList {
  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    margin: 0 10rpx 10rpx 0;
    border-radius: 10rpx;
  }
}

.detail-title {
  font-family: PingFangSC-Bold;
  position: relative;
  padding-left: 20rpx;
  font-size: 32rpx;
  color: #000000;
  line-height: 60rpx;
  display: flex;
  align-items: center;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10rpx;
    background-color: #1770ff;
    width: 8rpx;
    height: 40rpx;
    border-radius: 2px;
  }
}

.detail-deviceName {
  padding: 32rpx 0;
  font-size: 28rpx;
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx;
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
}

// 全局样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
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

.fb {
  display: flex;
  justify-content: space-between;
}
</style>
