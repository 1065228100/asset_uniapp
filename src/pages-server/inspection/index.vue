<!-- 巡检服务首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检服务',
    enablePullDownRefresh: true,
    onReachBottomDistance: 100,
  },
}
</route>

<template>
  <view class="home">
    <view class="banner" :style="{ backgroundImage: `url(${IMG_BASE_URL}/apply/banner_bgc.png)` }">
      <view class="ipt">
        <view class="i-carbon-search"></view>
        <input v-model="orderNo" type="text" placeholder="请输入工单编号" />
        <view class="btn" @click="onSubmit">搜索</view>
      </view>
      <image :src="`${IMG_BASE_URL}/apply/inspectionServices_banner.png`" mode="aspectFill" />
    </view>

    <!-- iconlist -->
    <view class="icon-list" v-if="iconItems.length > 0">
      <view
        v-for="item in iconItems"
        :key="item.page"
        class="icon-item"
        @click="goPage1(item.page)"
      >
        <image :src="item.iconSrc" mode="aspectFit" :alt="item.label + '图标'" />
        <view class="label">{{ item.label }}</view>
      </view>
    </view>

    <!-- 工单标题 -->
    <view class="order-title fbc">
      <view class="fc">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">本网点巡检服务工单</view>
      </view>
      <view class="order-title-more" @click="goPage('InspectionWorkOrder', 'moreOrder')">
        查看更多
      </view>
      <view class="line"></view>
    </view>

    <!-- 标签页 -->
    <view class="order-tablist-sticky">
      <uv-tabs
        v-model="active"
        :customStyle="{ background: '#fff', padding: '0 20rpx' }"
        :list="tabList"
        lineWidth="40"
        @change="beforeChange"
      ></uv-tabs>
    </view>

    <!-- 列表内容 -->
    <view class="order-list">
      <!-- 首次加载状态 -->
      <view v-if="isFirstLoading" class="loading-state">
        <text>加载中...</text>
      </view>

      <!-- 空状态 -->
      <view v-else-if="orderList.length === 0" class="empty-state">
        <text>暂无巡检工单</text>
      </view>

      <!-- 列表 -->
      <view v-else>
        <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
          <OrderItem :list="[item]" type="repair" />
        </view>

        <!-- 加载更多状态 -->
        <view class="load-more-status">
          <text v-if="loadMoreStatus === 'loading'">加载中...</text>
          <text v-else-if="loadMoreStatus === 'nomore'">没有更多数据了</text>
          <text v-else>上拉加载更多</text>
        </view>
      </view>
    </view>

    <!-- 底部返回按钮 -->
    <!-- <view class="bottom-btn">
      <view class="btn" @click="goBack">返回</view>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { onShow, onReachBottom, onPullDownRefresh } from '@dcloudio/uni-app'
// 导入OrderItem组件
import OrderItem from '@/pages-server/inspection/components/orderItem.vue'
// 导入 http 请求函数
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
// 图标项
const iconItems = ref([])
// 搜索单号
const orderNo = ref('')
// 当前选中的标签
const active = ref(0)
// 订单列表
const orderList = ref([])
// 标签列表
const tabList = ref([])
// 加载状态
const loading = ref(false)
// 当前索引
const index = ref(0)

// 滚动加载相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)
const hasMore = ref(true)
const loadMoreStatus = ref('loadmore')
const isFirstLoading = ref(true)

// 分页参数
const params = ref({
  pageNo: 1,
  pageSize: 10,
  customerOrderMergeStatus: '',
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 加载更多数据
const loadMoreData = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  getOrderList(false)
}

// 获取用户模块访问信息
const getUserModuleAccessInfo = async () => {
  try {
    const moduleId = uni.getStorageSync('moduleId')
    if (!moduleId) return replaceIndex()

    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId,
      clientType: 'APP',
    })

    if (res.code === 0 && res.data) {
      // 如果权限为空，则跳转到首页
      if (res.data.accessTreeList.length === 0) {
        replaceIndex()
      }

      uni.setStorageSync('oneMenuAccessInfo', JSON.stringify(res.data.accessTreeList || []))

      iconItems.value = res.data.accessTreeList?.map((item: any) => ({
        page: item.accessCode,
        label: item.accessName,
        iconSrc: `${IMG_BASE_URL}/apply/${item.accessCode}.png`,
      }))
    }
  } catch (error) {
    console.log(error)
    replaceIndex()
  }
}

// 无权限时跳转首页
const replaceIndex = () => {
  uni.showToast({
    title: '您暂无权限',
    icon: 'none',
  })
  setTimeout(() => {
    uni.redirectTo({
      url: '/pages/order/index',
    })
  }, 1000)
}

