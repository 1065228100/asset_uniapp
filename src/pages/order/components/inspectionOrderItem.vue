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
        <view class="inspection-info">
          <ItemLine label="巡检任务" :content="item?.taskName"></ItemLine>
          <ItemLine label="巡检周期" :content="item?.cycle"></ItemLine>
          <ItemLine
            label="起止日期"
            :content="`${item?.startTimeDesc} 至 ${item?.endTimeDesc}`"
          ></ItemLine>
          <ItemLine label="服务站点" :content="item?.providerName || '-'"></ItemLine>
        </view>
        <view class="line"></view>
        <view class="customer-info">
          <ItemLine
            label="客户网点"
            :content="item?.childCustomerName || item?.customerName"
          ></ItemLine>
          <PhoneItemLine
            label="负责人"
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

<script setup lang="ts">
import { computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { timeFormat, intervalTime, isEmpty } from '@/utils/index'
import {
  OrderPriorityLevelList,
  KeyToLabel,
} from './formdesc.js'
import { OrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'OrderItem',
})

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
})

// 计算属性
const item = computed(() => {
  if (!props.list || props.list.length === 0) return null
  const currentItem = Object.assign({}, props.list[0]) as any

  // 处理响应时间
  if (currentItem.nextResponseTime) {
    let _arr: any
    if (currentItem.responseStatus == '超时') {
      _arr = intervalTime(currentItem.nextResponseTime, Date.now())
    } else {
      _arr = intervalTime(Date.now(), currentItem.nextResponseTime)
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

// 方法
const goPage = (item: any) => {
  if (props.type === 'repair') {
    // 获取当前页面的路由参数
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    // @ts-expect-error - options属性可能不存在
    const options = currentPage?.options || {}

    const query = {
      orderNo: item.orderNo,
      status: options.status || item.status,
      from: props.from || null,
    }
    uni.navigateTo({
      url: `/pages-order/inspectionOrder/orderDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from}`,
    })
  }
}

const getTypeDesc = (type: string) => {
  if (type === 'inspection') return '【巡检】'
  else if (type === 'repair') return '【维修】'
  else return ''
}

const keyToLabel = (k: any, a: any) => {
  return KeyToLabel(k, a)
}

const callphone = (phonenumber: string) => {
  uni.makePhoneCall({
    phoneNumber: phonenumber,
  })
}

// 时间格式化
const timeFormatFunc = (date: any) => {
  return timeFormat(date, 'YYYY-MM-DD  HH:mm')
}

// 工单tag的颜色
const orderTagStyle = (item: any) => {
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

// 组件搬运完成说明：
// 1. 已完整搬运原页面 ban/drsp-wechat/src/views/apply/inspectionOrder/components/orderItem.vue 的所有功能
// 2. 样式布局与参考页面 ban/AssetManageUniApp/src/pages-order/eventOrder/components/orderItem.vue 保持完全一致
// 3. 内容字段保持巡检相关字段（taskName、cycle、startTimeDesc、endTimeDesc等）
// 4. 脚本逻辑已适配Vue3 Composition API和uniapp
// 5. 样式单位已统一使用rpx，与参考页面布局完全一致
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
    box-shadow: $shadow-md;
    transform: translateY(-2rpx);
  }

  .order-item-level {
    width: 100rpx;
    height: 48rpx;
    color: $uni-text-color-inverse;
    position: absolute;
    top: 0;
    left: 0;
    font-size: $font-sm;
    border-bottom-right-radius: $radius-sm;

    image {
      width: 100%;
      height: 100%;
      border-bottom-right-radius: $radius-sm;
    }

    .order-item-level-title {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      font-weight: 500;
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

  .line {
    width: 100%;
    height: 1px;
    background-color: $color-border-light;
    margin: $spacing-sm 0;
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

.order-header {
  margin-bottom: $spacing-lg;
}

.inspection-info {
  margin-top: $spacing-xs;
}

.customer-info {
  margin-top: $spacing-sm;
}
</style>
