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
              <text class="orderNo row-1">{{ item.orderNo }}</text>
              <image class="order-copy" :src="`${IMG_BASE_URL}/copy.png`" />
            </view>
          </view>
        </view>
        <!-- 单号 -->
        <template v-if="item.nextResponse && item.responseStatus">
          <view
            :class="[
              'status-message',
              {
                'text-red': item.responseStatus === '超时',
                'text-green': item.responseStatus !== '超时',
              },
            ]"
          >
            响应时间：{{
              item.responseStatus === '超时'
                ? `超时${item.nextResponse}`
                : `剩余${item.nextResponse}`
            }}
          </view>
        </template>
        <view class="fbc" style="margin-top: 10rpx">
          <view>
            <text class="order-item-pubtitle">
              {{ fliterCustomerName(item.childCustomerName) }}
            </text>
          </view>
          <!--客户商查询状态 -->
          <text v-if="customerQueryFlag" class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ maintenanceServicesOrderStatus[item.customerOrderStatus]?.label || '--' }}
          </text>
          <!--服务商查询状态 -->
          <text v-else class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ OrderStatus[item.status]?.label || '--' }}
          </text>
        </view>
      </view>
    </template>
    <template v-else>
      <uv-empty text="暂无数据" mode="data"></uv-empty>
    </template>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { intervalTime } from '@/utils/index'
import { OrderStatus, maintenanceServicesOrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'DetailOrderItem',
})

// 定义接口类型
interface OrderItem {
  id?: string
  orderNo: string
  status: string
  customerOrderStatus?: string
  childCustomerName?: string
  nextResponseTime?: number
  responseStatus?: string
  nextResponse?: string
  [key: string]: any
}

interface Props {
  list: OrderItem[]
  customerQueryFlag?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  list: () => [],
  customerQueryFlag: false,
})

// 计算属性：处理列表数据
const newList = computed(() => {
  const processedList = [...props.list]
  processedList.forEach((v) => {
    let _arr: { day: number; hour: number; minute: number }
    if (v.responseStatus === '超时') {
      _arr = intervalTime(v.nextResponseTime || 0, Date.now())
    } else {
      _arr = intervalTime(Date.now(), v.nextResponseTime || 0)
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
  if (!customerName) return '--'
  // 返回截取括号：（之前的内容
  const index = customerName.indexOf('(')
  if (index === -1) {
    return customerName
  }
  return customerName.substring(0, index)
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  uni.setClipboardData({
    data: orderNo,
    success: () => {
      uni.showToast({
        title: '已复制该单号',
        icon: 'none',
      })
    },
  })
}

/**
 * 跳转页面函数
 * 根据当前上下文和项目信息决定跳转到哪个页面
 *
 * @param {OrderItem} item - 包含订单信息的对象
 */
const goPage = (item: OrderItem) => {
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
    // 如果 customerQueryFlag 为真，跳转到巡检工单详情页面
    uni.navigateTo({
      url: `/pages-server/inspection/inspectionWorkOrderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
    })
  } else {
    // 如果 customerQueryFlag 为假，跳转到巡检订单详情页面
    uni.navigateTo({
      url: `/pages/order/inspection/orderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
    })
  }
}

/**
 * 根据订单状态返回相应的样式对象
 * 此函数用于动态确定订单标签的样式，基于不同的查询场景（客户查询标志）
 * @param {OrderItem} item - 订单项，包含订单状态信息
 * @returns {Object} 包含颜色和背景色属性的样式对象
 */
const orderTagStyle = (item: OrderItem) => {
  // 客户商查询
  if (props.customerQueryFlag) {
    const status = maintenanceServicesOrderStatus[item.customerOrderStatus || '']
    return {
      color: status?.color || '#333333',
      backgroundColor: status?.tagBack || '#f1f1f1',
    }
  }
  const status = OrderStatus[item.status]
  return {
    color: status?.color || '#333333',
    backgroundColor: status?.tagBack || '#f1f1f1',
  }
}
</script>
<style lang="scss" scoped>
.order-item {
  overflow: hidden;
  border-radius: 16rpx;
  background-color: #f6f7f9;
  padding: 32rpx;
  margin-bottom: 30rpx;
  border-radius: 8rpx;
  position: relative;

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

.status-message {
  margin: 6rpx 0;
  text-align: right;
  font-size: 24rpx;
}

.text-red {
  color: red;
}

.text-green {
  color: green;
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
