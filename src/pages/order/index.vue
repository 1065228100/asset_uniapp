<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="bg-[#f4f7fc] flex flex-col w-full h-full">
    <!-- 未登录状态展示 -->
    <view v-if="!isUserLoggedIn" class="login-prompt-container">
      <view class="login-prompt-content">
        <view class="login-icon">
          <text class="iconfont icon-user">👤</text>
        </view>
        <text class="login-title">请先登录</text>
        <text class="login-desc">登录后即可查看您的工单信息</text>
        <view class="login-btn" @tap="goToLogin">
          <text>立即登录</text>
        </view>
      </view>
    </view>

    <!-- 已登录状态展示 -->
    <template v-else>
      <!-- 固定部分 -->
      <view class="flex-none">
        <!-- 顶部标题区域 -->
        <view class="page-header">
          <view class="header-left">
            <text class="page-title">待办工单</text>
          </view>
          <!-- <view class="header-right">
            <view class="project-square-btn" @tap="goToProjectSquare">
              <view class="i-carbon-grid w-26rpx h-26rpx"></view>
              <text>工单广场</text>
            </view>
          </view> -->
        </view>

        <!-- 工单统计区域 -->
        <view class="stats-section">
          <view
            class="stats-item"
            v-for="item in orderCountsData"
            :key="item.type"
            @tap="onStatsItemClick(item.type)"
          >
            <text class="stats-number">{{ item.total || 0 }}</text>
            <text class="stats-label">{{ getOrderTypeLabel(item.type) }}</text>
          </view>
        </view>

        <!-- 工单列表标题 -->
        <!-- <view class="list-title-section">
        <text class="list-title">工单列表</text>
      </view> -->

        <!-- 筛选功能区域 -->
        <view class="filter-section bg-[#f4f7fc]">
          <view class="filter-row">
            <view
              class="filter-btn"
              :class="{ active: selectedSort === 'all' }"
              @tap="onSortChange('all')"
            >
              <text>全部{{ allOrderCount }}</text>
            </view>
            <view
              class="filter-btn"
              :class="{ active: selectedSort === 'READY_ACCEPT' }"
              @tap="onSortChange('READY_ACCEPT')"
            >
              <text>待接单{{ getStatusCount('READY_ACCEPT') }}</text>
            </view>
            <view
              class="filter-btn"
              :class="{ active: selectedSort === 'READY_REACH' }"
              @tap="onSortChange(['READY_TO_GO', 'READY_REACH'])"
            >
              <text>
                出发/到达{{ getStatusCount('READY_TO_GO') + getStatusCount('READY_REACH') }}
              </text>
            </view>
            <view
              class="filter-btn"
              :class="{ active: selectedSort === 'READY_COMPLETE' }"
              @tap="onSortChange('READY_COMPLETE')"
            >
              <text>待完工{{ getStatusCount('READY_COMPLETE') }}</text>
            </view>
            <view
              class="filter-btn"
              :class="{ active: selectedSort === 'HANG' }"
              @tap="onSortChange('HANG')"
            >
              <text>挂起中{{ getStatusCount('HANG') }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 可滚动部分 -->
      <view class="flex-1 overflow-hidden bg-[#f4f7fc] p-x-0 p-y-0 box-border">
        <!-- 注释掉上拉加载相关属性和事件 -->
        <!-- 原来的属性: :loadStatus="loadMoreStatus" :hasMore="hasMore" @loadMore="onLoadMore" -->
        <ScrollView
          class="w-full h-full pt-[30rpx]"
          :data="workOrders"
          :height="'auto'"
          :emptyText="'暂无工单数据'"
          :isFirstLoading="isFirstLoading"
          :hasMore="false"
          :loadStatus="'nomore'"
          @refresh="onRefresh"
          ref="scrollViewRef"
        >
          <template #default>
            <!-- 父组件自己处理 v-for，避免 ScrollView 内部的 v-for + slot bug -->
            <view v-for="(item, index) in workOrders" :key="`${item.orderNo}-${item.status}`">
              <!-- 根据工单类型展示不同的组件 -->
              <RepairOrderItem
                v-if="item.type == '1'"
                :list="[item]"
                from="helper-allOrder"
                type="repair"
              />
              <InspectionOrderItem
                v-else-if="item.type == '3'"
                :list="[item]"
                from="helper-allOrder"
                type="repair"
              />
              <EngineeringOrderItem
                v-else-if="item.type == '2'"
                :list="[item]"
                from="helper-allOrder"
                type="repair"
              />
              <EventOrderItem
                v-else-if="item.type == '4'"
                :list="[item]"
                from="helper-allOrder"
                type="repair"
              />

              <DutyOrderItem v-else-if="item.type == 5" :item="item" groupCode="myOrderTasks" />
            </view>
          </template>
        </ScrollView>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

import RepairOrderItem from './components/repaireOrderItem.vue'
import InspectionOrderItem from './components/inspectionOrderItem.vue'
import EngineeringOrderItem from './components/engineerOrderItem.vue'
import EventOrderItem from './components/eventOrderItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { formatDate } from '@/utils/index'
import DutyOrderItem from '@/components/orderItem/dutyOrderItem.vue'
// 响应式数据
const selectedSort = ref('all') // 当前选中的筛选方式
const currentStatusSet = ref<string[]>([]) // 当前状态集合
import { timeFormat } from '@/utils/index'

// 工单列表数据
const workOrders = ref([])

// 聚合工单统计数据
const orderCountsData = ref([]) // 工单统计区域数据
const statusStatData = ref([]) // 筛选功能区域数据

// 全部工单数量 - 计算5种状态的总和
const allOrderCount = computed(() => {
  const statuses = ['READY_ACCEPT', 'READY_TO_GO', 'READY_REACH', 'READY_COMPLETE', 'HANG']
  return statuses.reduce((total, status) => {
    return total + getStatusCount(status)
  }, 0)
})

// 加载状态 - 与参考文件保持一致 (注释掉上拉加载相关状态)
// const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
// const hasMore = ref(true)
const isFirstLoading = ref(true)

// 初始化标志
const isInitialized = ref(false)

// ScrollView 引用
const scrollViewRef = ref<any>(null)

// 分页参数
const pageParams = ref({
  pageNum: 1,
  pageSize: 1000,
  total: 0,
})

// 用户信息
let userStore: any = null
let storeUserInfo: any = null

// 在函数内部初始化用户信息
const initUserStore = () => {
  if (!userStore) {
    userStore = useUserStore()
    storeUserInfo = computed(() => userStore.userInfo)
  }
}

// 检查用户登录状态
const isUserLoggedIn = computed(() => {
  initUserStore()
  return userStore?.isLogined || false
})

// 跳转到登录页面
const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/newIndex',
    success: () => {
      console.log('跳转到登录页面成功')
    },
    fail: (err) => {
      console.error('跳转到登录页面失败:', err)
      uni.showToast({
        title: '页面跳转失败',
        icon: 'none',
      })
    },
  })
}

