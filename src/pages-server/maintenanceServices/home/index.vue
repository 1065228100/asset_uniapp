<route lang="json5">
{
  style: {
    navigationBarTitleText: '维修运维',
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
        <view class="btn" @tap="onSubmit">搜索</view>
      </view>
      <image
        :src="`${IMG_BASE_URL}/apply/banner.png`"
        mode="aspectFill"
        style="width: 690rpx; height: 242rpx"
      />
    </view>

    <!-- iconlist -->
    <view class="icon-list">
      <view class="icon-item" @tap="goPage('MaintenanceServicesMineOrder', 'myOrder')">
        <image :src="`${IMG_BASE_URL}/apply/icon_01.png`" mode="aspectFit" alt="我的工单图标" />
        <view class="label">我的工单</view>
      </view>
      <view class="icon-item" @tap="goPage('MaintenanceServicesMineOrder', 'allOrder')">
        <image :src="`${IMG_BASE_URL}/apply/icon_02.png`" mode="aspectFit" alt="全部工单图标" />
        <view class="label">全部工单</view>
      </view>
      <view class="icon-item" @tap="onTabItemClick('MaintenanceServicesBoard')">
        <image :src="`${IMG_BASE_URL}/apply/icon_03.png`" mode="aspectFit" alt="统计看板图标" />
        <view class="label">统计看板</view>
      </view>
    </view>

    <!-- 服务工单标题 -->
    <view class="order-title fbc">
      <view class="fc">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">服务工单</view>
      </view>
      <view class="order-title-more" @tap="goPage('MaintenanceServicesMineOrder', 'moreOrder')">
        查看更多
      </view>
      <view class="line"></view>
    </view>
    <!-- 标签页 -->
    <view
      class="order-tablist-sticky"
      v-if="getOneMenuPower({ status: 'MaintenanceServicesMineOrder' })"
    >
      <uv-tabs
        v-model="active"
        :customStyle="{ background: '#fff', padding: '0 20rpx' }"
        :list="tabListForUvTabs"
        lineWidth="40"
        @change="beforeChange"
      ></uv-tabs>
    </view>

    <!-- 列表内容 -->
    <view v-if="getOneMenuPower({ status: 'MaintenanceServicesMineOrder' })" class="order-list">
      <!-- 首次加载状态 -->
      <view v-if="isFirstLoading" class="loading-state">
        <text>加载中...</text>
      </view>

      <!-- 空状态 -->
      <view v-else-if="orderList.length === 0" class="empty-state">
        <text>暂无服务工单</text>
      </view>

      <!-- 列表 -->
      <view v-else>
        <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
          <OrderItem
            :active="params.customerOrderMergeStatus"
            :loading="listLoading"
            :list="[item]"
            type="repair"
          />
        </view>

        <!-- 加载更多状态 -->
        <view class="load-more-status">
          <text v-if="loadMoreStatus === 'loading'">加载中...</text>
          <text v-else-if="loadMoreStatus === 'nomore'">没有更多数据了</text>
          <text v-else>上拉加载更多</text>
        </view>
      </view>
    </view>

    <!-- 无权限提示 -->
    <!-- <uv-empty
      v-show="!getOneMenuPower({ status: 'MaintenanceServicesMineOrder' })"
      text="抱歉，您暂时没有<我的工单>权限，请联系管理员开通"
    ></uv-empty> -->

    <!-- OnKeyRepair组件 -->
    <OnKeyRepair ref="onKeyRepair" @success="onRefresh" />

    <!-- 底部按钮 - 与layout.vue保持一致 -->
    <view class="back_bottom">
      <view class="back_btn fcc" @click="onTabItemClick">报修</view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { onReachBottom, onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import OrderItem from '../order/components/orderItem.vue'
import OnKeyRepair from '../components/onKeyRepair.vue'
import { IMG_BASE_URL } from '@/utils/constants'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 定义接口类型
interface OrderItemType {
  id: string
  orderNo: string
  customerOrderStatus: string
  deviceName?: string
  faultType?: string
  customerName?: string
  createTime?: number | string
  visitTime?: number | string
  tenantName?: string
  priorityLevelDesc?: string
  responseStatus?: string
}

interface TabItem {
  key: string
  label: string
}

// 响应式数据
const orderNo = ref('')
const active = ref(0)
const orderList = ref<OrderItemType[]>([])
const listLoading = ref(false)
const isFirstLoading = ref(true)
const hasMore = ref(true)
const loadMoreStatus = ref('loadmore')
const onKeyRepair = ref()

// 标签页数据 - 动态生成
const tabList = ref<TabItem[]>([])

// 请求参数
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  customerOrderMergeStatus: '',
  creator: '',
  ignoreProvider: true,
  todoTaskQuery: false,
})

// 用户信息
let userStore: any = null
const storeUserInfo = ref<any>({})
const hasPermission = ref(true)

// 获取用户store实例
const getUserStore = () => {
  if (!userStore) {
    userStore = useUserStore()
  }
  return userStore
}

// 获取用户信息
const getUserInfo = () => {
  const store = getUserStore()
  storeUserInfo.value = store.userInfo || {}
  return storeUserInfo.value
}

// 转换标签页数据格式以适配 uv-tabs 组件
const tabListForUvTabs = computed(() => {
  return tabList.value.map((item) => ({
    name: item.label,
  }))
})

// 搜索提交
const onSubmit = async () => {
  if (!orderNo.value) return false

  try {
    const userInfo = getUserInfo()
    const response = await httpPost('/drsp_elf/customer/order/type', {
      orderNo: orderNo.value,
      customerId: userInfo.orgId,
      includeChildAll: hasPermission.value,
    })

    if (response.code === 0) {
      if (response.data === 1) {
        uni.navigateTo({
          url: `/pages-server/maintenanceServices/order/repairOrderDetail/index?orderNo=${orderNo.value}`,
        })
        return
      }
      if (response.data === 3) {
        uni.navigateTo({
          url: `/pages-server/maintenanceServices/order/inspectionOrderDetail/index?orderNo=${orderNo.value}`,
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

// 页面跳转
const goPage = (routeName: string, type?: string) => {
  // 检查权限
  if (!getOneMenuPower({ status: routeName })) {
    uni.showToast({
      title: '您暂无权限',
      icon: 'none',
    })
    return
  }

  let url = ''
  switch (routeName) {
    case 'MaintenanceServicesMineOrder':
      url = `/pages-server/maintenanceServices/order/repairOrder/index?goTo=${type}`
      break
    default:
      break
  }

  if (url) {
    uni.navigateTo({ url })
  }
}

// 标签页点击
const onTabItemClick = (routeName?: string) => {
  if (routeName === 'MaintenanceServicesBoard') {
    uni.navigateTo({
      url: '/pages-server/maintenanceServices/order/board/index',
    })
  } else {
    // 报修按钮点击 - 跳转到报修页面
    uni.navigateTo({
      url: '/pages-server/maintenanceServices/repair/index',
    })
  }
}

// 标签页切换
const beforeChange = async (item: any) => {
  if (item.index === active.value || listLoading.value) return

  active.value = item.index
  params.customerOrderMergeStatus = tabList.value[item.index].key
  params.pageNo = 1

  // 强制清空数据并触发响应式更新
  orderList.value = []
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用 nextTick 确保 DOM 更新后再获取数据
  await nextTick()
  await getRepairPage()
}

// 获取工单列表
const getRepairPage = async () => {
  if (!hasMore.value) return

  try {
    listLoading.value = true
    loadMoreStatus.value = 'loading'

    // 设置待办工单查询标志
    if (params.customerOrderMergeStatus === 'READY_CONFIRM') {
      params.todoTaskQuery = true
    } else {
      params.todoTaskQuery = false
    }

    const userInfo = getUserInfo()
    const requestParams = {
      ...params,
      customerId: userInfo.orgId,
      includeChildAll: hasPermission.value,
    }

    // 删除 creator 参数
    delete requestParams.creator

    // 调用接口获取数据
    const response = await httpPost('/drsp_elf/customer/order/repair/page', requestParams)
    console.log('getOrderList-response', response)
    if (response.code === 0 && response.data) {
      const newData = response.data.result || []

      if (params.pageNo === 1) {
        // 使用 nextTick 确保响应式更新
        orderList.value = [...newData]
      } else {
        orderList.value = [...orderList.value, ...newData]
      }

      console.log('orderList.value', orderList.value)

      // 判断是否还有更多数据
      const total = response.data.total || 0
      hasMore.value = orderList.value.length < total
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'

      // 页码递增
      if (hasMore.value) {
        params.pageNo++
      }
    } else {
      hasMore.value = false
      loadMoreStatus.value = 'nomore'
    }
  } catch (error) {
    console.error('获取工单列表失败:', error)
    hasMore.value = false
    loadMoreStatus.value = 'nomore'
  } finally {
    listLoading.value = false
    isFirstLoading.value = false
  }
}

// 下拉刷新
const onRefresh = async () => {
  params.pageNo = 1
  orderList.value = []
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 重新获取用户信息
  try {
    // const store = getUserStore()
    // await store.getUserinfo()
    // 更新本地用户信息
    getUserInfo()
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }

  // 使用 nextTick 确保 DOM 更新
  await nextTick()
  await getRepairPage()

  // 停止下拉刷新
  uni.stopPullDownRefresh()
}

// 加载更多
const loadMoreData = () => {
  if (hasMore.value && loadMoreStatus.value !== 'loading') {
    getRepairPage()
  }
}

// 页面触底加载更多
onReachBottom(() => {
  loadMoreData()
})

// 页面下拉刷新
onPullDownRefresh(() => {
  onRefresh()
})

// 获取工单状态统计
const orderRepairHomeStatusAPI = async () => {
  try {
    const userInfo = getUserInfo()
    const response = await httpPost('/drsp_elf/customer/order/repair/home/status/stat', {
      customerId: userInfo.orgId,
      creator: '',
      includeChildAll: hasPermission.value,
      ignoreProvider: true,
    })

    if (response.code === 0 && response.data) {
      tabList.value = response.data.result.map((item: any) => ({
        key: item.status,
        label: item.statusDesc + ' ' + item.num,
      }))

      if (Array.isArray(tabList.value) && tabList.value.length > 0) {
        params.customerOrderMergeStatus = tabList.value[0].key
        console.log(params.customerOrderMergeStatus)
      }
      getRepairPage()
    }
  } catch (error) {
    console.error('获取工单状态统计失败:', error)
  }
}

// 返回按钮点击
const goBack = () => {
  uni.navigateBack()
}

// 检查单个菜单权限 - 简化版本，与原页面保持一致
const getOneMenuPower = (options: { status: string }) => {
  // 简化权限检查，直接返回true，与原页面的$getOneMenuPower行为保持一致
  return true
}

// 页面显示时获取数据（从其他页面返回时也会触发）
onShow(() => {
  const userInfo = getUserInfo()
  if (userInfo.orgId) {
    // 刷新数据
    params.pageNo = 1
    orderList.value = []
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'
    orderRepairHomeStatusAPI()
  }
})
</script>
<style lang="scss" scoped>
.home {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: env(safe-area-inset-bottom);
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
  display: flex;
  align-items: center;
  width: 690rpx;
  height: 194rpx;
  padding: 0 34rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 10rpx;

  .icon-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100rpx;
    margin-right: 84rpx;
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
  padding-bottom: 164rpx; /* 底部按钮高度 + 安全距离 */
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

.back_bottom {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  width: 100%;

  height: 144rpx;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.09);

  .back_btn {
    width: 548rpx;
    height: 80rpx;
    font-size: 32rpx;
    font-weight: 500;
    color: #ffffff;
    background: #3c9cff;
    border-radius: 48rpx;
  }

  .back_text {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
    color: #333333;

    image {
      width: 72rpx;
      height: 72rpx;
      margin-bottom: 8rpx;
    }
  }
}

// 通用样式类
.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
