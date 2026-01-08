<route lang="json5">
{
  style: {
    navigationBarTitleText: '我的库存统计',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="container">
    <!-- 我的个人库存标题 -->
    <view class="order-title flex justify-between items-center">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">我的个人库存</view>
      </view>
      <view class="line"></view>
    </view>

    <!-- 个人库存统计卡片 -->
    <view class="stats-container">
      <view class="stats-card clickable" @click="goToStoreList('canUsed')">
        <view class="stats-label">持有数</view>
        <view class="stats-number">{{ personalStockData.canUsedQuantity || 0 }}</view>
      </view>
      <view class="stats-card clickable" @click="goToStoreList('used')">
        <view class="stats-label">已使用数</view>
        <view class="stats-number">{{ personalStockData.useQuantity || 0 }}</view>
      </view>
    </view>

    <!-- 机构库存标题 -->
    <view class="order-title flex justify-between items-center" style="margin-top: 40rpx;">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">机构库存</view>
      </view>
      <view class="line"></view>
    </view>

    <!-- 机构库存统计卡片 -->
    <view class="stats-container">
      <view class="stats-card clickable" @click="goToOrgStoreList('canUsed')">
        <view class="stats-label">持有数</view>
        <view class="stats-number">{{ regionStockData.canUsedQuantity || 0 }}</view>
      </view>
      <view class="stats-card clickable" @click="goToOrgStoreList('used')">
        <view class="stats-label">已使用数</view>
        <view class="stats-number">{{ regionStockData.useQuantity || 0 }}</view>
      </view>
    </view>

    <!-- 货品移交记录标题 -->
    <view class="order-title flex justify-between items-center" style="margin-top: 40rpx;">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">货品移交记录</view>
      </view>
      <view class="line"></view>
    </view>

    <!-- 货品移交记录按钮 -->
    <view class="transfer-record-container">
      <view class="transfer-record-btn" @click="goToTransferRecord">
        <view class="transfer-record-text">查看我的移交记录</view>
      </view>
    </view>

    <!-- 底部新建移交单按钮 -->
    <bottomBtn class="bottom-btn" @click="goCreateTransfer" label="新建移交单" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 响应式数据
const personalStockData = ref({
  canUsedQuantity: 0,
  useQuantity: 0
})

const regionStockData = ref({
  canUsedQuantity: 0,
  useQuantity: 0
})

// 获取用户信息
const userInfo = computed(() => {
  const userStore = useUserStore()
  return userStore.userInfo
})

// 跳转到库存列表页面
const goToStoreList = (type) => {
  uni.navigateTo({
    url: `/pages-server/sparePartsManager/myStoreList?type=${type}`
  })
}

// 跳转到机构库存列表页面
const goToOrgStoreList = (type) => {
  uni.navigateTo({
    url: `/pages-server/sparePartsManager/orgStoreList?type=${type}`
  })
}

// 跳转到移交记录页面
const goToTransferRecord = () => {
  uni.navigateTo({
    url: '/pages-server/sparePartsManager/myTransferList'
  })
}

// 跳转到新建移交单页面
const goCreateTransfer = () => {
  uni.navigateTo({
    url: '/pages-server/sparePartsManager/creatTransfer'
  })
}

// 获取工程师库存总览信息
const getStockOverview = async () => {
  const res = await httpPost('/drsp_elf/equipment/engineer/stock/overview', {
    userId: userInfo.value.userId,
    providerId: userInfo.value.orgId
  })

  if (res.code === 0 && res.data) {
    // 个人库存统计
    if (res.data.personalStockStat) {
      personalStockData.value = {
        canUsedQuantity: res.data.personalStockStat.canUsedQuantity || 0,
        useQuantity: res.data.personalStockStat.useQuantity || 0
      }
    }

    // 机构库存统计
    if (res.data.regionStockStat) {
      regionStockData.value = {
        canUsedQuantity: res.data.regionStockStat.canUsedQuantity || 0,
        useQuantity: res.data.regionStockStat.useQuantity || 0
      }
    }
  }
}

// 页面显示时获取数据
onShow(() => {
  getStockOverview()
})
</script>

<style lang="scss" scoped>
.container {
  // padding: 20rpx; 
  background-color: #f5f5f5;
  min-height: 100vh;
}

// 复用订单标题样式
.order-title {
  height: 100rpx;
  width: 100%;
  background: linear-gradient(180deg, #e6f1ff 0%, #f6faff 50%, rgba(249, 250, 251, 0) 100%);
  border-radius: 10rpx 10rpx 0rpx 0rpx;
  padding: 0 30rpx;
  box-sizing: border-box;
  position: relative;

  .line {
    position: absolute;
    width: 100%;
    height: 2rpx;
    bottom: 2rpx;
    left: 0;
    background: #ededed;
  }

  .order-title-text {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 32rpx;
    color: #000000;
    line-height: 44rpx;
    text-align: left;
  }

  .order-title-text-line {
    width: 8rpx;
    height: 40rpx;
    background: #1d7bf8;
    border-radius: 4rpx;
    margin-right: 12rpx;
  }
}

// 统计卡片容器
.stats-container {
  display: flex;
  justify-content: space-between;
  padding: 30rpx 20rpx;
  gap: 20rpx;
}

// 统计卡片样式
.stats-card {
  flex: 1;
  background: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 40rpx 20rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  .stats-label {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 28rpx;
    color: #666666;
    line-height: 40rpx;
    margin-bottom: 20rpx;
  }

  .stats-number {
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 48rpx;
    color: #1d7bf8;
    line-height: 68rpx;
  }

  // 可点击卡片样式
  &.clickable {
    cursor: pointer;

    &:hover {
      transform: translateY(-4rpx);
      box-shadow: 0 8rpx 24rpx rgba(29, 123, 248, 0.15);
      border-color: #1d7bf8;
    }

    &:active {
      transform: translateY(-2rpx);
      box-shadow: 0 4rpx 12rpx rgba(29, 123, 248, 0.2);
    }
  }
}

// 货品移交记录容器
.transfer-record-container {
  padding: 30rpx 20rpx;
}

// 货品移交记录按钮
.transfer-record-btn {
  // width: 100%; 
  background: #3c9cff;
  border-radius: 12rpx;
  padding: 20rpx 0rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(29, 123, 248, 0.2);
  transition: all 0.3s ease;

  .transfer-record-text {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 32rpx;
    color: #ffffff;
    line-height: 44rpx;
  }

  &:active {
    transform: translateY(2rpx);
    box-shadow: 0 1rpx 4rpx rgba(29, 123, 248, 0.3);
  }
}

// 底部按钮样式
.bottom-btn {
  margin-bottom: 20rpx;
}

// 通用flex样式
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}
</style>