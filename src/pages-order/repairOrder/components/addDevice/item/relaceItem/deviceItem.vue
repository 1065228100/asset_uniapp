<template>
  <view class="device-item-content-bg">
    <view
      class="device-item-content-left"
      :style="{
        color: props.type == 'repair' ? '#FF7F00' : '#0366ff',
        background: props.type == 'repair' ? '#FFF7E2' : '#eaf2ff',
      }"
    >
      {{ props.title }}
    </view>
    <view class="device-item-content-right">
      <view :style="{ height: '16rpx', flexShrink: 0 }"></view>
      <view class="device-content-item">
        <view class="device-content-top-title">
          {{ props.dataObj?.deviceName || '' }}
        </view>
        <view
          class="device-tag"
          :style="{
            color: props.type == 'repair' ? '#FF7F00' : '#0366ff',
            background: props.type == 'repair' ? '#FFF7E2' : '#eaf2ff',
          }"
        >
          {{ props.type == 'repair' ? '已拆除' : '已安装' }}
        </view>
      </view>
      <view :style="{ height: '20rpx' }"></view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备型号</view>
        <view class="device-content-item-content">
          {{ props.dataObj?.specification || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备类型</view>
        <view class="device-content-item-content">
          {{ props.dataObj?.productName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备序列号</view>
        <view class="device-content-item-content">
          {{ props.dataObj?.deviceSn || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">设备厂商</view>
        <view class="device-content-item-content">
          {{ props.dataObj?.manufacturerName || '' }}
        </view>
      </view>
      <view class="device-content-item">
        <view class="device-content-item-title">安装地址</view>
        <view class="device-content-item-content">{{ getAddress() }}</view>
      </view>
      <view class="device-content-item" v-if="props.showDelete">
        <view class="device-content-top-title"></view>
        <view class="btn-item-bg" @click="onDeleteClick">
          <image
            class="delete-btn-icon"
            :src="props.type == 'repair' ? DeleteWarning : DeleteIcon"
            mode="aspectFit"
          />
          <view
            class="delete-btn"
            :style="{
              color: props.type == 'repair' ? '#FF7F00' : '#0366ff',
            }"
          >
            删除重选
          </view>
        </view>
      </view>
      <view :style="{ height: '16rpx', flexShrink: 0 }"></view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { IMG_BASE_URL } from '@/utils/constants'

// 定义props
interface Props {
  title?: string
  type?: string
  showDelete?: boolean
  dataObj?: any
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  type: '',
  showDelete: true,
  dataObj: () => ({
    repair: {},
    replace: {},
  }),
})

// 定义emits
const emit = defineEmits<{
  deleteClick: []
}>()

// 图片资源
const DeleteWarning = `${IMG_BASE_URL}/delete_warning_icon.png`
const DeleteIcon = `${IMG_BASE_URL}/delete_icon.png`

// 方法
const getAddress = () => {
  const { installationArea = '', installationLocation = '' } = props.dataObj
  return [installationArea, installationLocation].filter(Boolean).join(' - ')
}

const onDeleteClick = () => {
  Object.keys(props.dataObj).forEach((key) => {
    if (key !== 'isObjEmpty') {
      delete props.dataObj[key]
    }
  })
  props.dataObj.isObjEmpty = true
  emit('deleteClick')
}
</script>

<style lang="scss" scoped>
.device-item-content-bg {
  display: flex;
  flex-direction: row;
  width: 100%;
  background: #fff;
  border-radius: 10rpx;
  .device-item-content-left {
    flex-shrink: 0;
    font-family: PingFangSC-Medium;
    padding: 20rpx;
    writing-mode: vertical-rl;
    text-orientation: upright;
    font-size: 26rpx;
    letter-spacing: 20rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top-left-radius: 10rpx;
    border-bottom-left-radius: 10rpx;
  }
  .device-item-content-right {
    margin-left: 16rpx;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    .device-content-item {
      padding-right: 20rpx;
      box-sizing: border-box;
      display: flex;
      flex-direction: row;
      width: 100%;
      align-items: center;
      margin-bottom: 4rpx;
      .device-content-top-title {
        flex-grow: 1;
        font-size: 24rpx;
        font-family: PingFangSC-Medium;
        color: #000000;
      }
      .device-content-item-title {
        font-size: 24rpx;
        font-family: PingFangSC-Medium;
        flex-shrink: 0;
        color: #969799;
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
      .device-tag {
        margin-bottom: 8rpx;
        flex-shrink: 0;
        font-size: 20rpx;
        font-family: PingFangSC-Medium;
        padding: 4rpx 8rpx 4rpx 8rpx;
        box-sizing: border-box;
        border-radius: 4rpx;
      }
      .device-content-item-content {
        margin-left: 16rpx;
        flex-grow: 1;
        font-size: 24rpx;
        font-family: PingFangSC-Medium;
        color: #000000;
        text-align: right;
      }
    }
  }
}
</style>
