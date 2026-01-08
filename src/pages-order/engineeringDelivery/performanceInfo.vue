<!--
 * @Descripttion: 全部工程-工程详情-绩效信息
 * @Author: hehua
 * @Date: 2024-07-11 16:40:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-26 10:43:15
-->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '绩效信息',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>
<template>
  <view class="performanceDetail">
    <!-- 绩效信息卡片 -->
    <view
      class="contentCard"
      :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    >
      <view class="detail-title">
        绩效信息
        <view class="totalScore">
          {{ totalScore }}
          <text style="font-size: 24rpx">分</text>
        </view>
      </view>
      <performance-score
        v-if="isShowPerformanceScore"
        :quantitative-items="quantitativeItems"
        :non-quantitative-items="nonQuantitativeItems"
      />
      <uv-empty v-else class="custom-image" :text="`暂无绩效信息`" />
    </view>

    <!-- 绩效分配卡片 -->
    <view
      class="contentCard"
      :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    >
      <view class="detail-title">绩效分配</view>
      <view class="performance" v-if="performanceRecords && performanceRecords.length">
        <performance-info :performanceRecords="performanceRecords" />
      </view>
      <uv-empty v-else class="custom-image" :text="`暂无绩效分配`" />
    </view>

    <!-- 底部按钮 -->
    <bottom-btn class="bottom-btn" label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import PerformanceScore from '@/pages-order/components/performanceScore.vue'
import PerformanceInfo from '@/pages-order/components/performanceInfo.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 响应式数据
const orderDetail = ref<any>({})
const performanceRecords = ref<any[]>([]) // 绩效记录
const totalScore = ref<number>(0) // 总分

// 计算属性
const orderNo = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.orderNo
})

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
  return quantitativeItems.value.length || nonQuantitativeItems.value.length
})

// 方法
const getProjectDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })

    // 先从缓存获取数据
    const orderDetailCache = uni.getStorageSync('engineerDetail')
    if (orderDetailCache) {
      initData(JSON.parse(orderDetailCache))
    }

    // 调用API获取最新数据
    if (orderNo.value) {
      const { data } = await httpGet('/drsp_elf/engineering/project/detail', {
        orderNo: orderNo.value,
      })
      initData(data)
    }
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('获取工程详情失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none',
    })
  }
}

const initData = (data: any) => {
  orderDetail.value = data

  if (data.performance?.performanceRecords && data.performance.performanceRecords.length) {
    performanceRecords.value = data.performance.performanceRecords
  }
  totalScore.value = data.performance?.totalScore || 0

  // 缓存数据到本地存储
  uni.setStorageSync('engineerDetail', JSON.stringify(data))
}

const goBack = () => {
  uni.navigateBack()
}

// 生命周期
onMounted(() => {
  getProjectDetail()
})
</script>

<style lang="scss" scoped>
.contentCard {
  .arrow {
    font-size: 32rpx; /* 16px * 2 = 32rpx */
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx; /* 0.2667rem * 75 = 20rpx */
    font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
    color: #000000;
    margin-bottom: 36rpx; /* 0.48rem * 75 = 36rpx */
    position: relative;

    .totalScore {
      position: absolute;
      right: 40rpx; /* 20px * 2 = 40rpx */
      top: 0rpx;
      text-align: center;
      font-size: 28rpx; /* 14px * 2 = 28rpx */
      padding: 10rpx; /* 5px * 2 = 10rpx */
      border-radius: 20rpx; /* 10px * 2 = 20rpx */
      color: #fff;
      background-color: #366dfd;
    }

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff; /* $theme 替换为具体颜色值 */
      width: 8rpx; /* 0.1067rem * 75 = 8rpx */
      height: 40rpx; /* 0.5333rem * 75 = 40rpx */
      border-radius: 4rpx; /* 0.0533rem * 75 = 4rpx */
    }
  }

  .performance {
    .performance-item {
      background: #f9fafe;
      border-radius: 8rpx; /* 0.1067rem * 75 = 8rpx */
      padding: 32rpx 32rpx 20rpx; /* 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx */
      line-height: 40rpx; /* 0.5333rem * 75 = 40rpx */
      margin: 20rpx 20rpx 0; /* 0.2667rem * 75 = 20rpx */
      font-size: 50rpx; /* 0.6667rem * 75 = 50rpx */
      position: relative;

      .performance-title {
        font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
        font-weight: 400;
        color: #333333;

        span {
          font-size: 24rpx; /* 0.32rem * 75 = 24rpx */
        }
      }

      .performance-score {
        color: #4080ff; /* $theme 替换为具体颜色值 */
        font-size: 40rpx; /* 0.5333rem * 75 = 40rpx */
        padding-top: 20rpx; /* 0.2667rem * 75 = 20rpx */

        span {
          font-size: 20rpx; /* 0.2667rem * 75 = 20rpx */
        }
      }

      .performance-unit {
        font-size: 28rpx; /* 0.3733rem * 75 = 28rpx */
        font-weight: 400;
        color: #333333;
      }
    }
  }
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
}

.performanceDetail {
  position: relative;
  height: calc(100vh - 144rpx); /* 1.92rem * 75 = 144rpx */
  box-sizing: border-box;
  padding-bottom: 20rpx; /* 10px * 2 = 20rpx */
  overflow-y: scroll;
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
