<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单池列表',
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
        </view>
      </view>

      <!-- 中心工位筛选 -->
      <CenterStationFilter v-model="filterValue" @change="onFilterChange" />

      <!-- 工单列表标题 -->
      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">工单池列表 ({{ total }})</view>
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
            <DutyOrderItem
              :item="item"
              :groupCode="groupCode"
              showGrabButton
              @snatch-success="handleSnatchSuccess"
            />
          </view>
        </template>
      </ScrollView>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
// @ts-ignore
import DutyOrderItem from '@/components/orderItem/dutyOrderItem.vue'
// @ts-ignore
import CenterStationFilter from './components/CenterStationFilter.vue'
// @ts-ignore
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat } from '@/utils/index'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const total = ref(0)
const filterValue = ref({
  centerId: '',
  stationId: '',
})
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true)
const groupCode = ref('')

// 用户信息
const userStore = useUserStore()
const currentProviderId = computed(() => {
  const info = userStore.userInfo || {}
  return info.providerId || info.orgId || ''
})

// 参数配置
interface OrderPoolParams {
  pageNo: number
  pageSize: number
  keyword: string
  centerId: string
  stationId: string
  engineerQueryFlag: boolean
  queryType: number
  providerId: string
}

const params = reactive<OrderPoolParams>({
  pageNo: 1,
  pageSize: 10,
  keyword: '',
  centerId: '',
  stationId: '',
  engineerQueryFlag: true,
  queryType: 5,
  providerId: '',
})

const ensureProviderId = () => {
  if (params.providerId) return true
  if (currentProviderId.value) {
    params.providerId = currentProviderId.value
    return true
  }
  uni.showToast({
    title: '缺少服务站信息',
    icon: 'none',
  })
  return false
}

watch(
  () => currentProviderId.value,
  (val) => {
    if (val && !params.providerId) {
      params.providerId = val
    }
  },
  { immediate: true },
)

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

// 获取工单池列表
const getOrderList = async () => {
  if (!ensureProviderId()) {
    loadMoreStatus.value = 'nomore'
    isFirstLoading.value = false
    return
  }

  try {
    const paramsCopy = {
      ...params,
      keyword: searchText.value,
    }

    const res: any = await httpPost('/drsp_elf/aggregate/ready_accept/list', paramsCopy)
    const { result = [], total: totalCount = 0 } = res.data || {}

    const formattedList = (result || []).map((item: any) => ({
      ...item,
      implementDate: item.implementDate ? timeFormat(item.implementDate, 'YYYY-MM-DD') : '-',
      publishTime: item.publishTime ? timeFormat(item.publishTime, 'YYYY-MM-DD HH:mm:ss') : '-',
      timeSlot: item.timeSlot || item.shiftTime || '-',
      shiftInfo: item.shiftInfo || item.shiftName || '-',
    }))

    orderList.value = params.pageNo === 1 ? formattedList : [...orderList.value, ...formattedList]
    total.value = totalCount
    loadFinished.value = orderList.value.length >= totalCount

    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
  } catch (error) {
    console.error('获取工单池列表失败', error)
    loadFinished.value = true
    isFirstLoading.value = false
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

// 筛选变化
const onFilterChange = (value: any) => {
  params.centerId = value.centerId || ''
  params.stationId = value.stationId || ''
  onRefresh()
}

// 抢单成功回调
const handleSnatchSuccess = () => {
  onRefresh()
}

// 生命周期钩子
onLoad((options: any) => {
  if (options?.providerId) {
    params.providerId = options.providerId
  }
  if (options?.groupCode) {
    groupCode.value = options.groupCode
  }
  onRefresh()
})

onShow(() => {
  if (orderList.value.length > 0) {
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
}
</style>
