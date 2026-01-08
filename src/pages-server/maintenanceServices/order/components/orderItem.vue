<template>
  <view class="order">
    <template v-if="list && list.length">
      <view
        class="order-item"
        v-for="(item, index) in list"
        :key="index + (item.id || '')"
        @tap="goPage(item)"
      >
        <view class="order-item-level fcc">
          <view class="priorityLevel_icon_">
            {{ item.sceneName }}
          </view>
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
            {{ OrderStatus[item.customerOrderStatus].label }}
          </view>
        </view>
        <view class="line"></view>
        <view class="order-item-pubtitle">{{ item.deviceName }}-{{ item.faultType }}</view>
        <ItemLine label="报修机构" :content="item.customerName || '-'"></ItemLine>
        <ItemLine
          label="报修时间"
          :content="item.createTime ? timeFormatLocal(item.createTime) : '-'"
        ></ItemLine>
        <ItemLine
          label="上门时间"
          :content="item.visitTime ? timeFormatLocal(item.visitTime) : '-'"
        ></ItemLine>
        <ItemLine label="服务商" :content="item.tenantName || '-'"></ItemLine>
        <ItemLine :isSlot="true" label="优先级" :content="item.tenantName || '-'">
          <template #isSlot>
            <view :style="`color: ${getColor(item.priorityLevelDesc)}; line-height: 48rpx`">
              {{ item.priorityLevelDesc }}
            </view>
          </template>
        </ItemLine>
        <view class="line"></view>

        <view class="line-engineer fbc">
          <ItemLine :isSlot="true" :label="operateList(item.lastEventRecord.type)">
            <template #isSlot>
              {{ item.lastEventRecord.creatorUserInfo.realName }}
            </template>

            <template #right>
              <view
                class="fc phone_link"
                style="line-height: 48rpx"
                @tap.stop="callphone(item?.lastEventRecord?.creatorUserInfo?.contactTel)"
              >
                <image
                  style="width: 24rpx; height: 24rpx"
                  :src="`${IMG_BASE_URL}/home/order_icon_phone.png`"
                />
                <text style="margin-left: 12rpx">联系Ta</text>
              </view>
            </template>
          </ItemLine>
        </view>
        <!-- 超时 -->
        <image
          class="timeout"
          v-if="![null, '', '正常', undefined].includes(item.responseStatus)"
          :src="`${IMG_BASE_URL}/apply/timeout.png`"
        />
      </view>
    </template>
    <template v-else-if="loading">
      <view style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page loading></uv-loading-page>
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
import { IMG_BASE_URL } from '@/utils/constants'
import {
  OrderEvents,
  OrderPriorityLevelList,
  KeyToLabel,
  maintenanceServicesOrderStatus,
} from '@/utils/enums.js'
import { timeFormat } from '@/utils/index'

interface OrderItem {
  id?: string
  orderNo: string
  sceneName?: string
  customerOrderStatus: string
  deviceName?: string
  faultType?: string
  customerName?: string
  createTime?: number | string
  visitTime?: number | string
  tenantName?: string
  priorityLevelDesc?: string
  responseStatus?: string
  lastEventRecord?: {
    type: string
    creatorUserInfo: {
      realName: string
      contactTel: string
    }
  }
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
  active: {
    type: String,
    default: '',
  },
})

// 响应式数据
const state = reactive({
  OrderPriorityLevelList,
  OrderStatus: maintenanceServicesOrderStatus,
  typeConfig: {
    repair: {
      name: 'MaintenanceServicesRepairOrderDetail',
      key: '【维修】',
    },
    inspection: {
      name: 'MaintenanceServicesInspectionOrderDetail',
      key: '【巡检】',
    },
    todoOrder: {
      name: 'MaintenanceServicesTodoOrderDetail',
      key: '【待办】',
    },
  },
})

// 计算属性：获取路由参数
const goTo = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-expect-error - options属性可能不存在
  const options = currentPage?.options || {}
  return options.goTo || ''
})

// 跳转到详情页
const goPage = (item: OrderItem) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-expect-error - options属性可能不存在
  const options = currentPage?.options || {}

  const query = {
    orderNo: item.orderNo,
    type: props.type,
    from: goTo.value,
    active: props.active,
  }

  // 根据类型跳转到对应的详情页
  const routeName = state.typeConfig[props.type]?.name
  if (routeName) {
    uni.navigateTo({
      url: `/pages-server/maintenanceServices/order/${props.type}Order/detail?orderNo=${query.orderNo}&type=${query.type}&from=${query.from}&active=${query.active}`,
    })
  }
}

// 获取类型描述
const getTypeDesc = (type: string) => {
  return state.typeConfig[props.type]?.key || ''
}

// 标签转换
const keyToLabel = (k: string, a: any[]) => {
  return KeyToLabel(k, a)
}

// 拨打电话
const callphone = (phonenumber: string) => {
  if (phonenumber) {
    uni.makePhoneCall({
      phoneNumber: phonenumber,
    })
  }
}

// 时间格式化
const timeFormatLocal = (date: number | string) => {
  return timeFormat(date, 'YYYY-MM-DD  HH:mm')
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

// 操作按钮
const operateList = (type: string) => {
  return OrderEvents[type]?.label || ''
}

// 优先级颜色
const getColor = (priorityLevelDesc: string) => {
  let color = ''
  if (OrderPriorityLevelList && priorityLevelDesc) {
    const matchedElement = OrderPriorityLevelList.find(
      (element) => element.label === priorityLevelDesc,
    )
    if (matchedElement) {
      color = matchedElement.color
    }
  }
  return color
}

// 工单tag的颜色
const orderTagStyle = (item: OrderItem) => {
  return {
    color: state.OrderStatus[item.customerOrderStatus]?.color || '#333',
    backgroundColor: state.OrderStatus[item.customerOrderStatus]?.tagBack || '#f5f5f5',
  }
}

// 暴露给模板使用的方法和数据
const { OrderStatus } = toRefs(state)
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

  .timeout {
    position: absolute;
    right: 30rpx;
    top: 190rpx;
    width: 108rpx;
    height: 108rpx;
  }

  .order-item-level {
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
      font-family: PingFangSC-Bold;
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
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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

.priorityLevel_icon_ {
  text-align: center;
  padding: 0 20rpx;
  height: 36rpx;
  line-height: 36rpx;
  background: linear-gradient(90deg, #899fff 0%, #475bff 100%);
  border-radius: 10rpx 0px 10rpx 0px;
}

.phone_link {
  position: absolute;
  right: 30rpx;
  font-family:
    PingFangSC,
    PingFang SC;
  font-weight: 400;
  font-size: 24rpx;
  color: #0a63f2;
  line-height: 34rpx;
  text-align: right;
  font-style: normal;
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
