<!-- 工单进度组件 -->
<template>
  <view class="work-order-progress content-card">
    <view class="title">
      <view class="detail-title mb12 flex-space-between">
        <view>{{ title }}</view>
        <view class="i-carbon-chevron-right" @click="openProgress" />
      </view>
      <view class="list-bg fbc">
        <view class="type">
          {{ getOrderEventLabel(computedList.type) }}
        </view>
        <view class="name">
          {{ computedList.creatorUserInfo?.name || '--' }}
        </view>
        <view class="fc">
          {{ computedList.createTime || '--' }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { OrderEvents } from '@/utils/enums'

// Props定义
const props = defineProps({
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
  data: {
    type: Array,
    default: () => [],
  },
  orderEvents: {
    type: Object,
    default: () => ({}),
  },
  title: {
    type: String,
    default: '工单进度',
  },
})

// Emits定义
const emit = defineEmits(['openProgress'])

// 响应式数据
const newOrderEvents = ref({})

// 计算属性
const computedList = computed(() => {
  return props.data[props.data.length - 1] || {}
})

// 方法
const openProgress = () => {
  emit('openProgress')
}

const getOrderEventLabel = (type) => {
  return newOrderEvents.value[type]?.label || '--'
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
</script>

<style scoped lang="scss">
.work-order-progress {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #1d7bf8;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }

  .mb12 {
    margin-bottom: 24rpx;
  }

  .flex-space-between {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .list-bg {
    box-sizing: border-box;
    padding: 24rpx 16rpx;
    height: 88rpx;
    background: #e5f4ff;
    border-radius: 8rpx;
    font-family: PingFang-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #6779b4;
    line-height: 40rpx;

    .type {
      color: #6779b4;
    }

    .name {
      font-weight: 500;
      font-size: 28rpx;
      color: #3d8af2;
    }

    .fc {
      color: #6779b4;
    }
  }

  .fbc {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .i-carbon-chevron-right {
    font-size: 32rpx;
    color: #999;
    cursor: pointer;
  }
}

.content-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin: 20rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 0, 0, 0.08);
}
</style>
