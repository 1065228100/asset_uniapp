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
        <uv-search
          v-model="searchText"
          shape="round"
          :showAction="true"
          placeholder="请输入任务名称/任务编号搜索"
          @search="onRefresh()"
          @clear="onRefresh()"
          @custom="onRefresh()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <TreeSelect @onChange="onChangeIncludeChildAll" @onSelectOrg="onSelectOrg" />

        <!-- 筛选 时间 工单状态 -->
        <FilterOrderTimePriority
          orderDefaultLabel="任务状态"
          :showPrioritySelect="false"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.status"
          @update:defaultOrderStatus="handleStatusUpdate"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
          @update:default-key="(val) => (defaultTimeKey = val)"
        />
      </view>

      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">任务列表</view>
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
        :emptyText="'暂无任务数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <TaskItem :from="from || 'helper-allOrder'" :list="[item]"></TaskItem>
          </view>
        </template>
      </ScrollView>
    </view>

    <bottomBtn label="返回" @click="navigateBack()" />
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterOrderTimePriority from '@/components/FilterOrderTimePriority/index.vue'
import TaskItem from './components/taskItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义props
const props = defineProps({
  from: {
    type: String,
    default: '',
  },
})

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const repairOrgTree = ref<any[]>([])
const defaultTimeKey = ref('year') // 默认本月
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true) // 添加首次加载状态

// 参数配置和类型定义
interface OrderParams {
  pageNo: number
  pageSize: number
  orderNo: string
  maintainName: string
  frequency: string
  cycle: string
  status: string // 优先等级 未发布:0 进行中:1 已完成:2
  providerId: string // 服务站点id
  time: string
  beginTime: string
  endTime: string
  includeChildAll: boolean
  queryType: number
  keyword: string
  timeList: string[]
  [key: string]: any // 允许添加其他属性
}

// 参数配置
const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  orderNo: '',
  maintainName: '',
  frequency: '',
  cycle: '',
  status: '', //优先等级 未发布:0 进行中:1 已完成:2
  providerId: '', //服务站点id
  time: '',
  beginTime: '',
  endTime: '',
  includeChildAll: true,
  queryType: 3,
  keyword: '',
  timeList: [] as string[],
})

// 状态列表
const statusList = reactive([
  { name: '全部', num: '', active: true, value: '' },
  { name: '未发布', num: '', active: false, value: 0 },
  { name: '进行中', num: '', active: false, value: 1 },
  { name: '已完成', num: '', active: false, value: 2 },
])

// 计算属性
const computedStatusList = computed(() => {
  return statusList.map((item) => {
    return {
      label: item.name,
      key: item.value,
    }
  })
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

// 加载列表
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
    params.keyword = searchText.value
    console.log('getOrderList-params', params)
    // 调用巡检任务API接口获取数据
    const { data } = await httpPost('/drsp_elf/maintain/plan/page', {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
    })
    const resultOrderList = data.result || []
    resultOrderList.forEach((v: any) => {
      v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
      v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
    })
    orderList.value =
      params.pageNo === 1 ? resultOrderList : [...orderList.value, ...resultOrderList]
    loadFinished.value = orderList.value.length >= data.total
    // 首次加载完成后，设置 isFirstLoading 为 false
    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
  } catch (error) {
    console.error('获取任务列表失败', error)
    loadFinished.value = true
    isFirstLoading.value = false
  } finally {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 获取工单维度的数量
const getOrderStat = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/maintain/plan/status/stat', params)
    console.log('getOrderStat data', data)
    let numList = data?.result || []
    let allNum = 0
    // 数量赋值
    numList.forEach((e: any) => {
      let target = statusList.find((status) => {
        return String(status.value) == e.status
      })
      if (target) {
        target.num = e.num || 0
        allNum += e.num
      }
    })
    statusList.forEach((e) => {
      if (e.value === '') {
        e.num = String(allNum)
      }
    })
    console.log('statusList', statusList)
  } catch (error) {
    console.error('获取任务统计失败', error)
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    // 调用实际的API接口获取组织树数据
    const { data } = await httpGet('/drsp_elf/provider/child_tree', { source: 'all' })

    const orgTree = data.result || []
    if (orgTree.length > 0) {
      params.providerId = orgTree[0].id
    }
    repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
  } catch (error) {
    console.error('获取服务站列表失败', error)
  }
}

// 点击选择包含辖内
const onChangeIncludeChildAll = (value: boolean) => {
  params.pageNo = 1
  params.includeChildAll = value
  onRefresh()
}

// 选择机构确定按钮
const onSelectOrg = (data: any) => {
  params.providerId = data.id || params.providerId // 如果没有选择，保持原有的providerId
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  // 全部且不含异常 传abnormalFilter 为true
  params.status = data.key
  params.pageNo = 1
  orderList.value = []
  await onRefresh()
}

// 选择时间
const onTimeChange = (timeList: string[]) => {
  console.log('onTimeChange-timeList', timeList)
  params.timeList = timeList
  params.beginTime = timeList[0] // 确保beginTime和endTime也被更新
  params.endTime = timeList[1]
  onRefresh()
}

// 页面选项
const pageOptions = ref({
  from: '',
})

// 生命周期钩子
onLoad((query) => {
  pageOptions.value.from = query?.from || ''
  console.log('inspectionTasks-pageOptions', query, pageOptions.value.from)

  // 设置动态导航栏标题
  uni.setNavigationBarTitle({
    title: '巡检任务',
  })

  // 设置默认时间范围为过去30天到今天
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  params.timeList = [timeFormat(thirtyDaysAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
  params.beginTime = params.timeList[0]
  params.endTime = params.timeList[1]

  // 初始化数据
  queryOrgTree() // 获取组织树
  getOrderStat() // 获取任务统计
  onRefresh() // 获取任务列表
})

// 用于页面返回
const navigateBack = () => {
  uni.navigateBack({
    delta: 1,
    fail: () => {
      // 如果没有可返回的页面，则跳转到首页
      uni.switchTab({
        url: '/pages/order/index',
      })
    },
  })
}

// 处理状态更新
function handleStatusUpdate(newStatus: string) {
  if (newStatus !== params.status) {
    console.log('任务状态从', params.status, '变更为', newStatus)
    params.status = newStatus
  }
}
</script>

<style lang="scss">
.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
