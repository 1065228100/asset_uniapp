<!--
 * @Descripttion: 全部工程-工程详情-阶段视图
 * @Author: hehua
 * @Date: 2024-07-11 16:40:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 17:55:03
-->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '阶段视图',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="stepChart">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container fcc">
      <text>加载中...</text>
    </view>

    <!-- 空状态 -->
    <view v-else-if="engineeringStageViews.length === 0" class="empty-container fcc">
      <text>暂无阶段数据</text>
    </view>

    <!-- 阶段列表 -->
    <view
      v-else
      class="stepChart-item fc"
      v-for="(item, index) in engineeringStageViews"
      :key="index"
    >
      <!-- 完成状态显示完成图标 -->
      <image
        class="stepChart-ok"
        v-if="isCompleted(item)"
        :src="`${IMG_BASE_URL}/order/ok-c.png`"
        alt=""
      />
      <!-- 进度状态显示圆形进度条 -->
      <view
        v-else
        class="progress-circle"
        :style="{
          '--progress': item.rate + '%',
          '--color': item.rate == 0 ? '#EBEDF0' : '#1A89FA'
        }"
      >
        <view class="progress-text">{{ item.text }}</view>
      </view>

      <view class="stepChart-desc">
        <view class="stepChart-title row-2">{{ item.stageName }}</view>
        <view class="stepChart-proportion">
          {{ item.finishedOrderNum + item.terminatedOrderNum }}/{{ item.total }}
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <bottomBtn label="返回" @click="navigateBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 响应式数据
const engineeringStageViews = ref([])
const orderNo = ref('')
const loading = ref(false)

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  if (orderNo.value) {
    getProjectDetail()
  }
})

// 获取订单详情
const getProjectDetail = async () => {
  try {
    loading.value = true

    // 先从缓存获取数据
    const orderDetail = uni.getStorageSync('engineerDetail')
    if (orderDetail) {
      initData(JSON.parse(orderDetail))
    }

    // 调用接口获取最新数据
    const { data } = await httpGet('/drsp_elf/engineering/project/detail', {
      orderNo: orderNo.value
    })
    initData(data)
  } catch (error) {
    console.error('获取工程详情失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

// 初始化数据
const initData = (data: any) => {
  const stageViews = data.engineeringStageViews || []
  stageViews.forEach((v: any) => {
    v.finishedOrderNum = v.finishedOrderNum || 0
    v.terminatedOrderNum = v.terminatedOrderNum || 0
    v.total = v.total || 0
    v.currentRate = 0

    if (v.total == 0) {
      v.rate = 0
      v.color = '#EBEDF0'
      v.text = '0%'
    } else {
      const num = ((v.finishedOrderNum + v.terminatedOrderNum) / v.total) * 100
      const rate = truncateDecimals(num, 0)
      v.rate = rate
      v.color = '#1A89FA'
      v.text = rate + '%'
    }
  })
  engineeringStageViews.value = stageViews
}

// 工具方法 - 切段小数点
const truncateDecimals = (number: number, precision: number) => {
  const factor = Math.pow(10, precision)
  return Math.trunc(number * factor) / factor
}

// 是否全部完成
const isCompleted = (item: any) => {
  let { finishedOrderNum, terminatedOrderNum, total } = item
  if (total === 0) return false
  return finishedOrderNum + terminatedOrderNum == total
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.stepChart {
  min-height: calc(100vh - 100rpx);
  background-color: #fff;
  margin: 32rpx;
  box-sizing: border-box;
  padding: 32rpx;
  font-family: PingFangSC-Medium;

  .stepChart-item {
    margin-bottom: 100rpx;
    position: relative;
    margin-left: 80rpx;

    &::after {
      content: '';
      position: absolute;
      top: 120rpx;
      left: 60rpx;
      width: 2rpx;
      height: 100rpx;
      background-color: #ccc;
    }

    &:nth-last-child(2) {
      &::after {
        content: none;
      }
    }

    .stepChart-desc {
      margin-left: 20rpx;

      .stepChart-title {
        font-size: 30rpx;
        max-width: 440rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .stepChart-proportion {
        padding-top: 10rpx;
        color: #ccc;
        font-size: 24rpx;
      }
    }
  }

  .stepChart-ok {
    width: 120rpx;
    height: 120rpx;
  }

  .progress-circle {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: conic-gradient(var(--color) var(--progress), #ebedf0 var(--progress));
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      inset: 10rpx;
      background-color: #fff;
      border-radius: 50%;
    }

    .progress-text {
      position: relative;
      z-index: 1;
      font-size: 20rpx;
      color: #333;
      font-weight: bold;
    }
  }
}

.loading-container,
.empty-container {
  height: 400rpx;
  color: #999;
  font-size: 28rpx;
}

.fc {
  display: flex;
  align-items: center;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.row-2 {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>
