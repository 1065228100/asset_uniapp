<template>
  <view class="order">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
        @tap="goPage(item)"
      >
        <!-- 单号 -->
        <view class="fbc">
          <view>
            <view class="order-item-orderNo fc" @tap.stop="copyOrderNo(item.orderNo)">
              巡检单号：
              <view class="orderNo row-1">{{ item.orderNo }}</view>
              <image class="order-copy" :src="`${IMG_BASE_URL}/copy.png`" alt="" />
            </view>
          </view>
        </view>
        <!-- 单号 -->
        <template v-if="item.nextResponse && item.responseStatus">
          <view class="response-time">
            <view v-if="item.responseStatus === '超时'" class="timeout-message">
              响应时间：超时 {{ item.nextResponse }}
            </view>
            <view v-else class="remaining-message">响应时间：剩余{{ item.nextResponse }}</view>
          </view>
        </template>
        <view class="fbc" style="margin-top: 10rpx">
          <view>
            <view class="order-item-pubtitle">
              {{ fliterCustomerName(item.childCustomerName) }}
            </view>
          </view>
          <!--客户商查询状态 -->
          <view v-if="customerQueryFlag" class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ maintenanceServicesOrderStatus[item.customerOrderStatus].label }}
          </view>
          <!--服务商查询状态 -->
          <view v-else class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ OrderStatus[item.status].label }}
          </view>
        </view>
      </view>
    </template>
    <template v-else>
      <uv-empty description="暂无数据" />
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { intervalTime, copyToClipboard } from '@/utils/index'
import { OrderStatus, maintenanceServicesOrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'DetailOrderItem',
})

// 定义props
const props = defineProps({
  list: {
    type: Array,
    default: () => [],
  },
  customerQueryFlag: {
    type: Boolean,
    default: false,
  },
})

// 计算属性
const newList = computed(() => {
  const processedList = [...props.list] as any[]
  processedList.forEach((v) => {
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
      v.nextResponse = `${day}天${hour}小时`
    } else if (day) {
      v.nextResponse = `${day}天`
    } else if (hour && minute) {
      v.nextResponse = `${hour}小时${minute}分钟`
    } else if (hour) {
      v.nextResponse = `${hour}小时`
    } else {
      v.nextResponse = `${minute}分钟`
    }
  })
  return processedList
})

// 截取括号：（之前的内容
const fliterCustomerName = (customerName: string) => {
  if (!customerName) return ''
  // 返回截取括号：（之前的内容
  const index = customerName.indexOf('(')
  if (index === -1) {
    return customerName
  }
  return customerName.substring(0, index)
}
// 方法
const goPage = (item: any) => {
  // 获取当前页面的路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-expect-error - options属性可能不存在
  const options = currentPage?.options || {}

  // 构造查询参数对象
  const query = {
    orderNo: item.orderNo,
    status: item.status || options.status,
    from: ['FINISH', 'CLOSE'].includes(item.status) ? '' : 'allOrder',
  }

  // 根据 customerQueryFlag 的值决定跳转逻辑
  if (props.customerQueryFlag) {
    // 如果 customerQueryFlag 为真，跳转到 'InspectionWorkOrderDetail' 页面
    return uni.navigateTo({
      url: `/pages-order/inspectionOrder/workOrderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
    })
  }

  // 如果 customerQueryFlag 为假，跳转到 'InspectionOrderDetail' 页面
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/orderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
  })
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  copyToClipboard(orderNo).then(() => {
    uni.showToast({
      title: '已复制该单号',
      icon: 'none',
    })
  })
}

// 工单tag的颜色
const orderTagStyle = (item: any) => {
  // 客户商查询
  if (props.customerQueryFlag) {
    return {
      color: maintenanceServicesOrderStatus[item.customerOrderStatus].color,
      backgroundColor: maintenanceServicesOrderStatus[item.customerOrderStatus].tagBack,
    }
  }
  return {
    color: OrderStatus[item.status].color,
    backgroundColor: OrderStatus[item.status].tagBack,
  }
}
</script>
<style lang="scss" scoped>
.order-item {
  overflow: hidden;
  border-radius: 6rpx;
  background-color: #f6f7f9;
  padding: 32rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;
  border-radius: 8rpx;

  .order-item-tag {
    width: 116rpx;
    height: 48rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
  }

  .order-item-pubtitle {
    font-size: 32rpx;
    font-family: PingFangSC-Medium;
    color: #333333;
    padding: 8rpx 0;
  }

  .response-time {
    margin: 3rpx 0;
    text-align: right;
    font-size: 24rpx;
  }

  .timeout-message {
    color: red;
  }

  .remaining-message {
    color: green;
  }
}

.order-item-orderNo {
  font-size: 30rpx;
  font-family: PingFangSC-Bold;
  color: #333333;
  white-space: nowrap;

  .orderNo {
    letter-spacing: -1px;
  }

  .order-copy {
    width: 28rpx;
    height: 28rpx;
    margin-left: 8rpx;
  }
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}

.row-1 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}
</style>
