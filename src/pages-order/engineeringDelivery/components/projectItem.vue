<template>
  <view class="order" style="padding-top: 20rpx">
    <template v-if="newList && newList.length">
      <view
        class="order-item"
        v-for="(item, index) in newList"
        :key="index + (item.id || '')"
        @click="goPage(item)"
      >
        <view class="fbc">
          <view class="fc" @click.stop>
            <view>
              <view class="order-item-orderNo fc">
                工程编号：
                <text class="orderNo row-1">{{ item.orderNo }}</text>
                <image
                  class="order-copy"
                  :src="`${IMG_BASE_URL}/copy.png`"
                  alt=""
                  @click="copyOrderNo(item.orderNo)"
                />
              </view>
              <template v-if="item.nextResponse && item.responseStatus">
                <text v-if="item.responseStatus === '超时'" style="margin-top: 8rpx; color: red">
                  响应时间：超时
                  {{ item.nextResponse }}
                </text>
                <text v-else style="margin-top: 8rpx">响应时间：剩余{{ item.nextResponse }}</text>
              </template>
            </view>
          </view>
          <view class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ engineerStatus[item.status].label }}
          </view>
        </view>
        <view class="line"></view>
        <ItemLine label="工程名称" labelWidth="158rpx" :content="item.name" />
        <ItemLine label="工程类型" labelWidth="158rpx" :content="item.projectTypeName" />
        <ItemLine label="当前阶段" labelWidth="158rpx" :content="item.projectStageName" />
        <ItemLine
          label="计划日期"
          labelWidth="158rpx"
          :content="`${item.startTimeDesc} 至 ${item.endTimeDesc}`"
        />
        <ItemLine label="服务站点" labelWidth="158rpx" :content="item.providerName || '-'" />
        <PhoneItemLine
          label="工程联系人"
          labelWidth="158rpx"
          :content="item.projectOwnerUserNames"
          :phone="projectOwnerUserPhone(item)"
        />
        <ItemLine label="工单进度" labelWidth="158rpx" :isSlot="true">
          <view class="progress fc">
            <view class="progress-container">
              <view :style="{ width: `${getPercentage(item)}%` }" class="progressBox-finish" />
            </view>
            <text class="progress-label">
              {{ item.orderNum - item.notFinishNum }}/{{ item.orderNum }}
            </text>
          </view>
        </ItemLine>
        <view class="line"></view>
        <ItemLine
          label="客户网点"
          labelWidth="158rpx"
          :content="item.childCustomerName || item.customerName"
        />
        <PhoneItemLine
          label="负责人"
          labelWidth="158rpx"
          :content="item.contact"
          :phone="item.contactTel"
        />
      </view>
    </template>
    <template v-else>
      <uv-empty description="暂无数据" />
    </template>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { intervalTime, copyToClipboard, timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 定义组件名称
defineOptions({
  name: 'ProjectItem',
})

// 定义 props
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

// 工程状态枚举
const engineerStatus = {
  UNDER_CONSTRUCTION: {
    key: 'UNDER_CONSTRUCTION',
    label: '进行中',
    color: '#8FB800',
    tagBack: '#F8FAE9',
  },
  FINISH: {
    key: 'FINISH',
    label: '已完成',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
  },
  CLOSE: {
    key: 'CLOSE',
    label: '已关单',
    color: '#333333',
    tagBack: '#EDEDED',
  },
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    query: 'ready_approve',
    color: '#00B2EC',
    tagBack: '#EBFAFF',
  },
  READY_ACCEPTANCE: {
    label: '待验收',
    key: 'READY_ACCEPTANCE',
    query: 'readyAcceptance',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
}

// 计算属性：处理列表数据，计算响应时间
const newList = computed(() => {
  if (!props.list || !props.list.length) return []

  return props.list.map((v: any) => {
    const item = { ...v }
    let _arr: any
    if (item.responseStatus === '超时') {
      _arr = intervalTime(item.nextResponseTime, Date.now())
    } else {
      _arr = intervalTime(Date.now(), item.nextResponseTime)
    }
    let { day, hour, minute } = _arr
    day = Math.abs(day)
    hour = Math.abs(hour)
    minute = Math.abs(minute)

    if (day && hour) {
      item.nextResponse = `${day}天${hour}小时`
    } else if (day) {
      item.nextResponse = `${day}天`
    } else if (hour && minute) {
      item.nextResponse = `${hour}小时${minute}分钟`
    } else if (hour) {
      item.nextResponse = `${hour}小时`
    } else {
      item.nextResponse = `${minute}分钟`
    }

    return item
  })
})

// 计算进度百分数
const getPercentage = (item: any) => {
  const { orderNum, notFinishNum } = item
  if (orderNum === 0) return 0
  if (notFinishNum === 0) return 100
  const num = parseFloat(((orderNum - notFinishNum) / orderNum).toFixed(2))
  return Math.round(num * 100)
}

// 页面跳转
const goPage = (item: any) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}

  const query = {
    orderNo: item.orderNo,
    status: options.status || item.status,
    from: props.from || null,
  }

  // 存储工程详情到本地存储
  uni.setStorageSync('engineerDetail', JSON.stringify(item))

  // 跳转到工程详情页面
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/engineerDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from || ''}`,
  })
}

// 工单tag的颜色
const orderTagStyle = (item: any) => {
  return {
    color: engineerStatus[item.status].color,
    backgroundColor: engineerStatus[item.status].tagBack,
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

// 获取工程联系人电话
const projectOwnerUserPhone = (item: any) => {
  const projectOwnerUserList = item.projectOwnerUserList
  if (projectOwnerUserList && projectOwnerUserList.length) {
    return projectOwnerUserList[0].contactTel
  } else {
    return ''
  }
}
</script>

<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 16rpx;
  background-color: #fff;
  padding: 40rpx 32rpx 30rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;

  .order-item-icon {
    width: 40rpx;
    height: 40rpx;
    margin-right: 12rpx;
  }

  .order-item-orderNo {
    font-size: 30rpx;
    font-family: PingFangSC-Bold;
    color: #333333;
    white-space: nowrap;

    .orderNo {
      letter-spacing: -1px;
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
    padding-top: 30rpx;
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

.progress {
  line-height: 48rpx;

  .progress-container {
    width: 260rpx;
    height: 16rpx;
    background: #d9e4f7;
    border-radius: 16rpx;
  }

  .progressBox-finish {
    width: 154rpx;
    height: 16rpx;
    background: #25db9b;
    border-radius: 16rpx;
  }

  .progress-label {
    letter-spacing: 2rpx;
    padding-left: 8rpx;
  }

  .progress-percent {
    padding-left: 20rpx;
  }
}

// 通用样式类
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
