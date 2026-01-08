<template>
  <view>
    <template v-if="newList && newList.length">
      <view
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
        class="mx-24rpx mb-24rpx overflow-hidden bg-white pt-65rpx px-32rpx pb-32rpx rounded-13rpx relative"
        @click="goPage(item)"
      >
        <view class="absolute top-0 left-0 text-white text-32rpx">
          <view
            v-if="item.priorityLevel"
            class="text-center px-20rpx h-58rpx leading-58rpx rounded-br-13rpx"
            :class="getPriorityLevelClass(item.priorityLevel)"
          >
            {{
              item.priorityLevel
                ? keyToLabel(item.priorityLevel, OrderPriorityLevelList)
                : item.sceneName || '--'
            }}
          </view>
        </view>
        <view class="flex justify-between items-center mb-16rpx">
          <view class="flex items-center" @click.stop>
            <image class="w-48rpx h-48rpx mr-12rpx" :src="orderNo" />
            <view>
              <view
                class="flex items-center text-36rpx font-semibold text-[#333333] whitespace-nowrap"
              >
                <text class="max-w-560rpx truncate">单号：{{ item.orderNo }}</text>
                <image
                  class="w-37rpx h-37rpx ml-11rpx"
                  :src="copy"
                  alt=""
                  @click="copyOrderNo(item.orderNo)"
                />
              </view>
            </view>
          </view>
          <view
            class="w-120rpx h-64rpx rounded-11rpx text-32rpx font-PingFangSC-Medium flex items-center justify-center"
            :style="orderTagStyle(item)"
          >
            {{ OrderStatus[item.status].label }}
          </view>
        </view>
        <!-- <template v-if="item.nextResponse && item.responseStatus">
          <text v-if="item.responseStatus === '超时'" class="text-right text-28rpx text-red block">
            响应时间：超时
            {{ item.nextResponse }}
          </text>
          <text v-else class="text-right text-28rpx text-[#008000] block">
            响应时间：剩余{{ item.nextResponse }}
          </text>
        </template> -->

        <ItemLine label="巡检任务" :content="item.taskName"></ItemLine>
        <ItemLine label="巡检周期" :content="item.cycle"></ItemLine>
        <ItemLine
          label="起止日期"
          :content="`${item.startTimeDesc} 至 ${item.endTimeDesc}`"
        ></ItemLine>
        <ItemLine label="服务站点" :content="item.providerName || '-'" />

        <view class="w-full h-2rpx bg-[#f1f1f1] my-13rpx"></view>
        <ItemLine label="客户网点" :content="item.childCustomerName || item.customerName" />
        <PhoneItemLine
          labelWidth="140rpx"
          label="负责人"
          :content="item.contact || '-'"
          :phone="item.contactTel"
        ></PhoneItemLine>
      </view>
    </template>
    <template v-else>
      <van-empty description="暂无数据" />
    </template>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import ItemLine from './itemLine/index.vue'
import PhoneItemLine from './itemLine/phoneItemLine.vue'
import { formatDate as timeFormat, intervalTime, copyToClipboard } from '@/utils/index'
import { OrderPriorityLevelList, OrderPriorityLevelMap, KeyToLabel } from './formdesc'
import { OrderStatus } from '@/utils/dataDict'
import { onLoad } from '@dcloudio/uni-app'
import { Icons } from '@/utils/iconGroups'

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
const copy = Icons.orderIcons.copy
const orderNo = Icons.orderIcons.orderNo
// 存储路由参数
const routeQuery = ref({})

// 组件挂载时执行，获取路由参数
onLoad((query) => {
  routeQuery.value = query || {}
})

// 计算处理后的列表数据
const newList = computed(() => {
  const tempList = [...props.list]
  tempList.forEach((v) => {
    let _arr
    if (v.responseStatus === '超时') {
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
  return tempList
})

// 导航到详情页
const goPage = (item) => {
  uni.setStorageSync('orderDetail', JSON.stringify(item))
  if (props.type === 'repair') {
    const query = {
      orderNo: item.orderNo,
      status: routeQuery.value.status || item.status,
      from: props.from || null,
    }
    uni.navigateTo({
      url: `/pages-sub/checkOrderDetail/index?orderNo=${query.orderNo}&status=${query.status}${query.from ? '&from=' + query.from : ''}`,
    })
  } else if (props.type === 'inspection') {
    const query = {
      orderNo: item.orderNo,
      status: routeQuery.value.status || item.status,
      from: props.from || null,
    }
    uni.navigateTo({
      url: `/pages-sub/checkOrderDetail/index?orderNo=${query.orderNo}&status=${query.status}${query.from ? '&from=' + query.from : ''}`,
    })
  }
}

// 获取类型描述
const getTypeDesc = (type) => {
  if (type === 'inspection') return '【巡检】'
  else if (type === 'repair') return '【维修】'
  else return ''
}

// 键转标签
const keyToLabel = (k, a) => {
  return KeyToLabel(k, a)
}

// 拨打电话
const callphone = (phonenumber) => {
  if (!phonenumber) return
  uni.makePhoneCall({
    phoneNumber: phonenumber,
    fail: () => {
      console.log('拨打电话失败')
    },
  })
}

// 工单tag样式
const orderTagStyle = (item) => {
  return {
    color: OrderStatus[item.status].color,
    backgroundColor: OrderStatus[item.status].tagBack,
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

// 获取优先级级别类
const getPriorityLevelClass = (priorityLevel) => {
  if (!priorityLevel) return 'bg-gradient-to-r from-[#899fff] to-[#475bff]'

  const priorityLevelClassMap = {
    URGENT: 'bg-gradient-to-r from-[#F08D94] to-[#EC575F]',
    HIGH: 'bg-gradient-to-r from-[#F6C188] to-[#F2A441]',
    NORMAL: 'bg-gradient-to-r from-[#65A4F8] to-[#307BF7]',
  }

  return priorityLevelClassMap[priorityLevel] || 'bg-gradient-to-r from-[#899fff] to-[#475bff]'
}
</script>

<style scoped></style>