// 下拉刷新
const onRefresh = async () => {
  try {
    // 重置页码和加载状态
    currentPage.value = 1
    params.value.pageNo = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await getOrderList()

    // 提示刷新成功
    uni.showToast({
      title: '刷新成功',
      icon: 'success',
      duration: 1000,
    })
  } catch (error) {
    console.error('刷新数据失败', error)
    uni.showToast({
      title: '刷新失败，请重试',
      icon: 'none',
    })
  } finally {
    // 停止下拉刷新
    uni.stopPullDownRefresh()
  }
}

// 获取订单列表
const getOrderList = async (reset = true) => {
  try {
    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const userInfo = getUserInfo()
    const requestParams = {
      ...params.value,
      customerId: userInfo.orgId,
      includeChildAll: false,
      customerQueryFlag: true,
    }

    // 发送API请求
    const res = await httpPost('/drsp_elf/inspect/order/page', requestParams)

    if (res.code === 0) {
      const { result, total } = res.data

      // 处理时间格式
      result.forEach((v: any) => {
        v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
        v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
      })

      // 更新数据
      if (reset) {
        // 使用展开运算符创建新数组，确保响应式更新
        orderList.value = [...(result || [])]
      } else {
        // 追加数据
        orderList.value = [...orderList.value, ...(result || [])]
      }

      // 更新总记录数
      totalRecords.value = total || 0

      // 判断是否还有更多数据
      hasMore.value = orderList.value.length < totalRecords.value
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'

      // 首次加载完成后，设置 isFirstLoading 为 false
      if (isFirstLoading.value) {
        isFirstLoading.value = false
      }
    } else {
      // 请求失败时的处理
      uni.showToast({
        title: res.msg || '数据加载失败',
        icon: 'none',
      })
      loadMoreStatus.value = 'loadmore'
      isFirstLoading.value = false
    }
  } catch (error) {
    console.log('加载巡检工单失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}

// 获取订单状态统计
const getOrderStatusStat = async () => {
  try {
    const userInfo = getUserInfo()
    const res = await httpPost('/drsp_elf/customer/order/stat', {
      customerId: userInfo.orgId,
      orderType: '3',
      includeChildAll: false,
    })

    if (res.code === 0 && res.data) {
      // 定义状态常量
      const STATUS_FILTER = ['IN_PROGRESS', 'READY_COMMENT', 'FINISH']

      if (Array.isArray(res.data.mergeStatusStat)) {
        // 保存当前选中的状态
        const currentStatus = params.value.customerOrderMergeStatus

        tabList.value = res.data.mergeStatusStat
          .filter((item: any) => STATUS_FILTER.includes(item.status))
          .map((item: any) => ({
            key: item.status,
            name: `${item.statusDesc} ${item.num}`,
          }))

        if (tabList.value.length > 0) {
          // 如果当前已有选中状态且存在于新的tabList中，保持当前状态
          if (currentStatus) {
            const currentTabIndex = tabList.value.findIndex((tab) => tab.key === currentStatus)
            if (currentTabIndex !== -1) {
              // 保持当前选中状态
              active.value = currentTabIndex
              index.value = currentTabIndex
              // 不需要重新设置 customerOrderMergeStatus，保持原值
            } else {
              // 如果当前状态不存在，则选择第一个
              active.value = 0
              index.value = 0
              params.value.customerOrderMergeStatus = tabList.value[0].key
            }
          } else {
            // 如果没有当前状态（首次加载），选择第一个tab
            active.value = 0
            index.value = 0
            params.value.customerOrderMergeStatus = tabList.value[0].key
          }
          getOrderList()
        }
      }
    }
  } catch (error) {
    console.error('获取状态统计失败:', error)
    uni.showToast({
      title: '获取状态统计失败',
      icon: 'none',
    })
  }
}

// 搜索工单
const onSubmit = async () => {
  if (!orderNo.value) return

  try {
    const userInfo = getUserInfo()
    const res = await httpGet('/drsp_elf/customer/order/type', {
      orderNo: orderNo.value,
      customerId: userInfo.orgId,
      includeChildAll: true,
    })

    if (res.code === 0) {
      if (res.data === 1 || res.data === 3) {
        uni.navigateTo({
          url: `/pages-server/inspection/inspectionWorkOrderDetail?orderNo=${orderNo.value}`,
        })
        return
      }
    }

    uni.showToast({
      title: '不存在该工单',
      icon: 'none',
    })
  } catch (error) {
    console.error('搜索工单失败:', error)
    uni.showToast({
      title: '搜索失败',
      icon: 'none',
    })
  }
}

// 切换标签
const beforeChange = async (item: any) => {
  if (item.index === index.value || loading.value) return

  index.value = item.index
  params.value.customerOrderMergeStatus = tabList.value[item.index].key
  params.value.pageNo = 1

  // 强制清空数据并触发响应式更新
  orderList.value = []
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用 nextTick 确保 DOM 更新后再获取数据
  await nextTick()
  await getOrderList()
}

// 跳转页面
const goPage = (name: string, goTo: string) => {
  let includeChildAll = true
  if (goTo === 'moreOrder') {
    includeChildAll = false
  }
  uni.navigateTo({
    url: `/pages-server/inspection/InspectionWorkOrder?includeChildAll=${includeChildAll}`,
  })
}

const goPage1 = (name: string) => {
  console.log('goPage1', name)
  uni.navigateTo({
    url: `/pages-server/inspection/${name}`,
  })
}

// 页面触底加载更多
onReachBottom(() => {
  loadMoreData()
})

// 页面下拉刷新
onPullDownRefresh(() => {
  onRefresh()
})

// 初始化
onShow(() => {
  getUserModuleAccessInfo()
  getOrderStatusStat()
})
</script>
<style lang="scss" scoped>
.home {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: env(safe-area-inset-bottom);
}

.bottom-btn {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);

  .btn {
    height: 88rpx;
    font-size: 32rpx;
    font-weight: 500;
    line-height: 88rpx;
    color: #ffffff;
    text-align: center;
    background: #4080ff;
    border-radius: 44rpx;
  }
}

.banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 750rpx;
  height: 408rpx;
  margin-bottom: 16rpx;
  background-size: 100%;

  .ipt {
    display: flex;
    align-items: center;
    width: 690rpx;
    height: 70rpx;
    padding-left: 30rpx;
    margin-top: 32rpx;
    margin-bottom: 40rpx;
    background: #ffffff;
    border: 2rpx solid rgba(0, 100, 255, 0.06);
    border-radius: 40rpx;
    box-shadow: 0rpx 0rpx 8rpx 0rpx rgba(89, 154, 255, 0.1);

    input {
      width: 80%;
      border: unset;

      &::placeholder {
        font-family:
          PingFangSC,
          PingFang SC;
        font-size: 24rpx;
        font-style: normal;
        font-weight: 400;
        line-height: 34rpx;
        color: #999999;
        text-align: left;
      }
    }

    .btn {
      width: 104rpx;
      height: 54rpx;
      margin-right: 10rpx;
      font-family:
        PingFangSC,
        PingFang SC;
      font-size: 28rpx;
      font-style: normal;
      font-weight: 400;
      line-height: 54rpx;
      color: #ffffff;
      text-align: center;
      background: linear-gradient(83deg, #70a8ff 0%, #0366ff 100%);
      border-radius: 32rpx;
    }
  }

  image {
    width: 690rpx;
    height: 242rpx;
  }
}

.icon-list {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  place-items: center;
  width: 690rpx;
  padding: 10rpx 0;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 10rpx;

  .icon-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 10rpx;
    white-space: nowrap;

    image {
      width: 88rpx;
      height: 88rpx;
    }

    .label {
      margin-top: 8rpx;
      font-family:
        PingFangSC,
        PingFang SC;
      font-size: 24rpx;
      font-style: normal;
      font-weight: 400;
      line-height: 34rpx;
      color: #000000;
      text-align: left;
    }
  }
}

.order-title {
  position: relative;
  box-sizing: border-box;
  width: 750rpx;
  height: 100rpx;
  padding: 0 30rpx;
  margin-top: 32rpx;
  background: linear-gradient(180deg, #e6f1ff 0%, #f6faff 50%, rgba(249, 250, 251, 0) 100%);
  border-radius: 10rpx 10rpx 0rpx 0rpx;

  .line {
    position: absolute;
    bottom: 2rpx;
    width: 690rpx;
    height: 2rpx;
    background: #ededed;
  }

  .order-title-more {
    font-family:
      PingFangSC,
      PingFang SC;
    font-size: 28rpx;
    font-style: normal;
    font-weight: 400;
    line-height: 40rpx;
    color: #0a63f2;
    text-align: center;
  }

  .order-title-text {
    font-family:
      PingFangSC,
      PingFang SC;
    font-size: 32rpx;
    font-weight: 500;
    line-height: 44rpx;
    color: #000000;
    text-align: left;
  }

  .order-title-text-line {
    width: 8rpx;
    height: 40rpx;
    margin-right: 12rpx;
    background: #1d7bf8;
    border-radius: 4rpx;
  }
}

.order-tablist-sticky {
  position: -webkit-sticky;
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
}

.order-list {
  padding-bottom: 40rpx;
}

.loading-state,
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  font-size: 28rpx;
  color: #999;
}

.load-more-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30rpx 0;
  font-size: 26rpx;
  color: #999;
}

// 工具类样式
.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fc {
  display: flex;
  align-items: center;
}

.w-full {
  width: 100%;
}

.flex-1 {
  flex: 1;
}

.view-btn {
  transition: all 0.2s ease;

  &:active {
    opacity: 0.8;
    transform: scale(0.95);
  }
}

.info-label {
  flex-shrink: 0;
  margin-right: 16rpx;
  white-space: nowrap;
}

.info-value {
  word-break: break-all;
  overflow-wrap: break-word;
}
</style>
