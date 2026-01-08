<template>
  <view class="progressDialog">
    <uv-modal
      ref="modalRef"
      :title="title || ''"
      :showCancelButton="false"
      :showConfirmButton="false"
      :closeOnClickOverlay="true"
      width="650rpx"
      @close="handleClose"
    >
      <view class="dialog-content">
        <view class="close fcc" @click="closeDialog">
          <view class="i-carbon-close" />
        </view>
        <view class="dialog-content-steps">
          <view class="steps-item" v-for="(item, index) in eventList" :key="index">
            <view class="fb">
              <view @click.stop class="fc" @click="makePhoneCall(item.creatorUserInfo.phone)">
                <text class="name-text">{{ item.creatorUserInfo.name }}</text>
                <image class="phone-icon" :src="`${IMG_BASE_URL}/home/order_icon_phone.png`" />
              </view>
              <text class="signType" v-if="item.signType === '现场签到'">现场签到</text>
              <text class="signType signType-other" v-else-if="item.signType === '异地签到'">
                异地签到
              </text>
              <text class="signType signType-no" v-else>未签到</text>
            </view>
            <view class="fbc">
              <text class="time-text">{{ formatTime(item.createTime) }}</text>
            </view>
            <text class="memo">{{ item.memo }}</text>
          </view>
        </view>
      </view>
    </uv-modal>
  </view>
</template>

<script lang="ts" setup>
import { ref, defineProps, defineExpose } from 'vue'
import { OrderEvents } from '@/utils/enums'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义props
interface Props {
  title?: string
  eventList?: any[]
  orderEvents?: any
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  eventList: () => [],
  orderEvents: () => ({}),
})

// 响应式数据
const modalRef = ref()
const newOrderEvents = ref({})

// 暴露给父组件的方法
const openDialog = () => {
  if (modalRef.value) {
    modalRef.value.open()
  }
}

const closeDialog = () => {
  if (modalRef.value) {
    modalRef.value.close()
  }
}

// 处理模态框关闭事件
const handleClose = () => {
  // 模态框关闭时的处理逻辑
}

defineExpose({
  openDialog,
  closeDialog,
})

// 方法
const formatTime = (time: string) => {
  return time ? timeFormat(time, 'YYYY-MM-DD HH:mm') : ''
}

// 拨打电话
const makePhoneCall = (phoneNumber: string) => {
  if (phoneNumber) {
    uni.makePhoneCall({
      phoneNumber,
    })
  }
}
</script>

<style lang="scss" scoped>
.progressDialog {
  .memo {
    margin-top: 2rpx;
    font-size: 24rpx;
    color: #ccc;
  }
}

.dialog-content {
  width: 600rpx;
  position: relative;

  .dialog-content-steps {
    max-height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;
    // padding: 20rpx 30rpx 40rpx;

    .steps-item {
      position: relative;
      padding-bottom: 40rpx;

      &::after {
        content: '';
        position: absolute;
        top: 14rpx;
        left: 0;
        width: 8rpx;
        height: 8rpx;
        border-radius: 50%;
        border: 6rpx solid #0eaca1;
      }

      &::before {
        content: '';
        position: absolute;
        top: 40rpx;
        left: 7rpx;
        width: 1px;
        height: calc(100% - 36rpx);
        border-right: 1px dashed #e1e1e1;
        border-width: 1px;
      }

      &:nth-last-child(1) {
        padding-bottom: 0;

        &::before {
          content: none;
        }
      }

      &:nth-child(2n) {
        &::after {
          border: 3px solid #007bff;
        }
      }

      .name-text {
        font-size: 32rpx;
        font-family: PingFangSC-Bold;
        color: #333333;
        line-height: 46rpx;
        padding-left: 40rpx;
      }

      .phone-icon {
        width: 24rpx;
        height: 24rpx;
        margin-left: 20rpx;
        margin-bottom: 2rpx;
      }

      .time-text {
        font-size: 26rpx;
        font-weight: 400;
        color: #999999;
        line-height: 34rpx;
        padding-left: 40rpx;
        padding-top: 12rpx;
      }

      .signType {
        padding: 2rpx 18rpx;
        border-radius: 8rpx;
        background-color: #00c777;
        font-weight: 400;
        font-size: 24rpx;
        color: #ffffff;
        margin-left: 16rpx;
        display: inline-block;
        height: 40rpx;
        line-height: 40rpx;
      }

      .signType-other {
        background-color: #ffa135;
      }

      .signType-no {
        background-color: #ff6868;
      }

      .orgName {
        max-width: 240rpx;
      }

      .memo {
        font-size: 26rpx;
        font-weight: 400;
        color: #999999;
        line-height: 34rpx;
        padding-left: 40rpx;
        padding-top: 12rpx;
      }
    }
  }

  .close {
    position: absolute;
    top: -100rpx;
    right: 0;
    width: 80rpx;
    height: 80rpx;
    z-index: 1;
  }
}

.fb {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
