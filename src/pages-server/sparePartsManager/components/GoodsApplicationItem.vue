<!-- 货品申领单列表 -->
<template>
  <view class="order">
    <view class="order-item" @tap="goPage(item)">
      <view class="fbc" style="margin-bottom: 15rpx">
        <view class="fc" @tap.stop>
          <view>
            <view class="order-item-orderNo fc">
              <view class="orderNo row-1">单号：{{ item.orderNo }}</view>
              <image
                class="order-copy"
                :src="`${IMG_BASE_URL}/copy.png`"
                alt=""
                @tap="copyOrderNo(item.orderNo)"
              />
            </view>
          </view>
        </view>
        <view class="order-item-tag fcc" :style="orderTagStyle(item)">
          {{ item.flowStatusDesc || getStatusLabel(item.flowStatus) }}
        </view>
      </view>
      <view class="line" />
      <ItemLine labelWidth="140rpx" label="申领对象" :content="item.warehouseName" />
      <ItemLine labelWidth="140rpx" label="申领类型" :content="item.flowTypeDesc" />
      <ItemLine labelWidth="140rpx" label="申领数" :content="item.applyTotalQuantity" />
      <ItemLine labelWidth="140rpx" label="分配数" :content="item.assignTotalQuantity" />
      <ItemLine labelWidth="140rpx" label="子工单数" :content="item.childOrderQuantity" />
      <ItemLine labelWidth="140rpx" label="收货人" :content="item.receiver" />
      <ItemLine labelWidth="140rpx" label="申领时间" :content="item.createTimeDesc" />
      <view class="line" />
      <PhoneItemLine
        labelWidth="140rpx"
        label="申领人"
        :content="item.creatorName"
        :phone="item.receiverPhone || ''"
      />
      <ItemLine labelWidth="140rpx" label="服务站" :content="item.providerName" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { copyToClipboard } from '@/utils/index'

// 定义props
const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: '',
  },
  from: {
    type: String,
    default: '',
  },
  goto: {
    default: '',
  },
  warehouseId: {
    type: String,
    default: '',
  },
})

// 计算属性 - 直接使用 item
const item = computed(() => {
  console.log('GoodsApplicationItem item.value', props.item)
  return props.item
})

// 方法
const goPage = (item) => {
  // 构建URL参数
  const params = []

  if (item.orderNo) {
    params.push(`orderNo=${encodeURIComponent(item.orderNo)}`)
  }

  if (item.flowStatus) {
    params.push(`status=${encodeURIComponent(item.flowStatus)}`)
  }

  if (props.from) {
    params.push(`from=${encodeURIComponent(props.from)}`)
  }

  // 如果有warehouseId，添加到URL参数中
  if (props.warehouseId) {
    params.push(`warehouseId=${encodeURIComponent(props.warehouseId)}`)
  }

  const queryString = params.length > 0 ? `?${params.join('&')}` : ''

  uni.navigateTo({
    url: `/pages-server/sparePartsManager/${props.goto || 'goodsApplyDetail'}${queryString}`,
  })
}

// 获取状态标签
const getStatusLabel = (status) => {
  const statusMap = {
    READY_APPLY: '待申领',
    IN_APPLY: '申领中',
    BACK: '已退回',
    FINISH: '已完成',
    CLOSE: '已关单',
  }
  return statusMap[status] || status || '--'
}

// 工单tag的颜色
const orderTagStyle = (item) => {
  const statusConfig = {
    READY_APPLY: { color: '#1890ff', tagBack: '#e6f7ff' },
    IN_APPLY: { color: '#52c41a', tagBack: '#f6ffed' },
    BACK: { color: '#fa8c16', tagBack: '#fff2e8' },
    FINISH: { color: '#0EACA1', tagBack: '#E7F5F4' },
    CLOSE: { color: '#f5222d', tagBack: '#fff1f0' },
  }

  const config = statusConfig[item.flowStatus] || { color: '#666666', tagBack: '#F1F1F1' }
  return {
    color: config.color,
    backgroundColor: config.tagBack,
  }
}

// 复制单号
const copyOrderNo = (orderNo) => {
  copyToClipboard(orderNo).then(() => {
    uni.showToast({
      title: '已复制该单号',
      icon: 'none',
    })
  })
}
</script>

<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 8rpx;
  background-color: #fff;
  padding: 28rpx 32rpx 30rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;

  .order-item-orderNo {
    font-size: 30rpx;
    font-weight: 600;
    color: #333333;
    white-space: nowrap;

    .orderNo {
      max-width: 420rpx;
    }
  }

  .order-item-tag {
    width: 116rpx;
    height: 48rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
  }

  .line {
    width: 100%;
    height: 1rpx;
    background-color: #f1f1f1;
    margin: 16rpx 0;
  }
}

.order-copy {
  width: 28rpx;
  height: 28rpx;
  margin-left: 8rpx;
}

.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.row-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