// 获取聚合工单统计数据
const getOrderStatistics = async () => {
  initUserStore()

  // 构建请求参数，与 getOrderList 保持一致
  const params: any = {
    engineerQueryFlag: true,
    platformQueryFlag: true,
    providerMergeStatus: 'IN_PROGRESS',
  }

  const res = await httpPost('/drsp_elf/aggregate/order_stat', params)

  if (res.code === 0 && res.data) {
    // 处理工单数量集合数据（工单统计区域）
    if (res.data.orderCounts && Array.isArray(res.data.orderCounts)) {
      orderCountsData.value = res.data.orderCounts
    }

    // 处理工单状态数量统计数据（筛选功能区域）
    if (res.data.statusStat && Array.isArray(res.data.statusStat)) {
      statusStatData.value = res.data.statusStat
    }

    // 注释：allOrderCount 现在是计算属性，会自动计算4种状态的总和
  }
}

// 工单类型标签映射
const getOrderTypeLabel = (type: number) => {
  const typeMap = {
    0: '全部',
    1: '维修单',
    2: '工程单',
    3: '巡检单',
    4: '事项单',
    5: '值守单',
  }
  return typeMap[type] || '未知'
}

// 根据状态获取对应的数量
const getStatusCount = (status: string) => {
  const statusItem = statusStatData.value.find((item) => item.status === status)
  return statusItem ? statusItem.num || 0 : 0
}

