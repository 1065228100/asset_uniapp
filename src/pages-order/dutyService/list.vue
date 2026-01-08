<route lang="json5">
{
  style: {
    navigationBarTitleText: '值守工单列表',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="bg-[#f4f7fc] flex flex-col w-full h-full">
    <!-- 固定部分 -->
    <view class="flex-none">
      <!-- 搜索栏 -->
      <view class="bg-[#fff] border-1 border-solid border-[#fff] flex flex-col">
        <view class="search-container">
          <uv-search
            v-model="searchText"
            shape="round"
            :showAction="false"
            placeholder="请输入工单号、工位或中心关键字"
            @search="onRefresh()"
            @clear="onRefresh()"
            :customStyle="{
              padding: '0 24rpx',
              fontSize: '26rpx',
            }"
          />
          <!-- <view class="action-buttons">
            <view class="action-btn" @tap="onRefresh">
              <uv-icon name="reload" size="20" color="#64748b" />
            </view>
            <view class="action-btn" @tap="showFilterDialog">
              <uv-icon name="list" size="20" color="#64748b" />
            </view>
          </view> -->
        </view>
      </view>

      <!-- 状态标签页 -->
      <StatusTabs v-model="currentStatus" :tabList="statusTabList" @change="onStatusChange" />

      <!-- 中心工位筛选 -->
      <CenterStationFilter v-model="filterValue" @change="onFilterChange" />

      <!-- 工单列表标题 -->
      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">工单列表 ({{ total }})</view>
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="!loadFinished"
        height="100%"
        :emptyText="'暂无工单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <DutyOrderItem :item="item" :groupCode="groupCode" />
          </view>
        </template>
      </ScrollView>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted, nextTick } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import DutyOrderItem from '@/components/orderItem/dutyOrderItem.vue'
import StatusTabs from './components/StatusTabs.vue'
import CenterStationFilter from './components/CenterStationFilter.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const total = ref(0)
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true)
const currentStatus = ref('')
const filterValue = ref({
  centerId: '',
  stationId: '',
})

// 状态标签列表
const statusTabList = ref([
  { key: '', label: '全部状态' },
  { key: 'READY_DISPATCH', label: '待派单' },
  { key: 'CANCEL', label: '已取消' },
  { key: 'READY_ACCEPT', label: '待接单' },
  { key: 'BACK', label: '已退单' },
  // { key: 'READY_TO_GO', label: '待出发' },
  { key: 'READY_REACH', label: '待到达' },
  { key: 'READY_COMPLETE', label: '待完工' },
  // { key: 'HANG', label: '挂起中' },
  // { key: 'READY_ACCEPTANCE', label: '待验收' },
  { key: 'READY_APPROVE', label: '待审核' },
  { key: 'FINISH', label: '已完工' },
  // { key: 'DISCARD', label: '已作废' },
  { key: 'CLOSE', label: '已关单' },
])

// 参数配置
interface OrderParams {
  pageNo: number
  pageSize: number
  keyword: string
  status: string
  centerId: string
  stationId: string
  [key: string]: any
}

const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  keyword: '',
  status: '',
  centerId: '',
  stationId: '',
})

// 方法
// 刷新列表
const onRefresh = async () => {
  params.pageNo = 1
  loadMoreStatus.value = 'loading'
  await getOrderList()
  loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 加载更多
const onLoadMore = async () => {
  if (loadFinished.value) return
  loadMoreStatus.value = 'loading'
  params.pageNo++
  await getOrderList()
  loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
}

// 获取工单列表
const getOrderList = async () => {
  try {
    const paramsCopy = { ...params }
    paramsCopy.keyword = searchText.value
    if (groupCode.value === 'myOrderTasks') {
      paramsCopy.engineerQueryFlag = true
    }

    // 调用值守工单列表API
    const res: any = await httpPost('/drsp_elf/duty/order/page', paramsCopy)

    const { result, total: totalCount } = (res.data || { result: [], total: 0 }) as {
      result: any[]
      total: number
    }

    const resultOrderList = result || []
    // 处理数据格式
    resultOrderList.forEach((v: any) => {
      v.implementDate = v.implementDate ? timeFormat(v.implementDate, 'YYYY-MM-DD') : '-'
      v.publishTime = v.publishTime ? timeFormat(v.publishTime, 'YYYY-MM-DD HH:mm:ss') : '-'
      v.timeSlot = v.timeSlot || v.shiftTime || '-'
      v.shiftInfo = v.shiftInfo || v.shiftName || '-'
    })

    orderList.value =
      params.pageNo === 1 ? resultOrderList : [...orderList.value, ...resultOrderList]
    total.value = totalCount
    loadFinished.value = orderList.value.length >= totalCount

    // 首次加载完成后，设置 isFirstLoading 为 false
    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
  } catch (error) {
    console.error('获取工单列表失败', error)
    loadFinished.value = true
    isFirstLoading.value = false
    // 如果是首次加载，显示空数据
    if (params.pageNo === 1) {
      orderList.value = []
      total.value = 0
    }
  } finally {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 状态改变
const onStatusChange = (tab: any) => {
  params.status = tab.key
  onRefresh()
}

// 筛选改变
const onFilterChange = (value: any) => {
  params.centerId = value.centerId || ''
  params.stationId = value.stationId || ''
  onRefresh()
}

// 显示筛选弹窗
const showFilterDialog = () => {
  // 可以在这里添加更多筛选选项的弹窗
  uni.showToast({
    title: '筛选功能开发中',
    icon: 'none',
  })
}

// 路由参数
const groupCode = ref('')

// 生命周期钩子
onLoad((options: any) => {
  // 获取路由参数
  if (options.status) {
    currentStatus.value = options.status
    params.status = options.status
  }
  if (options.groupCode) {
    groupCode.value = options.groupCode
  }

  // 使用 nextTick 确保组件已挂载后再初始化数据
  nextTick(() => {
    // 初始化数据
    onRefresh()
  })
})

// 页面显示时刷新数据
onShow(() => {
  // 只有在页面已经加载完成后才刷新数据，避免首次加载时重复请求
  if (orderList.value.length > 0) {
    console.log('页面显示，刷新工单列表数据')
    onRefresh()
  }
})
</script>

<style lang="scss" scoped>
.search-container {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  gap: 16rpx;

  :deep(.uv-search) {
    flex: 1;
  }

  .action-buttons {
    display: flex;
    gap: 16rpx;
    align-items: center;

    .action-btn {
      width: 64rpx;
      height: 64rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f8fafc;
      border-radius: 8rpx;
    }
  }
}
</style>
