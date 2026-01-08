<route lang="json5">
{
  style: {
    navigationBarTitleText: '使用详情',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="container">
    <!-- 货品详情 -->
    <view class="order-title flex justify-between items-center">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">货品详情</view>
      </view>
      <view class="line"></view>
    </view>

    <view class="detail-section">
      <ItemLine label="名称" labelWidth="120rpx" :content="equipmentName || '-'" />

      <ItemLine label="型号" labelWidth="120rpx" :content="modelNumber || '-'" />

      <ItemLine label="品牌" labelWidth="120rpx" :content="brand || '-'" />

      <ItemLine
        label="使用数"
        labelWidth="120rpx"
        :content="`${useQuantity || 0}`"
        :contentStyle="{ color: '#52c41a', fontWeight: '600' }"
      />
    </view>

    <!-- 货品清单 -->
    <view class="order-title flex justify-between items-center">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">货品使用记录</view>
      </view>
      <view class="line"></view>
    </view>

    <view class="list-section">
      <!-- <view class="list-header">
        <text class="list-count">说明：只显示近6个月内数据</text>
      </view> -->

      <view class="apply-list-table">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="table-cell header-cell" style="width: 200rpx">单号</view>
          <view class="table-cell header-cell" style="width: 120rpx">类型</view>
          <view class="table-cell header-cell" style="width: 120rpx">品牌</view>
          <view class="table-cell header-cell" style="width: 100rpx">使用数</view>
        </view>

        <!-- 表格内容 -->
        <view class="table-content">
          <view v-if="useRecordList.length === 0" class="empty-state">
            <text class="empty-text">暂无使用记录</text>
          </view>
          <view v-else class="table-row" v-for="(item, index) in useRecordList" :key="index">
            <view class="table-cell clickable-cell" style="width: 220rpx" :title="item.orderNo">
              {{ item.orderNo || '--' }}
            </view>
            <view class="table-cell" style="width: 120rpx">
              {{ item.orderTypeDesc || '--' }}
            </view>
            <view class="table-cell" style="width: 120rpx">
              {{ item.brand || '--' }}
            </view>
            <view class="table-cell" style="width: 100rpx">
              {{ item.outStoreQuantity || 0 }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import ItemLine from '@/components/itemLine/index.vue'

// 页面参数
const equipmentId = ref('')
const equipmentName = ref('')
const modelNumber = ref('')
const useQuantity = ref(0)
const brand = ref('海康')

// 获取用户信息
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

// 使用记录列表数据
const useRecordList = ref([])

// 获取器材使用记录列表
const getUseRecordList = async () => {
  // 计算6个月前的时间
  const now = new Date()
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(now.getMonth() - 6)

  // 格式化时间为 "YYYY-MM-DD HH:mm:ss" 格式
  const beginTime = timeFormat(sixMonthsAgo, 'YYYY-MM-DD') + ' 00:00:00'
  const endTime = timeFormat(now, 'YYYY-MM-DD') + ' 23:59:59'

  const res = await httpPost('/drsp_elf/equipment/use/list', {
    userId: userInfo.value.userId,
    equipmentId: equipmentId.value,
    pageNum: 1,
    pageSize: 100,
    beginTime: beginTime,
    endTime: endTime,
  })

  if (res.code === 0 && res.data) {
    useRecordList.value = res.data.result || []
  }
}

// 页面加载时获取参数
onLoad((options) => {
  if (options.equipmentId) equipmentId.value = options.equipmentId
  if (options.equipmentName) equipmentName.value = decodeURIComponent(options.equipmentName)
  if (options.modelNumber) modelNumber.value = decodeURIComponent(options.modelNumber)
  if (options.useQuantity) useQuantity.value = parseInt(options.useQuantity)
})

// 页面显示时获取数据
onShow(() => {
  if (equipmentId.value) {
    getUseRecordList()
  }
})
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  //   padding: 20rpx;
}

// 标题样式（与 myStoreStatistics.vue 保持一致）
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
    font-family:
      PingFangSC,
      PingFang SC;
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

// 详情区域
.detail-section {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

// 列表区域
.list-section {
  background: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-header {
  margin-bottom: 20rpx;

  .list-count {
    font-size: 24rpx;
    color: #999;
  }
}

// 表格样式
.apply-list-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1rpx solid #f0f0f0;
  border-radius: 8rpx;
}

.table-header {
  display: flex;
  background: #f8f9fa;
  border-bottom: 1rpx solid #f0f0f0;
}

.table-content {
  flex: 1;
  overflow-y: auto;
}

.table-row {
  display: flex;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  &:nth-child(even) {
    background: #fafafa;
  }
}

.table-cell {
  padding: 20rpx 16rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  word-break: break-all;
  display: flex;
  align-items: center;
  border-right: 1rpx solid #f0f0f0;

  &:last-child {
    border-right: none;
  }
}

.header-cell {
  font-weight: 600;
  color: #333;
  background: #f8f9fa;
}

.clickable-cell {
  color: #007aff;
  cursor: pointer;

  &:hover {
    background-color: #f0f8ff;
  }
}

.empty-state {
  padding: 60rpx 0;
  text-align: center;

  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}
</style>
