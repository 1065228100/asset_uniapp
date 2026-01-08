<!-- 进度弹窗组件 -->
<template>
  <view class="progress-dialog">
    <uv-modal
      ref="modalRef"
      :title="title || ''"
      :showConfirmButton="false"
      :showCancelButton="false"
      width="600rpx"
      borderRadius="24rpx"
      @close="handleClose"
    >
      <view class="dialog-content">
        <view class="close fcc" @click="closeDialog">
          <view class="i-carbon-close" />
        </view>
        <view class="dialog-content-steps">
          <view class="steps-item" v-for="(item, index) in eventList" :key="index">
            <view class="fb">
              <view style="display: flex">
                <text class="step-title">{{ newOrderEvents[item.type]?.label }}</text>
                <text class="signType" v-if="item.signType?.includes('现场')">
                  {{ item.signType }}
                </text>
                <text class="signType signType-other" v-else-if="item.signType?.includes('异地')">
                  {{ item.signType }}
                </text>
              </view>
              <text class="orgName">{{ item.orgName }}</text>
            </view>
            <view class="fbc">
              <text class="time-text">{{ item.createTime }}</text>
              <view class="fc">
                <!-- 特殊处理 没有电话 -->
                <text v-if="!item.creatorUserInfo?.phone" class="creator-name">
                  {{ item.creatorUserInfo?.name }}
                </text>

                <view v-else class="phone-link" @click="makePhoneCall(item.creatorUserInfo.phone)">
                  <text class="creator-name-with-phone">{{ item.creatorUserInfo?.name }}</text>
                  <view class="i-carbon-phone phone-icon" />
                </view>
              </view>
            </view>
            <div class="memo">{{ item.memo }}</div>
          </view>
        </view>
      </view>
    </uv-modal>
  </view>
</template>

<script setup>
import { ref, onMounted, defineExpose } from 'vue'
import { OrderEvents } from '@/utils/enums'

// Props定义
const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  eventList: {
    type: Array,
    default: () => [],
  },
  orderEvents: {
    type: Object,
    default: () => ({}),
  },
})

// 响应式数据
const modalRef = ref(null)
const newOrderEvents = ref({})

// 方法
const makePhoneCall = (phone) => {
  uni.makePhoneCall({
    phoneNumber: phone,
  })
}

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

// 处理弹窗关闭事件
const handleClose = () => {
  // 弹窗关闭时的处理逻辑
}

// 生命周期
onMounted(() => {
  // 如果工单状态需要特殊处理，建议在自己文件内解构处理下，重新传进来
  if (props.orderEvents && Object.keys(props.orderEvents).length > 0) {
    newOrderEvents.value = {
      ...OrderEvents,
      ...props.orderEvents,
    }
  } else {
    newOrderEvents.value = OrderEvents
  }
})

// 暴露方法给父组件
defineExpose({
  openDialog,
  closeDialog,
})
</script>

<style lang="scss" scoped>
.progress-dialog {
  .memo {
    margin-top: 8rpx;
    font-size: 26rpx;
    color: #bbb;
    margin-left: 48rpx;
    line-height: 38rpx;
  }
}

.dialog-content {
  position: relative;
  padding: 8rpx 0;

  .dialog-content-steps {
    width: 500rpx;
    max-height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;

    /* 自定义滚动条样式 */
    &::-webkit-scrollbar {
      width: 4rpx;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.1);
      border-radius: 4rpx;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    .steps-item {
      position: relative;
      padding-bottom: 48rpx;
      transition: all 0.3s ease;

      &::after {
        content: '';
        position: absolute;
        top: 18rpx;
        left: 4rpx;
        width: 12rpx;
        height: 12rpx;
        border-radius: 50%;
        background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
        box-shadow: 0 2rpx 8rpx rgba(24, 144, 255, 0.4);
        border: 3rpx solid #fff;
        z-index: 2;
      }

      &::before {
        content: '';
        position: absolute;
        top: 42rpx;
        left: 9rpx;
        width: 3rpx;
        height: calc(100% - 38rpx);
        background: linear-gradient(180deg, #e8f4ff 0%, #f0f0f0 100%);
        border-radius: 2rpx;
      }

      &:nth-last-child(1) {
        padding-bottom: 0;

        &::before {
          content: none;
        }
      }

      &:nth-child(odd) {
        &::after {
          background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
          box-shadow: 0 2rpx 8rpx rgba(82, 196, 26, 0.4);
        }
      }

      .step-title {
        font-size: 30rpx;
        font-family:
          PingFangSC-Semibold,
          -apple-system,
          sans-serif;
        color: #1a1a1a;
        line-height: 44rpx;
        padding-left: 48rpx;
        font-weight: 600;
        letter-spacing: 0.5rpx;
      }

      .time-text,
      .creator-name,
      .creator-name-with-phone,
      .orgName {
        font-size: 26rpx;
        font-weight: 400;
        color: #86868b;
        line-height: 38rpx;
        padding-left: 48rpx;
        font-family: -apple-system, sans-serif;
      }

      .signType {
        padding: 4rpx 16rpx;
        border-radius: 10rpx;
        background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
        font-weight: 500;
        font-size: 22rpx;
        color: #ffffff;
        margin-left: 12rpx;
        display: inline-block;
        height: 36rpx;
        box-shadow: 0 2rpx 6rpx rgba(82, 196, 26, 0.3);
        letter-spacing: 0.5rpx;
      }

      .signType-other {
        background: linear-gradient(135deg, #fa8c16 0%, #d46b08 100%);
        box-shadow: 0 2rpx 6rpx rgba(250, 140, 22, 0.3);
      }

      .orgName {
        max-width: 240rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .phone-link {
        display: flex;
        align-items: center;
        cursor: pointer;
        transition: all 0.2s ease;

        &:active {
          opacity: 0.7;
          transform: scale(0.98);
        }
      }

      .phone-icon {
        font-size: 28rpx;
        color: #1890ff;
        margin-left: 8rpx;
        transition: color 0.2s ease;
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
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;

    &:active {
      transform: scale(0.9);
    }
  }

  .i-carbon-close {
    font-size: 40rpx;
    color: #8c8c8c;
    transition: color 0.2s ease;

    &:hover {
      color: #1a1a1a;
    }
  }
}

.fb {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
