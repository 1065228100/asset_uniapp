<template>
  <view class="order" style="padding-top: 20rpx">
    <template v-if="list && list.length">
      <view
        class="order-item"
        v-for="(item, index) in list"
        :key="index + (item.id || '')"
        @click="goPage(item)"
      >
        <view class="fbc">
          <view class="fc" @click.stop>
            <view>
              <view class="order-item-orderNo fc">
                任务编号：
                <text class="orderNo row-1">{{ item.orderNo }}</text>
                <image
                  class="order-copy"
                  :src="`${IMG_BASE_URL}/copy.png`"
                  alt=""
                  width="28rpx"
                  height="28rpx"
                  @click="copyOrderNo(item.orderNo)"
                />
              </view>
            </view>
          </view>
          <view class="order-item-tag fcc" :style="orderTagStyle(item)">
            {{ taskStatusMap[item.status].label }}
          </view>
        </view>
        <view class="line"></view>

        <ItemLine label="任务名称" labelWidth="158rpx" :content="item.taskName" />
        <ItemLine label="巡检周期" labelWidth="158rpx" :content="item.cycle" />
        <ItemLine
          label="起止日期"
          labelWidth="158rpx"
          :content="`${item.startTimeDesc} 至 ${item.endTimeDesc}`"
        />
        <ItemLine label="服务商" labelWidth="158rpx" :content="item.providerName" />
        <ItemLine label="任务进度" labelWidth="158rpx" :isSlot="true">
          <view class="progress fc">
            <view class="progress-container">
              <view :style="{ width: `${getPercentage(item)}%` }" class="progressBox-finish" />
            </view>
            <text class="progress-label">
              {{ item.finishedNum + item.terminatedNum }}/{{ item.orderNum }}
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
import { computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import { copyToClipboard } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import { KeyToLabel, taskStatusMap } from '@/pages-server/inspection/formdesc.js'

// 定义组件名称
defineOptions({
  name: 'TaskItem',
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

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 计算进度百分数
const getPercentage = (item: any) => {
  const { finishedNum, terminatedNum, orderNum } = item
  if (orderNum === 0) return 0
  return ((finishedNum + terminatedNum) / orderNum) * 100
}

// 页面跳转
const goPage = (item: any) => {
  if (props.type === 'repair') {
    // 存储任务详情到本地存储
    uni.setStorageSync('InspectionTaskDetail', JSON.stringify(item))

    const query = {
      maintainPlanId: item.id,
      orderNo: item.orderNo,
      status: item.status,
    }

    // 跳转到任务详情页面
    uni.navigateTo({
      url: `/pages-server/inspection/inspectionTaskDetail?maintainPlanId=${query.maintainPlanId}&orderNo=${query.orderNo}&status=${query.status}`,
    })
  }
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
      icon: 'none',
    })
  })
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

  .line {
    width: 100%;
    height: 1px;
    background-color: #f1f1f1;
    margin: 16rpx 0;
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