// 获取聚合工单列表
const getOrderList = async (isRefresh = false) => {
  initUserStore()

  if (isRefresh) {
    pageParams.value.pageNum = 1
    workOrders.value = []
  }

  const params: any = {
    queryType: '',
    engineerQueryFlag: true,
    platformQueryFlag: true,
    pageNo: pageParams.value.pageNum,
    pageSize: pageParams.value.pageSize,
  }

  // 根据当前选中的状态添加参数
  if (selectedSort.value === 'all') {
    // 全部状态：传递所有5种状态的数组
    params.statusSet = ['READY_ACCEPT', 'READY_TO_GO', 'READY_REACH', 'READY_COMPLETE', 'HANG']
  } else if (currentStatusSet.value.length > 0) {
    // 使用当前状态集合
    params.statusSet = currentStatusSet.value
  } else {
    // 单个状态：传递包含单个状态的数组
    params.statusSet = [selectedSort.value]
  }

  // 添加用户组织信息
  // if (storeUserInfo?.value?.orgId) {
  //   params.providerId = storeUserInfo.value.orgId
  // }
  setTimeout(async () => {
    const res = await httpPost('/drsp_elf/order/list', params)

    if (res.code === 0 && res.data) {
      const rawData = res.data.result || []

      // 处理数据，补充缺失字段
      const processedData = rawData.map((item: any) => {
        const processedItem = { ...item }

        // 补充事项单的name字段 (使用desc作为fallback)
        if (!processedItem.name && processedItem.desc) {
          processedItem.name = processedItem.desc
        }

        // 补充事项单的typeName字段 (使用matterType作为fallback)
        if (!processedItem.typeName && processedItem.matterType) {
          processedItem.typeName = processedItem.matterType
        }

        // 计算nextResponse响应时间文本
        if (processedItem.nextResponseTime) {
          const nextTime = new Date(processedItem.nextResponseTime)
          const now = new Date()
          const diffMs = nextTime.getTime() - now.getTime()

          if (diffMs > 0) {
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
            processedItem.nextResponse = `${diffHours}小时${diffMinutes}分钟`
          } else {
            processedItem.nextResponse = '已超时'
          }
        }

        // 格式化时间描述字段
        if (processedItem.startTime) {
          processedItem.startTimeDesc = formatTime(processedItem.startTime)
        }
        if (processedItem.endTime) {
          processedItem.endTimeDesc = formatTime(processedItem.endTime)
        }
        if (processedItem.visitTime) {
          processedItem.visitTimeDesc = formatTime(processedItem.visitTime)
        }
        if (processedItem.type == 5) {
          console.log(111111)
          processedItem.implementDate = processedItem.implementDate
            ? timeFormat(processedItem.implementDate, 'YYYY-MM-DD')
            : '-'
          processedItem.publishTime = processedItem.publishTime
            ? timeFormat(processedItem.publishTime, 'YYYY-MM-DD HH:mm:ss')
            : '-'
          processedItem.timeSlot = processedItem.timeSlot || processedItem.shiftTime || '-'
          processedItem.shiftInfo = processedItem.shiftInfo || processedItem.shiftName || '-'
        }
        return processedItem
      })
      console.log('处理后的数据:', processedData)
      if (isRefresh) {
        workOrders.value = processedData
      } else {
        workOrders.value = [...workOrders.value, ...processedData]
      }
      console.log('workOrders.value:', workOrders.value)

      pageParams.value.total = res.data.total || 0
      // 注释掉上拉加载相关逻辑
      // hasMore.value = workOrders.value.length < pageParams.value.total

      // 注释：allOrderCount 现在是计算属性，会自动计算4种状态的总和

      // 注释掉上拉加载相关逻辑
      // if (processedData.length < pageParams.value.pageSize) {
      //   hasMore.value = false
      // }
    }

    isFirstLoading.value = false
  }, 50)
}

// 时间格式化函数
const formatTime = (timeStr: string) => {
  try {
    if (!timeStr) return ''
    return formatDate(timeStr, 'yyyy-MM-dd hh:mm')
  } catch (error) {
    console.error('时间格式化失败:', error)
    return timeStr
  }
}

// 初始化页面数据
const initializePageData = async () => {
  try {
    console.log('开始初始化页面数据...')

    // 重置状态
    workOrders.value = []
    // 注释掉上拉加载相关状态重置
    // loadMoreStatus.value = 'loadmore'
    // hasMore.value = true
    pageParams.value.pageNum = 1

    // 初始化状态集合为空，让 getOrderList 使用默认逻辑
    currentStatusSet.value = []

    // 初始化用户信息
    initUserStore()

    // 加载工单数据
    await getOrderList(true)

    // 获取聚合工单统计数据
    await getOrderStatistics()

    // 标记为已初始化
    isInitialized.value = true

    console.log('页面数据初始化完成')
  } catch (error) {
    console.error('初始化页面数据失败:', error)
    uni.showToast({
      title: '数据加载失败',
      icon: 'none',
    })
  }
}

