<!-- 货品移交单列表 -->
<template>
  <view class="order">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.orderNo || '')"
        @tap="goPage(item)"
      >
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
        <ItemLine labelWidth="140rpx" label="移交类型" :content="item.flowTypeDesc" />
        <PhoneItemLine
          labelWidth="140rpx"
          label="移交对象"
          :content="getTransferTarget(item)"
          :phone="getContactPhone(item)"
          :showPhone="showContactLink(item)"
        />
        <ItemLine labelWidth="140rpx" label="服务站机构" :content="getServiceStation(item)" />
        <ItemLine labelWidth="140rpx" label="移交数量" :content="item.equipmentQuantity" />
        <ItemLine labelWidth="140rpx" label="移交备注" :content="item.memo || '-'" />
        <view class="line" />
        <PhoneItemLine
          labelWidth="140rpx"
          label="移交人"
          :content="item.creatorName"
          :phone="item.creatorContactTel || ''"
        />
        <ItemLine labelWidth="140rpx" label="服务站机构" :content="item.creatorProviderName" />
      </view>
    </template>
    <template v-else>
      <uv-empty description="暂无数据" />
    </template>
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
  list: {
    type: Array,
    default: () => [],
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

// 计算属性
const newList = computed(() => {
  console.log('GoodsApplicationItem newList.value', props.list)
  return props.list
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
const getStatusLabel = (status: any) => {
  const statusMap = {
    READY_CONFIRM: '待确认',
    FINISH: '已完成',
    CLOSE: '已关单',
  }
  return statusMap[status] || status || '--'
}

// 获取移交对象
const getTransferTarget = (item: any) => {
  if (item.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserName || '-'
  } else if (item.flowType === 'WAREHOUSE_ACCEPT') {
    return item.warehouseName || '-'
  }
  return '-'
}

// 获取服务站机构
const getServiceStation = (item: any) => {
  if (item.flowType === 'PERSONAL_ACCEPT') {
    return item.userProviderName || '-'
  } else if (item.flowType === 'WAREHOUSE_ACCEPT') {
    return item.providerName
  }
  return '-'
}

// 是否显示联系链接
const showContactLink = (item: any) => {
  return item.flowType === 'PERSONAL_ACCEPT' && item.receiveUserContactTel
}

// 获取联系电话
const getContactPhone = (item: any) => {
  if (item.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserContactTel || ''
  }
  return ''
}

// 工单tag的颜色
const orderTagStyle = (item: any) => {
  const statusConfig = {
    READY_CONFIRM: { color: '#1890ff', tagBack: '#e6f7ff' },
    FINISH: { color: '#52c41a', tagBack: '#f6ffed' },
    CLOSE: { color: '#f5222d', tagBack: '#fff1f0' },
  }

  const config = statusConfig[item.flowStatus] || { color: '#666666', tagBack: '#F1F1F1' }
  return {
    color: config.color,
    backgroundColor: config.tagBack,
  }
}

// 复制单号
const copyOrderNo = (orderNo: any) => {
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
