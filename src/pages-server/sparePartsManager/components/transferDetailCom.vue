<!-- 移交详情组件（只读） -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <text class="detail-title">移交详情</text>
    </view>

    <!-- 移交详情信息 -->
    <view class="info-section">
      <ItemLine
        label="移交类型"
        labelWidth="172rpx"
        :content="orderDetail?.flowTypeDesc || '-'"
      />

      <PhoneItemLine
        label="移交对象"
        labelWidth="172rpx"
        :content="getTransferTarget(orderDetail)"
        :phone="getContactPhone(orderDetail)"
        :showPhone="showContactLink(orderDetail)"
      />

      <ItemLine
        label="服务站机构"
        labelWidth="172rpx"
        :content="getServiceStation(orderDetail)"
      />

      <ItemLine
        label="移交数量"
        labelWidth="172rpx"
        :content="`${orderDetail?.equipmentQuantity || 0}`"
      />

      <ItemLine
        label="移交备注"
        labelWidth="172rpx"
        :content="orderDetail?.memo || '-'"
        isSlot
        :labelPosition="orderDetail?.memo?.length > 20 ? 'top' : 'left'"
      >
        <view class="memo-content">
          {{ orderDetail?.memo || '-' }}
        </view>
      </ItemLine>

      <!-- 移交照片 -->
      <ImageItemLine
        label="移交照片"
        labelWidth="172rpx"
        :imgs="orderDetail?.transferFileUrls || []"
        :isUrls="true"
      />

      <PhoneItemLine
        label="移交人"
        labelWidth="172rpx"
        :content="orderDetail?.creatorName || '-'"
        :phone="orderDetail?.creatorContactTel || ''"
      />

      <ItemLine
        label="服务站机构"
        labelWidth="172rpx"
        :content="orderDetail?.creatorProviderName || '-'"
      />

      <ItemLine
        label="时间"
        labelWidth="172rpx"
        :content="orderDetail?.createTimeDesc || '-'"
      />
    </view>
  </view>
</template>

<script lang="ts" setup>
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
}

withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
})

// 定义emits
defineEmits<{
  openProgress: []
}>()

// 获取移交对象
const getTransferTarget = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserName || '-'
  } else if (item?.flowType === 'WAREHOUSE_ACCEPT') {
    return item.warehouseName || '-'
  }
  return item?.receiver || '-'
}

// 获取服务站机构
const getServiceStation = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.userProviderName || '-'
  } else if (item?.flowType === 'WAREHOUSE_ACCEPT') {
    return item.providerName || '-'
  }
  return item?.providerName || '-'
}

// 是否显示联系链接
const showContactLink = (item: any) => {
  return item?.flowType === 'PERSONAL_ACCEPT' && item.receiveUserContactTel
}

// 获取联系电话
const getContactPhone = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserContactTel || ''
  }
  return item?.receiveUserContactTel || ''
}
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
