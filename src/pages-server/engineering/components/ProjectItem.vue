<template>
  <view class="order">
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
            {{ engineerStatus[item.customerOrderStatus].label }}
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

        <ItemLine
          label="网点机构"
          labelWidth="158rpx"
          :content="item.childCustomerName || item.customerName"
        />

        <PhoneItemLine
          label="负责人"
          labelWidth="158rpx"
          :content="item.projectOwnerUserNames"
          :phone="projectOwnerUserPhone(item)"
        />
        <ItemLine label="服务商" labelWidth="158rpx" :content="item.providerName || '-'" />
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
import { intervalTime, copyToClipboard } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { maintenanceServicesOrderStatus } from '@/utils/enums'

defineOptions({
  name: 'ProjectItem',
})

// 定义props
interface Props {
  list: any[]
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

// 工程状态配置
const engineerStatus = maintenanceServicesOrderStatus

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
    url: `/pages-server/engineering/engineerDetail?orderNo=${query.orderNo}&status=${query.status}&from=${query.from || ''}`,
  })
}

// 工单tag的颜色
const orderTagStyle = (item: any) => {
  return {
    color: engineerStatus[item.customerOrderStatus].color,
    backgroundColor: engineerStatus[item.customerOrderStatus].tagBack,
  }
}

// 复制单号
const copyOrderNo = (orderNo: string) => {
  copyToClipboard(orderNo)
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
  margin: 0 32rpx; // 0.4267rem * 75 ≈ 32rpx
  overflow: hidden;
  border-radius: 16rpx; // 8px * 2 = 16rpx
  background-color: #fff;
  padding: 40rpx 32rpx 30rpx; // 0.5333rem * 75 ≈ 40rpx, 0.4267rem * 75 ≈ 32rpx, 0.4rem * 75 = 30rpx
  margin-bottom: 30rpx; // 0.4rem * 75 = 30rpx
  border-radius: 10rpx; // 0.1333rem * 75 ≈ 10rpx
  position: relative;

  .order-item-icon {
    width: 40rpx; // 0.5333rem * 75 = 40rpx
    height: 40rpx;
    margin-right: 12rpx; // 0.16rem * 75 = 12rpx
  }

  .order-item-orderNo {
    font-size: 30rpx; // 0.4rem * 75 = 30rpx
    font-family: PingFangSC-Bold;
    color: #333333;
    white-space: nowrap;

    .orderNo {
      letter-spacing: -1px;
    }
  }

  .order-item-tag {
    width: 116rpx; // 1.5467rem * 75 ≈ 116rpx
    height: 48rpx; // 0.64rem * 75 = 48rpx
    border-radius: 8rpx; // 0.1067rem * 75 ≈ 8rpx
    font-size: 28rpx; // 0.3733rem * 75 ≈ 28rpx
    font-weight: 600;
  }

  .order-item-pubtitle {
    padding-top: 30rpx; // 0.4rem * 75 = 30rpx
    font-size: 30rpx; // 0.4rem * 75 = 30rpx
    font-family: PingFangSC-Bold;
    font-weight: 500;
    color: #333333;
    padding-bottom: 8rpx; // 0.1067rem * 75 ≈ 8rpx
  }

  .order-item-line {
    padding: 8rpx 0; // 0.1067rem * 75 ≈ 8rpx
    display: flex;
    padding-top: 16rpx; // 0.2133rem * 75 ≈ 16rpx

    .line-label {
      width: 112rpx; // 1.4933rem * 75 ≈ 112rpx
      padding-right: 20rpx; // 0.2667rem * 75 ≈ 20rpx
      font-size: 28rpx; // 0.3733rem * 75 ≈ 28rpx
      font-weight: 400;
      color: #999999;
    }

    .line-content {
      flex: 1;
      font-size: 28rpx; // 0.3733rem * 75 ≈ 28rpx
      font-weight: 400;
      color: #333333;
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background-color: #f1f1f1;
    margin: 16rpx 0; // 0.2133rem * 75 ≈ 16rpx
  }

  .line-engineer {
    height: 70rpx; // 0.9333rem * 75 ≈ 70rpx

    .engineerList {
      flex: 1;
      display: flex;
      font-size: 24rpx; // 0.32rem * 75 = 24rpx
      font-weight: 400;
      color: #333333;
    }

    .line-engineer-tell {
      width: 160rpx; // 2.1333rem * 75 ≈ 160rpx
      height: 70rpx; // 0.9333rem * 75 ≈ 70rpx
      color: #4080ff;
    }
  }
}

.order-copy {
  width: 28rpx; // 0.3733rem * 75 ≈ 28rpx
  height: 28rpx;
  margin-left: 8rpx; // 0.1067rem * 75 ≈ 8rpx
}

.progress {
  line-height: 48rpx; // 0.64rem * 75 = 48rpx

  .progress-container {
    width: 260rpx; // 3.4667rem * 75 ≈ 260rpx
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #d9e4f7;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progressBox-finish {
    width: 154rpx; // 2.0533rem * 75 ≈ 154rpx
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #25db9b;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progress-label {
    letter-spacing: 2rpx; // 0.0267rem * 75 ≈ 2rpx
    padding-left: 8rpx; // 0.1067rem * 75 ≈ 8rpx
  }

  .progress-percent {
    padding-left: 20rpx; // 0.2667rem * 75 ≈ 20rpx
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
