<template>
  <view class="order">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
        @tap="goPage(item)"
      >
        <view class="order-item-level fcc">
          <image
            v-if="item.priorityLevel"
            :src="`${IMG_BASE_URL}/home/priorityLevel_icon_${item.priorityLevel}.png`"
          />
          <view class="order-item-level-title fcc">
            {{ keyToLabel(item.priorityLevel, OrderPriorityLevelList) }}
          </view>
        </view>
        <view class="totalScore" v-if="item.totalScore">
          <view class="score-circle">
            <view class="yu-text">预</view>
          </view>
          <view class="score-number">{{ item.totalScore }}</view>
        </view>
        <view class="fbc">
          <view class="fc" @tap.stop>
            <image class="order-item-icon" :src="`${IMG_BASE_URL}/orderNo.png`" />
            <view>
              <view class="order-item-orderNo fc">
                <view class="orderNo row-1">单号：{{ item.orderNo }}</view>
                <image
                  class="order-copy"
                  :src="`${IMG_BASE_URL}/copy.png`"
                  @tap="copyOrderNo(item.orderNo)"
                />
              </view>
            </view>
          </view>

          <view class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ OrderStatus[item.extStatus || item.status].label }}
          </view>
        </view>
        <template v-if="item.nextResponse && item.responseStatus">
          <view
            class="order-item-responseStatus"
            v-if="item.responseStatus === '超时'"
            style="margin-top: 4px; color: red"
          >
            响应时间：超时
            {{ item.nextResponse }}
          </view>

          <view class="order-item-responseStatus" v-else style="margin-top: 4px; color: green">
            响应时间：剩余{{ item.nextResponse }}
          </view>
        </template>
        <view class="order-item-pubtitle">{{ item.name || item.desc || '--' }}</view>
        <ItemLine label="事项类型" :content="item.typeName || item.matterType || '-'"></ItemLine>
        <ItemLine
          label="计划时间"
          :content="`${item.startTimeDesc} 至 ${item.endTimeDesc}`"
        ></ItemLine>
        <ItemLine label="事项描述" isSlot>
          <view class="event-des">{{ item.description || '-' }}</view>
        </ItemLine>
        <ItemLine label="服务站点" :content="item.providerName || '-'"></ItemLine>
        <view v-if="item.customerMatterFlag">
          <view class="line"></view>
          <ItemLine
            label="服务网点"
            :content="item.childCustomerName || item.customerName"
          ></ItemLine>
          <PhoneItemLine
            label="联系人"
            :content="item.contact"
            :phone="item.contactTel"
          ></PhoneItemLine>
        </view>
      </view>
    </template>
    <template v-else>
      <uv-empty text="暂无数据" mode="data"></uv-empty>
    </template>
  </view>
</template>

<script lang="ts" setup>
import { reactive, toRefs, computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { IMG_BASE_URL } from '@/utils/constants'
import {
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  KeyToLabel,
  OrderStatus,
} from '@/utils/enums'

interface OrderItem {
  id?: string
  orderNo: string
  priorityLevel?: string
  extStatus?: string
  status: string
  nextResponse?: string
  responseStatus?: string
  nextResponseTime?: number
  name?: string
  desc?: string
  typeName?: string
  matterType?: string
  startTimeDesc: string
  endTimeDesc: string
  description?: string
  providerName?: string
  customerMatterFlag?: boolean
  childCustomerName?: string
  customerName?: string
  contact?: string
  contactTel?: string
  totalScore?: number
}

// 定义props
const props = defineProps({
  list: {
    type: Array as () => OrderItem[],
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
})

// 时间间隔计算函数
const intervalTime = (startTime: number, endTime: number) => {
  // 计算时间差（毫秒）
  const diff = endTime - startTime

  // 计算天、小时、分钟
  const day = Math.floor(diff / (24 * 60 * 60 * 1000))
  const hour = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
  const minute = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000))

  return { day, hour, minute }
}

// 计算属性：处理列表数据
const newList = computed(() => {
  const processedList = [...props.list] as OrderItem[]
  processedList.forEach((v) => {
    let _arr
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

// 跳转到详情页
const goPage = (item: OrderItem) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-expect-error - options属性可能不存在
  const options = currentPage?.options || {}

  const query = {
    orderNo: item.orderNo,
    status: options.status || item.status,
    from: options.extStatus ? '' : props.from,
    extStatus:
      options?.extStatus || (props.from === 'participationorder' && item.status === 'FINISH') || '',
  }

  uni.navigateTo({
    url: `/pages-order/eventOrder/orderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}&extStatus=${query.extStatus}`,
  })
}

// 获取类型描述
const getTypeDesc = (type: string) => {
  if (type === 'inspection') return '【巡检】'
  else if (type === 'repair') return '【维修】'
  else return ''
}

// 标签转换
const keyToLabel = (k: string, a: any[]) => {
  return KeyToLabel(k, a)
}

// 拨打电话
const callphone = (phonenumber: string) => {
  uni.makePhoneCall({
    phoneNumber: phonenumber,
  })
}

// 工单tag的颜色
const orderTagStyle = (item: OrderItem) => {
  return {
    color: OrderStatus[item.extStatus || item.status].color,
    backgroundColor: OrderStatus[item.extStatus || item.status].tagBack,
  }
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
</script>

<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 16rpx;
  background-color: #fff;
  padding: 56rpx 32rpx 20rpx;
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
    padding: 0 8rpx;
    height: 48rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
  }

  .order-item-pubtitle {
    font-size: 30rpx;
    font-family: PingFangSC-Bold;
    font-weight: 500;
    color: #333333;
    padding-bottom: 8rpx;
  }

  .event-des {
    width: 350rpx;
    align-items: center;
    font-size: 28rpx;
    font-weight: 400;
    line-height: 48rpx;
    color: #333333;
    overflow: hidden; //超出的文本隐藏
    text-overflow: ellipsis; //溢出用省略号显示
    white-space: nowrap; //溢出不换行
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
    height: 1px;
    background-color: #f1f1f1;
    margin: 10rpx 0;
  }

  .line-engineer {
    height: 70rpx;

    .text-val-person {
      max-width: 390rpx;
      overflow: hidden; //超出的文本隐藏
      text-overflow: ellipsis; //溢出用省略号显示
      white-space: nowrap; //溢出不换行
    }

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
      line-height: 48rpx;
    }
  }
}

.order-copy {
  width: 28rpx;
  height: 28rpx;
  margin-left: 8rpx;
}

.order-item-responseStatus {
  text-align: right;
  font-size: 24rpx;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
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

.row-1 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.totalScore {
  position: absolute;
  right: 0rpx;
  top: 0rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: rgb(250,237,228);
  border-radius: 35rpx;
  padding: 4rpx;
  padding-right: 12rpx;

  .score-circle {
    width: 40rpx;
    height: 40rpx;
    border: 3rpx solid rgb(238,124,51);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgb(250,237,228);

    .yu-text {
      font-size: 28rpx;
      font-weight: 600;
      color: rgb(238,124,51);
    }
  }

  .score-number {
    font-size: 32rpx;
    font-weight: 600;
    color: rgb(238,124,51);
  }
}
</style>
