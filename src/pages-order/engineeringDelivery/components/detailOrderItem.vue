<template>
  <view class="order">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
        @click="goPage(item)"
      >
        <view class="order-item-level fcc">
          <template v-if="item.priorityLevel">
            <image :src="`${IMG_BASE_URL}/home/priorityLevel_icon_${item.priorityLevel}.png`" />
          </template>
          <text class="order-item-level-title fcc">
            {{ keyToLabel(item.priorityLevel, OrderPriorityLevelList) }}
          </text>
        </view>
        <view class="fbc">
          <view>
            <view class="order-item-orderNo fc" @click.stop="copyOrderNo(item.orderNo)">
              工程单号：
              <text class="orderNo row-1">{{ item.orderNo }}</text>
              <image class="order-copy" :src="`${IMG_BASE_URL}/copy.png`" alt="" />
            </view>
          </view>
          <text class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ OrderStatus[item.status].label }}
          </text>
        </view>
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

        <ItemLine
          label="阶段事项"
          :isRows2="true"
          :content="`${item.stageName}-${item.taskTypeName}`"
        ></ItemLine>
        <ItemLine label="优先级" :isRows2="true" :content="item.priorityLevelDesc"></ItemLine>
        <ItemLine label="描述" :isRows2="true" :content="item.description"></ItemLine>
        <view class="line" v-if="item.engineerNames"></view>
        <PhoneItemLine
          v-if="item.engineerNames"
          label="工程师"
          :content="item.engineerNames"
          :phone="item.engineerList[0].phone"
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
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { intervalTime, copyToClipboard } from '@/utils'
import { OrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'
import {
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  KeyToLabel,
} from '@/businessCom/order/engineering/formdescEng.js'

// 定义组件名称
defineOptions({
  name: 'DetailOrderItem',
})

// 定义接口类型
interface EngineerItem {
  phone: string
  [key: string]: any
}

interface OrderItem {
  id?: string
  orderNo: string
  status: string
  priorityLevel?: string
  priorityLevelDesc?: string
  stageName?: string
  taskTypeName?: string
  description?: string
  engineerNames?: string
  engineerList: EngineerItem[]
  nextResponseTime?: string
  responseStatus?: string
  nextResponse?: string
  [key: string]: any
}

interface Props {
  list: OrderItem[]
}

const props = withDefaults(defineProps<Props>(), {
  list: () => [],
})

// 计算属性：处理列表数据
const newList = computed(() => {
  const processedList = [...props.list]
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

// 跳转页面
const goPage = (item: OrderItem) => {
  const query = {
    orderNo: item.orderNo,
    status: item.status,
    from: ['FINISH', 'CLOSE'].includes(item.status) ? '' : 'allOrder',
  }
  uni.setStorageSync('engineeringOrderDetail', JSON.stringify(item))
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/orderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
  })
}

// 工单tag的颜色
const orderTagStyle = (item: OrderItem) => {
  return {
    color: OrderStatus[item.status].color,
    backgroundColor: OrderStatus[item.status].tagBack,
  }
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

// 键值转换标签
const keyToLabel = (k: string, a: any[]) => {
  return KeyToLabel(k, a)
}
</script>

<style lang="scss" scoped>
.order-item {
  overflow: hidden;
  border-radius: 6rpx;
  background-color: #f6f7f9;
  padding: 32rpx;
  padding-top: 56rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;
  border-radius: 8rpx;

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
      height: 100%;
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

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 16rpx 0;
}

.status-message {
  margin: 3rpx 0;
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
</style>
