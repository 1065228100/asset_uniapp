<template>
  <view class="order">
    <template v-if="props.list && props.list.length">
      <view
        class="order-item"
        v-for="(item, index) in props.list"
        :key="index + (item.id || '')"
        @click="goPage(item)"
      >
        <ItemLine label="任务编号" :isSlot="true">
          <view style="line-height: 48rpx" class="fc">
            <view class="order-item-orderNo fc" @click.stop>
              <text class="orderNo row-1">{{ item.orderNo }}</text>
              <image
                class="order-copy"
                :src="IMG_BASE_URL + '/copy.png'"
                mode="aspectFit"
                @click="copyOrderNo(item.orderNo)"
              />
            </view>
            <view class="order-item-tag fcc" :style="orderTagStyle(item)">
              {{ taskStatusMap[item.status].label }}
            </view>
          </view>
        </ItemLine>
        <view class="divider"></view>

        <ItemLine label="任务名称" :content="item.taskName"></ItemLine>
        <ItemLine label="客户商" :content="item.customerName"></ItemLine>
        <ItemLine label="巡检周期" :content="item.cycle"></ItemLine>
        <ItemLine
          label="起止日期"
          :content="`${item.startTimeDesc} 至 ${item.endTimeDesc}`"
        ></ItemLine>
        <ItemLine label="服务站点" :content="item.providerName"></ItemLine>
        <ItemLine label="任务进度" :isSlot="true">
          <view class="progress fc">
            <view class="progress-container">
              <view :style="{ width: `${getPercentage(item)}%` }" class="progressBox-finish"></view>
            </view>
            <text class="progress-label">
              {{ item.finishedNum + item.terminatedNum }}/{{ item.orderNum }}
            </text>
          </view>
        </ItemLine>
      </view>
    </template>
    <template v-else>
      <uv-empty text="暂无数据" />
    </template>
  </view>
</template>

<script setup lang="ts">
// Vue 3 Composition API 已通过 auto-import 自动导入
import ItemLine from '@/components/itemLine/index.vue'
import { timeFormat, copyToClipboard } from '@/utils/index'
import {
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  KeyToLabel,
  taskStatusMap,
} from '../formdesc.js'
import { OrderStatus } from '@/utils/enums'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'TaskItem',
})

// 定义props
interface Props {
  list?: any[]
  loading?: boolean
  type?: string
  from?: string
}

const props = withDefaults(defineProps<Props>(), {
  list: () => [],
  loading: false,
  type: '',
  from: '',
})

// 这些数据直接使用，不需要响应式包装
// 计算进度百分数
const getPercentage = (item: any) => {
  const { finishedNum, terminatedNum, orderNum } = item
  if (orderNum == 0) return 0
  return ((finishedNum + terminatedNum) / orderNum) * 100
}

// 跳转到详情页面
const goPage = (item: any) => {
  uni.setStorageSync('inspectionOrderTaskDetail', JSON.stringify(item))
  const query = {
    maintainPlanId: item.id,
    orderNo: item.orderNo,
    status: item.status,
  }
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/taskDetail?maintainPlanId=${query.maintainPlanId}&orderNo=${query.orderNo}&status=${query.status}`,
  })
}

// 获取类型描述
const getTypeDesc = (type: string) => {
  if (type === 'inspection') return '【巡检】'
  else if (type === 'repair') return '【维修】'
  else return ''
}

// 键值转标签
const keyToLabel = (k: any, a: any) => {
  return KeyToLabel(k, a)
}

// 拨打电话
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
    color: taskStatusMap[item.status].color,
    backgroundColor: taskStatusMap[item.status].tagBack,
  }
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  copyToClipboard(orderNo).then(() => {
    uni.showToast({
      title: '已复制该单号',
      icon: 'success',
    })
  })
}
</script>
<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 20rpx;
  background-color: #fff;
  padding: 12rpx 32rpx 0;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;
  padding-bottom: 20rpx;

  .order-item-orderNo {
    font-family: PingFangSC-Medium;
    color: #333333;
    margin-right: 10rpx;
    white-space: nowrap;

    .orderNo {
      max-width: 460rpx;
      font-size: 28rpx;
    }
  }

  .order-item-tag {
    font-family: PingFangSC-Medium;
    width: 116rpx;
    height: 48rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
  }

  .progress {
    line-height: 48rpx;

    .progress-container {
      width: 260rpx;
      height: 16rpx;
      background: #d9e4f7;
      border-radius: 16rpx;
    }

    .progressBox-finish {
      height: 16rpx;
      background: #25db9b;
      border-radius: 16rpx;
      transition: width 0.3s ease;
    }

    .progress-label {
      letter-spacing: 2rpx;
      padding-left: 10rpx;
    }
  }
}

.order-copy {
  width: 28rpx;
  height: 28rpx;
  margin-left: 8rpx;
}

.divider {
  margin: 10rpx 0;
  height: 2rpx;
  background-color: #f0f0f0;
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
