<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检任务',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="bg-[#f4f7fc] flex flex-col w-full h-full">
    <!-- 固定部分 -->
    <view class="flex-none">
      <view class="bg-[#fff] border-1 border-solid border-[#fff] flex flex-col">
        <!-- 搜索框 -->
        <uv-search
          v-model="searchText"
          shape="round"
          :showAction="true"
          placeholder="请输入任务名称/任务编号搜索"
          @search="inputSearch()"
          @clear="inputSearch()"
          @custom="inputSearch()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <TreeSelect @onChange="onChangeIncludeChildAll" @onSelectOrg="onSelectOrg" />

        <!-- 筛选 时间 任务状态 -->
        <FilterOrderTimePriority
          orderDefaultLabel="任务状态"
          :showPrioritySelect="false"
          :tab-list="statusList"
          :defaultOrderStatus="params.status"
          @update:defaultOrderStatus="handleStatusUpdate"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
          @update:default-key="(val) => (defaultTimeKey = val)"
        />
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">任务列表</view>
      </view>

      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="!loadFinished"
        height="100%"
        :emptyText="'暂无任务数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <TaskItem :from="props.from || 'helper-allOrder'" :list="[item]" type="repair"></TaskItem>
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部按钮 -->
    <bottomBtn label="返回" @click="navigateBack()" />
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterOrderTimePriority from '@/components/FilterOrderTimePriority/index.vue'
import ScrollView from '@/components/scrollView/index.vue'
import TaskItem from '@/pages-server/inspection/components/taskItem.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'InspectionTask',
})

// 定义 props
const props = defineProps({
  from: {
    type: String,
    default: '',
  },
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const searchText = ref('')
const orderList = ref([])
const isFirstLoading = ref(false)
const loadMoreStatus = ref('loadmore')
const loadFinished = ref(false)
const defaultTimeKey = ref('year')

// 参数对象
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  orderNo: '',
  maintainName: '',
  frequency: '',
  cycle: '',
  status: '', // 优先等级 未发布:0 进行中:1 已完成:2
  providerId: '', // 服务站点id
  time: '',
  beginTime: '',
  endTime: '',
  includeChildAll: true,
  queryType: 3,
  keyword: '',
  timeList: [] as string[],
})

// 状态列表
const statusList = ref([
  { key: '', label: '全部' },
  { key: '1', label: '进行中' },
  { key: '2', label: '已完成' },
])

// 页面加载
onLoad(async (options) => {
  console.log('inspectionTask-options', options)
  await queryOrgTree()
  await getOrderStat()
  onRefresh()
})
// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}

// 搜索方法
const inputSearch = async () => {
  params.keyword = searchText.value
  onRefresh()
}

// 状态更新处理
const handleStatusUpdate = (status: string) => {
  params.status = status
}

// 状态变更
const onOrderChange = async (data: any) => {
  params.status = data.key
  params.pageNo = 1
  orderList.value = []
  onRefresh()
}

// 时间变更
const onTimeChange = (timeList: string[]) => {
  params.timeList = timeList
  onRefresh()
}

// 包含辖内变更
const onChangeIncludeChildAll = (value: boolean) => {
  params.pageNo = 1
  params.includeChildAll = value
  onRefresh()
}

// 机构选择
const onSelectOrg = (data: any) => {
  const userInfo = getUserInfo()
  params.providerId = data.id ? data.id : userInfo.orgId
  onRefresh()
}

// 刷新列表
const onRefresh = async () => {
  params.pageNo = 1
  loadFinished.value = false
  loadMoreStatus.value = 'loadmore'
  await getOrderList()
}

// 加载更多
const onLoadMore = async () => {
  if (loadFinished.value) return
  params.pageNo++
  loadMoreStatus.value = 'loading'
  await getOrderList()
}
// 获取任务列表
const getOrderList = async () => {
  try {
    isFirstLoading.value = params.pageNo === 1

    const requestParams = {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerQueryFlag: true,
    }

    const { data } = await httpPost('/drsp_elf/maintain/plan/page', requestParams)

    const newOrderList = data.result || []
    newOrderList.forEach((v: any) => {
      v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
      v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
    })

    if (params.pageNo === 1) {
      orderList.value = newOrderList
    } else {
      orderList.value = [...orderList.value, ...newOrderList]
    }

    loadFinished.value = orderList.value.length >= data.total
    loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
    isFirstLoading.value = false
  } catch (error) {
    console.error('getOrderList error:', error)
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}

// 获取工单维度的数量
const getOrderStat = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/maintain/plan/status/stat', params)
    console.log('getOrderStat data', data)
    // 这里可以根据需要处理状态统计数据
  } catch (error) {
    console.error('getOrderStat error:', error)
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree', { source: 'all' })
    const orgTree = data.result || []
    if (orgTree.length > 0) {
      params.providerId = orgTree[0].id
    }
  } catch (error) {
    console.error('queryOrgTree error:', error)
  }
}
</script>
<style lang="scss" scoped>
/* 页面样式已通过Tailwind CSS类名实现，无需额外样式 */
</style>
