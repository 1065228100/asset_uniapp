<template>
  <view class="orderNoTag fbc">
    <!-- <view class="order-item-level fcc">
      <view class="order-item-level-title fcc">
        {{ keyToLabel(orderDetail.priorityLevel, OrderPriorityLevelList) }}
      </view>
    </view> -->
    <view class="fc">
      <view class="order-item-icon fcc">{{ orderTypeName }}</view>
      <view class="order-item-orderNo">单号：{{ orderDetail.orderNo }}</view>
    </view>
    <view class="order-item-tag fcc" :style="statusStyle" v-if="orderDetail.status">
      {{ orderDetail.statusDesc || getStatusLabel(orderDetail.status) }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

// 定义props
const props = defineProps({
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
  orderTypeName: {
    type: String,
    default: '',
  },
})

// 备件流转状态枚举
// 实际项目中应该从统一的枚举文件导入
const sparePartFlowStatus = {
  APPLYING: { label: '申请中', color: '#666666', tagBack: '#F1F1F1' },
  READY_ALLOCATION: { label: '待分配', color: '#FF9500', tagBack: '#FFF5E6' },
  ASSIGNING: { label: '分配中', color: '#FF9500', tagBack: '#FFF5E6' },
  READY_ACCEPTANCE: { label: '待领用', color: '#1890FF', tagBack: '#E6F7FF' },
  FLOWING: { label: '流转中', color: '#1890FF', tagBack: '#E6F7FF' },
  READY_CONFIRM: { label: '待确认', color: '#FF9500', tagBack: '#FFF5E6' },
  FINISH: { label: '已完成', color: '#52C41A', tagBack: '#F6FFED' },
  BACK: { label: '已退回', color: '#F5222D', tagBack: '#FFF1F0' },
  COMPLETED: { label: '已完成', color: '#52C41A', tagBack: '#F6FFED' },
}

// 计算状态样式
const statusStyle = computed(() => {
  const statusConfig = sparePartFlowStatus[props.orderDetail.status] || {
    color: '#666666',
    tagBack: '#F1F1F1',
  }
  return {
    color: statusConfig.color,
    backgroundColor: statusConfig.tagBack,
  }
})

// 获取状态标签
const getStatusLabel = (status) => {
  return sparePartFlowStatus[status]?.label || status || '--'
}
</script>

<style lang="scss" scoped>
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
.fc {
  display: flex;
  align-items: center;
}
.orderNoTag {
  // margin: 0 32rpx;
  overflow: hidden;
  border-radius: 16rpx;
  position: relative;
  padding: 54rpx 30rpx 40rpx;
  overflow: hidden;
  background-color: #fff;

  .order-item-icon {
    width: 100rpx;
    height: 40rpx;
    background-color: #dbebff;
    color: #0366ff; // 使用具体颜色替代变量
    border-radius: 8rpx;
    margin-right: 10rpx;
  }

  .order-item-level {
    width: 100rpx;
    height: 44rpx;
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 24rpx;
    border-bottom-right-radius: 10rpx;

    image {
      width: 100%;
    }

    .order-item-level-title {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
    }
  }

  .order-item-tag {
    width: 160rpx;
    height: 50rpx;
    transform: rotate(40deg);
    margin-top: -60rpx;
    margin-right: -60rpx;
    font-family: PingFangSC-Bold;
  }
}
.fbc{display:flex;justify-content:space-between;align-items:center;}
.fbe{display:flex;justify-content:space-between;align-items:flex-end;}
.fec{display:flex;justify-content:flex-end;align-items:center;}
.fcc{display:flex;justify-content:center;align-items:center;}
.fc{display:flex;align-items:center;}
.fb{display:flex;justify-content:space-between;}
</style>
