<!-- 申领详情组件（只读） -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <text class="detail-title">申领详情</text>
      <!-- <view class="status-tag" :class="getStatusClass(orderDetail?.status)">
        {{ getStatusText(orderDetail?.status) }}
      </view> -->
    </view>

    <!-- 申领详情信息 -->
    <view class="info-section">
      <ItemLine
        label="申领对象"
        labelWidth="172rpx"
        :content="orderDetail?.warehouseName || '-'"
      />

      <ItemLine
        label="申领类型"
        labelWidth="172rpx"
        :content="orderDetail?.flowTypeDesc || '-'"
      />

      <ItemLine
        label="申领货品数"
        labelWidth="172rpx"
        :content="`${orderDetail?.applyTotalQuantity || 0}`"
      />

      <!-- <ItemLine
        label="分配数量"
        labelWidth="172rpx"
        :content="`${orderDetail?.assignTotalQuantity || 0}`"
      />

      <ItemLine
        label="子工单数量"
        labelWidth="172rpx"
        :content="`${orderDetail?.childOrderQuantity || 0}`"
      /> -->

      <ItemLine
        label="期望到货日期"
        labelWidth="172rpx"
        :content="(orderDetail?.expectedDate && formatDate(orderDetail?.expectedDate, 'yyyy-MM-dd hh:mm')) || '-'"
      />

      <PhoneItemLine
        label="收货人"
        labelWidth="172rpx"
        :content="orderDetail?.receiver || '-'"
        :phone="orderDetail?.receiverPhone || ''"
      />

      <ItemLine
        label="收货人地址"
        labelWidth="172rpx"
        :content="orderDetail?.address || '-'"
        isSlot
        
      >
        <view class="address-content">
          {{ orderDetail?.address || '-' }}
        </view>
      </ItemLine>

      <ItemLine
        label="申领人"
        labelWidth="172rpx"
        :content="orderDetail?.creatorName || '-'"
      />

      <ItemLine
        label="申领服务站"
        labelWidth="172rpx"
        :content="orderDetail?.providerName || '-'"
      />

      <ItemLine
        label="申领时间"
        labelWidth="172rpx"
        :content="orderDetail?.createTimeDesc || '-'"
      />

      <!-- <ItemLine
        label="修改时间"
        labelWidth="172rpx"
        :content="orderDetail?.modifyTimeDesc || '-'"
        v-if="orderDetail?.modifyTimeDesc"
      />

      <ItemLine
        label="备注"
        labelWidth="172rpx"
        :content="orderDetail?.memo || '-'"
        isSlot
        :labelPosition="orderDetail?.memo?.length > 20 ? 'top' : 'left'"
        v-if="orderDetail?.memo"
      >
        <view class="memo-content">
          {{ orderDetail?.memo || '-' }}
        </view>
      </ItemLine> -->
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { FlowStatusEnum } from '../formDes.js'
import { formatDate } from '@/utils/index'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
})

// 定义emits
const emit = defineEmits<{
  openProgress: []
}>()

// 方法
const getStatusText = (status: string) => {
  return FlowStatusEnum[status]?.label || '未知状态'
}

const getStatusClass = (status: string) => {
  // 将状态key转换为CSS类名格式
  return status ? status.toLowerCase().replace(/_/g, '-') : 'unknown'
}

const openProgress = () => {
  emit('openProgress')
}

// 生命周期
onMounted(() => {
  // 组件挂载后的逻辑
})
</script>

<style lang="scss" scoped>
.title {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    line-height: 60rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10rpx;
      background-color: #007bff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 2px;
    }
  }
}

.info-section {
  margin: 20rpx 0;
}

.status-tag {
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 500;

  &.ready-apply {
    background-color: #e6f7ff;
    color: #1890ff;
  }

  &.in-apply {
    background-color: #f6ffed;
    color: #52c41a;
  }

  &.back {
    background-color: #fff2e8;
    color: #fa8c16;
  }

  &.finish {
    background-color: #f0f0f0;
    color: #666666;
  }

  &.close {
    background-color: #fff1f0;
    color: #f5222d;
  }

  &.ready-stock-out {
    background-color: #f9f0ff;
    color: #722ed1;
  }

  &.ready-receive {
    background-color: #e6fffb;
    color: #13c2c2;
  }

  &.unknown {
    background-color: #f0f0f0;
    color: #999;
  }
}

.address-content {
  color: #333;
  font-size: 28rpx;
  line-height: 40rpx;
  word-break: break-all;
}

.memo-content {
  color: #333;
  font-size: 28rpx;
  line-height: 40rpx;
  word-break: break-all;
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 20rpx 0;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.cont {
  width: 100%;
}
</style>
