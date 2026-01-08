<!-- 备件列表 -->
<template>
  <view class="order">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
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
              <template v-if="item.nextResponse && item.responseStatus">
                <view v-if="item.responseStatus == '超时'" style="margin-top: 4rpx; color: red">
                  响应时间：超时
                  {{ item.nextResponse }}
                </view>
                <view v-else style="margin-top: 4rpx">响应时间：剩余{{ item.nextResponse }}</view>
              </template>
            </view>
          </view>
          <view class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ getStatusLabel(item.status) }}
          </view>
        </view>
        <view class="line" />
        <ItemLine
          labelWidth="172.5rpx"
          label="目标机构网点"
          :content="item.customerName || item.childCustomerName"
        />
        <ItemLine labelWidth="172.5rpx" :isSlot="true" label="服务场景">
          <text class="service-scene-tag">{{ item.sceneName || '通用' }}</text>
        </ItemLine>
        <ItemLine labelWidth="172.5rpx" label="流转类型" :content="item.flowTypeDesc || '--'" />
        <ItemLine labelWidth="172.5rpx" :isSlot="true" label="分配/申领数">
          <text class="text-green">{{ item.assignQuantity || '0' }}</text>
          /
          <text class="text-red">{{ item.applyQuantity || '0' }}</text>
        </ItemLine>
        <ItemLine labelWidth="172.5rpx" label="申请服务商" :content="item.providerName" />
        <ItemLine
          labelWidth="172.5rpx"
          label="服务站点"
          :content="item.customerTenantName || item.customerName"
        />
        <view class="line" />
        <PhoneItemLine
          labelWidth="172.5rpx"
          :label="operateList(item.lastEventRecord?.type)"
          :content="item.lastEventRecord?.creatorUserInfo?.realName || ''"
          :phone="item.lastEventRecord?.creatorUserInfo?.phone || ''"
        ></PhoneItemLine>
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
import { timeFormat, intervalTime, copyToClipboard } from '@/utils/index'
import {
  OrderEvents,
  maintenanceServicesOrderStatus,
  sparePartFlowStatus,
  SparePartFlowEvents,
} from '@/utils/enums'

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
})

// 计算属性
const newList = computed(() => {
  console.log('props.list', props.list)
  props.list.forEach((v) => {
    let _arr
    if (v.responseStatus == '超时') {
      _arr = intervalTime(v.nextResponseTime, Date.now())
    } else {
      _arr = intervalTime(Date.now(), v.nextResponseTime)
    }
    let { day, hour, minute } = _arr
    day = Math.abs(day)
    hour = Math.abs(hour)
    minute = Math.abs(minute)
    if (day && hour) {
      return (v.nextResponse = `${day}天${hour}小时`)
    }
    if (day) {
      return (v.nextResponse = `${day}天`)
    } else if (hour && minute) {
      return (v.nextResponse = `${hour}小时${minute}分钟`)
    } else if (hour) {
      return (v.nextResponse = `${hour}小时`)
    } else {
      return (v.nextResponse = `${minute}分钟`)
    }
  })
  console.log('newList.value', props.list)
  return props.list
})

// 方法
const goPage = (item) => {
  uni.navigateTo({
    url: `/${props.goto || 'FlowOrderDetail'}`,
    success: (res) => {
      res.eventChannel.emit('orderData', {
        orderNo: item.orderNo,
        status: item.status,
        from: props.from || null,
      })
    },
  })
}

// 获取状态标签
const getStatusLabel = (status) => {
  return (
    sparePartFlowStatus[status]?.label ||
    maintenanceServicesOrderStatus[status]?.label ||
    status ||
    '--'
  )
}

// 工单tag的颜色
const orderTagStyle = (item) => {
  const statusConfig =
    sparePartFlowStatus[item.status] ||
    maintenanceServicesOrderStatus[item.customerOrderStatus] ||
    {}
  return {
    color: statusConfig.color || '#666666',
    backgroundColor: statusConfig.tagBack || '#F1F1F1',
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

// 操作按钮
const operateList = (type) => {
  return SparePartFlowEvents[type]?.label || OrderEvents[type]?.label || type || '--'
}
</script>

<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 8rpx;
  background-color: #fff;
  padding: 40rpx 32rpx 30rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;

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

  .order-item-icon {
    width: 40rpx;
    height: 40rpx;
    margin-right: 12rpx;
  }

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
  .service-scene-tag {
    background-color: #1890ff;
    color: #fff;
    padding: 2rpx 5rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
  }
  .order-item-pubtitle {
    padding-top: 30rpx;
    font-size: 30rpx;
    font-family: PingFangSC-Bold;
    font-weight: 500;
    padding-bottom: 8rpx;
  }

  .order-item-line {
    padding: 8rpx 0;
    display: flex;
    padding-top: 16rpx;

    .line-label {
      width: 112rpx;
      padding-right: 20rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #999999;
    }

    .line-content {
      flex: 1;
      font-size: 28rpx;
      font-weight: 400;
      color: #333333;
    }
  }

  .line {
    width: 100%;
    height: 1rpx;
    background-color: #f1f1f1;
    margin: 16rpx 0;
  }

  .line-engineer {
    height: 70rpx;

    .engineerList {
      flex: 1;
      display: flex;
      font-size: 24rpx;
      font-weight: 400;
      color: #333333;
    }

    .line-engineer-tell {
      width: 160rpx;
      height: 70rpx;
      color: #4080ff;
    }
  }
}

.order-copy {
  width: 28rpx;
  height: 28rpx;
  margin-left: 8rpx;
}

.text-red {
  color: #ff7509;
}
.text-green {
  color: green;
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
</style>
