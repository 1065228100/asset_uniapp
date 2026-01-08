<template>
  <view class="order">
    <template v-if="item">
      <view
        class="order-item"
        @tap="goPage(item)"
      >
        <view class="order-item-level fcc">
          <image
            v-if="item?.priorityLevel"
            :src="`${IMG_BASE_URL}/home/priorityLevel_icon_${item?.priorityLevel}.png`"
          />
          <view class="order-item-level-title fcc">
            {{ keyToLabel(item?.priorityLevel, OrderPriorityLevelList) }}
          </view>
        </view>
        <view class="totalScore" v-if="item?.totalScore">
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
                <view class="orderNo row-1">单号：{{ item?.orderNo }}</view>
                <image
                  class="order-copy"
                  :src="`${IMG_BASE_URL}/copy.png`"
                  @tap="copyOrderNo(item?.orderNo)"
                />
              </view>
            </view>
          </view>

          <view class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ OrderStatus[item?.extStatus || item?.status]?.label }}
          </view>
        </view>
        <template v-if="item?.nextResponse && item?.responseStatus">
          <view
            class="order-item-responseStatus timeout"
            v-if="item?.responseStatus === '超时'"
          >
            响应时间：超时
            {{ item?.nextResponse }}
          </view>

          <view class="order-item-responseStatus normal" v-else>
            响应时间：剩余{{ item?.nextResponse }}
          </view>
        </template>
        <view class="line"></view>
        <view class="order-item-pubtitle">{{ item?.name || item?.desc || '--' }}</view>
        <ItemLine label="事项类型" :content="item?.typeName || item?.matterType || '-'"></ItemLine>
        <ItemLine
          label="计划时间"
          :content="`${item?.startTimeDesc} 至 ${item?.endTimeDesc}`"
        ></ItemLine>
        <ItemLine label="事项描述" isSlot>
          <view class="event-des">{{ item?.description || '-' }}</view>
        </ItemLine>
        <ItemLine label="服务站点" :content="item?.providerName || '-'"></ItemLine>
        <view v-if="item?.customerMatterFlag" class="line"></view>
        <view v-if="item?.customerMatterFlag">
          <ItemLine
            label="服务网点"
            :content="item?.childCustomerName || item?.customerName"
          ></ItemLine>
          <PhoneItemLine
            label="联系人"
            :content="item?.contact"
            :phone="item?.contactTel"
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
import { isEmpty } from '@/utils/index'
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

// 计算属性：处理单个工单数据
const item = computed(() => {
  if (!props.list || props.list.length === 0) return null
  const currentItem = Object.assign({}, props.list[0]) as OrderItem

  // 处理响应时间
  if (currentItem.nextResponseTime) {
    let _arr: { day: number; hour: number; minute: number }
    if (currentItem.responseStatus === '超时') {
      _arr = intervalTime(currentItem.nextResponseTime || 0, Date.now())
    } else {
      _arr = intervalTime(Date.now(), currentItem.nextResponseTime || 0)
    }
    let { day, hour, minute } = _arr
    day = Math.abs(day)
    hour = Math.abs(hour)
    minute = Math.abs(minute)
    if (day && hour) {
      currentItem.nextResponse = `${day}天${hour}小时`
    } else if (day) {
      currentItem.nextResponse = `${day}天`
    } else if (hour && minute) {
      currentItem.nextResponse = `${hour}小时${minute}分钟`
    } else if (hour) {
      currentItem.nextResponse = `${hour}小时`
    } else {
      currentItem.nextResponse = `${minute}分钟`
    }
  }

  return currentItem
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
@import '@/uni.scss';

.order-item {
  margin: 0 $spacing-lg;
  overflow: hidden;
  border-radius: $radius-xl;
  background-color: $color-bg-primary;
  padding: $spacing-2xl + $spacing-sm $spacing-lg $spacing-md;
  margin-bottom: $spacing-lg;
  position: relative;
  box-shadow: $shadow-sm;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    transform: translateY(-2rpx);
    box-shadow: $shadow-md;
  }

  .order-item-level {
    width: 100rpx;
    height: 48rpx;
    color: $uni-text-color-inverse;
    position: absolute;
    top: 0;
    left: 0;
    font-size: $font-sm;
    font-weight: 500;
    border-bottom-right-radius: $radius-sm;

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

  .order-item-icon {
    width: 44rpx;
    height: 44rpx;
    margin-right: $spacing-sm;
  }

  .order-item-orderNo {
    font-size: $font-lg;
    font-weight: 600;
    color: $color-text-primary;
    white-space: nowrap;
    line-height: 1.4;

    .orderNo {
      max-width: 420rpx;
    }
  }

  .order-item-tag {
    padding: 0 $spacing-sm;
    height: 48rpx;
    border-radius: $radius-xs;
    font-size: $font-md;
    font-weight: 600;
    min-width: 80rpx;
    text-align: center;
  }

  .order-item-pubtitle {
    font-size: $font-lg;
    font-family: PingFangSC-Bold;
    font-weight: 500;
    color: $color-text-primary;
    padding-bottom: $spacing-xs;
    margin-top: $spacing-sm;
    line-height: 1.4;
  }

  .event-des {
    width: 350rpx;
    align-items: center;
    font-size: $font-md;
    font-weight: 400;
    line-height: 1.5;
    color: $color-text-primary;
    overflow: hidden; //超出的文本隐藏
    text-overflow: ellipsis; //溢出用省略号显示
    white-space: nowrap; //溢出不换行
  }

  .order-item-line {
    padding: $spacing-xs 0;
    display: flex;
    padding-top: $spacing-sm;

    .line-label {
      width: 112rpx;
      padding-right: $spacing-md;
      font-size: $font-md;
      font-weight: 400;
      color: $color-text-tertiary;
    }

    .line-content {
      flex: 1;
      font-size: $font-md;
      font-weight: 400;
      color: $color-text-primary;
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background-color: $color-border-light;
    margin: $spacing-sm 0;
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
      font-size: $font-sm;
      font-weight: 400;
      color: $color-text-primary;
    }

    .line-engineer-tell {
      width: 160rpx;
      height: 70rpx;
      color: $color-primary;
      line-height: 1.5;
    }
  }
}

.order-copy {
  width: 32rpx;
  height: 32rpx;
  margin-left: $spacing-xs;
  transition: transform 0.2s ease;

  &:active {
    transform: scale(0.9);
  }
}

.order-item-responseStatus {
  text-align: right;
  font-size: $font-sm;
  font-weight: 500;
  line-height: 1.3;
  margin-top: $spacing-xs;

  &.timeout {
    color: #ff4757;
  }

  &.normal {
    color: #2ed573;
  }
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
</style>
