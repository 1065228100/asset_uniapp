<route lang="json5">
{
  style: {
    navigationBarTitleText: '绩效详情',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="performanceDetail" :style="{ paddingBottom: '144rpx' }">
    <!-- 绩效信息 -->
    <view
      class="contentCard"
      :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
      v-if="performanceRecords && performanceRecords.length"
    >
      <view class="detail-title">
        绩效信息
        <view class="totalScore">
          {{ totalScore }}
          <text style="font-size: 18rpx">分</text>
        </view>
      </view>
      <PerformanceScore
        v-if="isShowPerformanceScore"
        :quantitative-items="quantitativeItems"
        :non-quantitative-items="nonQuantitativeItems"
      />
      <uv-empty v-else :text="`暂无绩效信息`" />
    </view>

    <!-- 绩效分配 -->
    <view
      class="contentCard"
      :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
      v-if="performanceRecords && performanceRecords.length"
    >
      <view class="detail-title">绩效分配</view>
      <view class="performance" v-if="performanceRecords && performanceRecords.length">
        <PerformanceInfo :performanceRecords="performanceRecords" />
      </view>
      <uv-empty v-else :text="`暂无绩效分配`" />
    </view>

    <!-- 交通补贴 -->
    <TrafficSubsidy :order-detail="orderDetail" />

    <!-- 底部按钮 -->
    <!-- <BottomBtn class="bottom-btn" label="返回" @click="goBack" /> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
import PerformanceScore from '@/pages-order/components/performanceScore.vue'
import PerformanceInfo from '@/pages-order/components/performanceInfo.vue'
import TrafficSubsidy from '@/pages-order/components/trafficSubsidy.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'PerformanceDetail',
})

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const performanceContents = ref<any[]>([]) // 绩效内容
const performanceRecords = ref<any[]>([]) // 绩效记录
const totalScore = ref(0) // 总分

// 路由参数
let orderNo = ''

// 计算属性
// 量化绩效
const quantitativeItems = computed(() => {
  return orderDetail.value?.performance?.quantitativePerformanceContents || []
})

// 非量化绩效
const nonQuantitativeItems = computed(() => {
  return orderDetail.value?.performance?.performanceContents || []
})

// 判断是否显示绩效信息
const isShowPerformanceScore = computed(() => {
  console.log('isShowPerformanceScore:', quantitativeItems.value, nonQuantitativeItems.value)
  return quantitativeItems.value.length || nonQuantitativeItems.value.length
})

// 方法
// 获取工程单详情
const getEngineeringOrderDetail = async () => {
  if (!orderNo) {
    uni.showToast({
      title: '订单号不能为空',
      icon: 'none',
    })
    return
  }

  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    // 先从缓存获取
    const orderDetailCache = uni.getStorageSync('engineeringOrderDetail')
    if (orderDetailCache) {
      orderDetail.value = JSON.parse(orderDetailCache)
    }

    const { data } = await httpGet('/drsp_elf/engineering/order/detail', { orderNo })
    orderDetail.value = data
    console.log('获取到的工程单详情:', data)

    if (data?.performance?.performanceContents && data.performance.performanceContents.length) {
      performanceContents.value = data.performance.performanceContents
    } else {
      performanceContents.value = []
    }

    if (data?.performance?.performanceRecords && data.performance.performanceRecords.length) {
      performanceRecords.value = data.performance.performanceRecords
    } else {
      performanceRecords.value = []
    }

    totalScore.value = data?.performance?.totalScore || 0
    pageLoad.value = true
  } catch (error) {
    pageLoad.value = true
    console.error('获取工程单详情失败:', error)
    uni.showToast({
      title: '获取绩效详情失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 页面加载时获取路由参数和数据
onMounted(() => {
  // 在页面挂载后获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  orderNo = options.orderNo || ''

  console.log('获取到的路由参数 orderNo:', orderNo)

  // 获取数据
  getEngineeringOrderDetail()
})
</script>

<style lang="scss" scoped>
.contentCard {
  background: #fff;
  border-radius: 16rpx;

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx; // 0.2667rem * 75 = 20rpx
    font-size: 32rpx; // 0.4267rem * 75 = 32rpx
    color: #000000;
    margin-bottom: 36rpx; // 0.48rem * 75 = 36rpx

    .totalScore {
      position: absolute;
      right: 30rpx; // 20px * 1.5 = 30rpx
      top: 0px;
      text-align: center;
      font-size: 21rpx; // 14px * 1.5 = 21rpx
      padding: 7.5rpx; // 5px * 1.5 = 7.5rpx
      border-radius: 15rpx; // 10px * 1.5 = 15rpx
      color: #fff;
      background-color: #366dfd;
    }

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #366dfd;
      width: 8rpx; // 0.1067rem * 75 = 8rpx
      height: 40rpx; // 0.5333rem * 75 = 40rpx
      border-radius: 4rpx; // 0.0533rem * 75 = 4rpx
    }
  }

  .performance {
    .performance-item {
      background: #f9fafe;
      border-radius: 8rpx; // 0.1067rem * 75 = 8rpx
      padding: 32rpx 32rpx 20rpx; // 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx
      line-height: 40rpx; // 0.5333rem * 75 = 40rpx
      margin: 20rpx 20rpx 0; // 0.2667rem * 75 = 20rpx
      font-size: 50rpx; // 0.6667rem * 75 = 50rpx
      position: relative;

      .performance-title {
        font-size: 32rpx; // 0.4267rem * 75 = 32rpx
        font-weight: 400;
        color: #333333;

        span {
          font-size: 24rpx; // 0.32rem * 75 = 24rpx
        }
      }

      .performance-score {
        color: #366dfd;
        font-size: 40rpx; // 0.5333rem * 75 = 40rpx
        padding-top: 20rpx; // 0.2667rem * 75 = 20rpx

        span {
          font-size: 20rpx; // 0.2667rem * 75 = 20rpx
        }
      }

      .performance-unit {
        font-size: 28rpx; // 0.3733rem * 75 = 28rpx
        font-weight: 400;
        color: #333333;
      }
    }
  }
}

.performanceDetail {
  position: relative;
  height: calc(100vh - 144rpx); // 1.92rem * 75 = 144rpx
  box-sizing: border-box;
  padding: 0 32rpx 15rpx; // 左右padding 32rpx，底部15rpx
  overflow-y: scroll;
  background-color: #f5f5f5;
}

.bottom-btn {
  position: fixed;
  left: 0;
  bottom: 0;
}

/* 样式类名对应的样式 */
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