// 下拉刷新 - 参考 message 页面的逻辑
const onRefresh = async () => {
  // 重置页码和加载状态
  pageParams.value.pageNum = 1
  // 注释掉上拉加载相关状态重置
  // hasMore.value = true
  // loadMoreStatus.value = 'loadmore'

  // 调用接口加载数据
  await getOrderList(true)

  // 获取聚合工单统计数据
  await getOrderStatistics()

  // 结束刷新状态
  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 加载更多数据 - 参考 message 页面的逻辑 (注释掉上拉加载功能)
/*
const onLoadMore = async () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  pageParams.value.pageNum += 1

  // 调用API获取更多数据
  await getOrderList(false)

  loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'
}
*/

// 刷新数据
const refreshData = async () => {
  await getOrderList(true)
  await getOrderStatistics()
}

const goToProjectSquare = () => {
  console.log('跳转到项目广场')
  uni.showToast({
    title: '跳转到项目广场',
    icon: 'none',
  })
}

// 工单统计区域点击事件
const onStatsItemClick = (type: number) => {
  console.log('点击工单类型:', type, getOrderTypeLabel(type))

  // 根据工单类型设置对应的moduleId
  const moduleIdMap = {
    1: '8448849125519372288', // 维修单
    2: '8497094389596794880', // 工程单
    3: '8488699478099865600', // 巡检单
    4: '8494935161517748224', // 事项单
    5: '8674282995642773504', // 值守单
  }

  // 根据工单类型跳转到对应页面
  const routeMap = {
    1: '/pages-order/repairOrder/home', // 维修单
    2: '/pages-order/engineeringDelivery/home', // 工程单
    3: '/pages-order/inspectionOrder/home', // 巡检单
    4: '/pages-order/eventOrder/home', // 事项单
    5: '/pages-order/dutyService/home', // 值守单
  }

  const moduleId = moduleIdMap[type]
  const targetRoute = routeMap[type]

  if (targetRoute && moduleId) {
    // 设置moduleId到本地存储
    uni.setStorageSync('moduleId', moduleId)
    console.log(`设置moduleId: ${moduleId} for ${getOrderTypeLabel(type)}`)

    uni.navigateTo({
      url: targetRoute,
      success: () => {
        console.log(`成功跳转到${getOrderTypeLabel(type)}页面`)
      },
      fail: (err) => {
        console.error(`跳转到${getOrderTypeLabel(type)}页面失败:`, err)
        uni.showToast({
          title: '页面跳转失败',
          icon: 'none',
        })
      },
    })
  } else {
    console.log('未配置跳转路由或moduleId，工单类型:', type)
    uni.showToast({
      title: `${getOrderTypeLabel(type)}页面开发中`,
      icon: 'none',
    })
  }
}

const onSortChange = async (sortType: string | string[]) => {
  selectedSort.value = Array.isArray(sortType) ? 'READY_REACH' : sortType

  // 设置当前状态集合
  if (Array.isArray(sortType)) {
    currentStatusSet.value = sortType
  } else {
    currentStatusSet.value = [sortType]
  }

  console.log('筛选切换:', sortType, '状态集合:', currentStatusSet.value)

  // 重置分页并重新加载数据
  pageParams.value.pageNum = 1
  await getOrderList(true)

  // 更新统计数据
  await getOrderStatistics()
}

// 生命周期
onLoad(async (options) => {
  try {
    // 获取路由参数
    console.log('页面参数:', options)

    // 检查登录状态
    if (!isUserLoggedIn.value) {
      console.log('用户未登录，显示登录提示')
      return
    }

    // 显示加载提示
    uni.showToast({
      title: '正在加载工单数据...',
      icon: 'loading',
      duration: 1000,
    })

    // 初始化页面数据
    await initializePageData()

    // 显示加载结果
    if (workOrders.value.length === 0) {
      console.log('当前状态下暂无工单数据')
      // uni.showToast({
      //   title: '当前状态下暂无工单',
      //   icon: 'none',
      //   duration: 2000,
      // })
    } else {
      console.log(`成功加载 ${workOrders.value.length} 条工单数据`)
      // uni.showToast({
      //   title: `加载成功`,
      //   icon: 'success',
      //   duration: 1500,
      // })
    }
  } catch (error) {
    console.error('页面初始化失败:', error)
    uni.showToast({
      title: '页面初始化失败',
      icon: 'none',
      duration: 2000,
    })
  }
})

onShow(async () => {
  try {
    // 检查登录状态
    if (!isUserLoggedIn.value) {
      console.log('用户未登录，显示登录提示')
      return
    }

    // 显示加载提示
    uni.showToast({
      title: '正在加载数据...',
      icon: 'loading',
      duration: 1000,
    })
    // 页面显示时的逻辑
    console.log('页面显示 - 开始刷新数据')

    // 每次页面显示时都刷新数据
    // 重置初始化标志和首次加载状态，确保数据重新获取
    isInitialized.value = false
    isFirstLoading.value = true

    // 重新初始化页面数据
    await initializePageData()

    console.log('页面显示 - 数据刷新完成')
  } catch (error) {
    console.error('页面显示时出错:', error)
    uni.showToast({
      title: '数据刷新失败',
      icon: 'none',
      duration: 2000,
    })
  }
})

onMounted(() => {
  // 组件挂载后的逻辑
  console.log('组件挂载完成')
  // 注意：数据初始化由 onShow 处理，确保每次进入页面都刷新
})
</script>

<style lang="scss" scoped>
@import '@/uni.scss';

.page-header {
  background: $color-bg-primary;
  padding: $spacing-lg;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2rpx solid $color-border-light;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.page-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $color-text-primary;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.project-square-btn {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-sm $spacing-sm;
  background: transparent;
  color: #1890ff;
  border-radius: $radius-xs;
  font-size: $font-xs;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.project-square-btn:active {
  background: #f0f8ff;
}

/* 工单统计区域样式 */
.stats-section {
  background: $color-bg-primary;
  padding: $spacing-md $spacing-lg;
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-bottom: 2rpx solid $color-border-light;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-xs;
  cursor: pointer;
  padding: $spacing-xs;
  border-radius: $radius-xs;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.stats-item:active {
  background: #f0f8ff;
  transform: scale(0.98);
}

.stats-number {
  font-size: 48rpx;
  font-weight: 600;
  color: $color-text-primary;
  line-height: 1;
}

.stats-label {
  font-size: $font-xs;
  color: $color-text-secondary;
  font-weight: 400;
}

/* 工单列表标题样式 */
.list-title-section {
  background: $color-bg-primary;
  padding: $spacing-lg;
  border-bottom: 2rpx solid $color-border-light;
}

.list-title {
  font-size: $font-md;
  font-weight: 600;
  color: $color-text-primary;
}

/* 筛选标签样式 */

.filter-section {
  padding: $spacing-lg;
  background: $color-bg-primary;
  border-bottom: 2rpx solid $color-border-light;
}

.filter-row {
  display: flex;
  gap: $spacing-sm;
  align-items: center;
  overflow-x: auto;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-sm $spacing-lg;
  background: $color-bg-secondary;
  border: 2rpx solid $color-border;
  border-radius: $radius-xl;
  font-size: $font-xs;
  font-weight: 500;
  color: $color-text-secondary;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  flex-shrink: 0;
}

.filter-btn:active {
  border-color: #1890ff;
  color: #1890ff;
}

.filter-btn.active {
  background: #1890ff;
  border-color: #1890ff;
  color: $uni-text-color-inverse;
}

/* 工具类样式 */
.w-26rpx {
  width: $spacing-lg;
}

.h-26rpx {
  height: $spacing-lg;
}

/* Flex 工具类 */
.flex {
  display: flex;
}

.flex-col {
  flex-direction: column;
}

.flex-1 {
  flex: 1;
}

.flex-none {
  flex: none;
}

.w-full {
  width: 100%;
}

.h-full {
  height: 100%;
}

.overflow-hidden {
  overflow: hidden;
}

/* 登录提示页面样式 */
.login-prompt-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: $color-bg-primary;
  padding: $spacing-lg;
}

.login-prompt-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 500rpx;
}

.login-icon {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: #f0f8ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-lg;
  font-size: 60rpx;
}

.login-title {
  font-size: $font-xl;
  font-weight: 600;
  color: $color-text-primary;
  margin-bottom: $spacing-sm;
}

.login-desc {
  font-size: $font-sm;
  color: $color-text-secondary;
  margin-bottom: $spacing-xl;
  line-height: 1.5;
}

.login-btn {
  background: #1890ff;
  color: $uni-text-color-inverse;
  padding: $spacing-md $spacing-xl;
  border-radius: $radius-lg;
  font-size: $font-md;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 200rpx;
  text-align: center;
}

.login-btn:active {
  background: #096dd9;
  transform: scale(0.98);
}
</style>
