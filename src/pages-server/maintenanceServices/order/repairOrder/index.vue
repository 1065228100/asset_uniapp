<!-- 维修工单列表页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '维修工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="bg-gray-100 flex flex-col w-full h-full">
    <!-- 固定部分 -->
    <view class="flex-none">
      <view class="bg-white border-1 border-solid border-white flex flex-col">
        <!-- <uv-search
          v-model="searchText"
          shape="round"
          :showAction="true"
          placeholder="请输入工单编号/设备名称/故障类型搜索"
          @search="inputSearch()"
          @clear="inputSearch()"
          @custom="inputSearch()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        /> -->

        <!-- 机构树 -->
        <TreeSelect
          ref="treeSelectRef"
          :isShowIncludeChildAll="isShowIncludeChildAll"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        />

        <!-- 筛选 时间 工单状态 -->
        <FilterSelect
          :isShowServiceScenario="true"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.customerOrderStatus"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          @onSceneChange="onSceneChange"
          @onServiceProviderChange="onServiceProviderChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
        />
      </view>

      <view class="flex justify-between items-center p-24rpx bg-gray-100">
        <view class="text-gray-700 text-32rpx font-medium">
          共
          <text class="text-blue-500 font-bold">{{ total }}</text>
          个工单
        </view>
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-gray-100">
      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="!loadFinished"
        height="100%"
        :emptyText="'暂无维修工单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <OrderItem :list="[item]" type="repair"></OrderItem>
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- <bottomBtn label="返回" @click="navigateBack()" /> -->
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterSelect from '@/components/FilterOrderTimePriority/filterSelect.vue'
import OrderItem from '../components/orderItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import debounce from 'lodash/debounce'

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const defaultTimeKey = ref('year') // 默认本年
const scrollViewRef = ref<any>(null)
const treeSelectRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true) // 添加首次加载状态
const isShowIncludeChildAll = ref(true) // 包含辖内
const total = ref(0)

// 防抖函数
let debouncedGetOrderList: any = null

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 参数配置和类型定义
interface OrderParams {
  pageNo: number
  pageSize: number
  customerOrderStatus: string
  customerOrderMergeStatus: string
  timeList: string[]
  customerId: string
  includeChildAll: boolean
  ignoreProvider: boolean
  sceneId: string
  tenantIds: string[]
  creator?: string | null
  abnormalFilter?: boolean
  beginTime: string
  endTime: string
  todoTaskQuery?: boolean
  [key: string]: any // 允许添加其他属性
}

// 参数配置
const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  customerOrderStatus: '',
  customerOrderMergeStatus: '',
  timeList: [] as string[],
  customerId: '',
  includeChildAll: true,
  ignoreProvider: true,
  sceneId: '', // 场景服务id
  tenantIds: [] as string[],
  beginTime: '',
  endTime: '',
})

// 获取路由参数中的包含辖内设置
const getRouteIncludeChildAll = () => {
  try {
    const pages = getCurrentPages()
    if (!pages || pages.length === 0) {
      console.warn('getCurrentPages() 返回空数组，页面可能还未完全加载')
      return true // 默认值
    }
    const currentPage = pages[pages.length - 1]
    // 使用类型断言来避免TypeScript类型错误
    const options = (currentPage as any)?.options || {}
    return options
  } catch (error) {
    console.error('获取路由参数失败:', error)
    return {} // 默认值
  }
}

// 计算属性
const computedStatusList = computed(() => {
  const routeOptions = getRouteIncludeChildAll()
  if (['moreOrder'].includes(routeOptions.goTo)) {
    return [
      { key: 'IN_PROGRESS', label: '服务中', desc: '服务中' },
      { key: 'READY_CONFIRM', label: '待确认', desc: '待确认' },
      { key: 'REJECTED', label: '已驳回', desc: '已驳回' },
      { key: 'READY_COMMENT', label: '待验收', desc: '待验收' },
    ]
  } else {
    return [
      { key: 'ERROR', label: '全部且不含异常', desc: '全部' },
      { key: 'REJECTED', label: '已驳回', desc: '已驳回' },
      { key: 'READY_CONFIRM', label: '待确认', desc: '待确认' },
      { key: 'IN_PROGRESS', label: '服务中', desc: '服务中' },
      { key: 'READY_COMMENT', label: '待验收', desc: '待验收' },
      { key: 'FINISH', label: '已完成', desc: '已完成' },
      { key: 'TERMINATION', label: '已终止', desc: '已终止' },
      { key: '', label: '全部', desc: '全部' },
    ]
  }
})

// 方法
// input搜索
const inputSearch = async () => {
  onRefresh()
}

// 点击选择包含辖内
const onChangeIncludeChildAll = (value: boolean) => {
  params.pageNo = 1
  params.includeChildAll = value
  onRefresh()
}

// 选择机构确定按钮
const onSelectOrg = (data: any) => {
  const userInfo = getUserInfo()
  params.customerId = data.id || userInfo.orgId
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  console.log('选择工单查询数据', data)
  // 全部且不含异常 传abnormalFilter 为true
  params.abnormalFilter = data.key === 'ERROR'
  if (data.key !== 'ERROR') {
    params.customerOrderStatus = data.key
  }
  params.pageNo = 1
  orderList.value = []
  onRefresh()
}

// 选择时间
const onTimeChange = (timeList: string[]) => {
  console.log('onTimeChange-timeList', timeList)
  params.timeList = timeList
  params.beginTime = timeList[0] // 确保beginTime和endTime也被更新
  params.endTime = timeList[1]
  onRefresh()
}

// 选择服务场景
const onSceneChange = (id: string) => {
  params.sceneId = id
  onRefresh()
}

/**
 * 选择服务商
 * @param id
 */
const onServiceProviderChange = (id: string) => {
  params.tenantIds = id ? [id] : []
  onRefresh()
}

// 刷新列表
const onRefresh = () => {
  params.pageNo = 1
  orderList.value = []
  // 如果没有定义 debouncedGetOrderList，才创建
  if (!debouncedGetOrderList) {
    debouncedGetOrderList = debounce(getOrderList, 200)
  }
  debouncedGetOrderList()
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
    loadMoreStatus.value = 'loading'
    // 根据搜索文本设置参数
    if (searchText.value) {
      // 如果是工单号格式，设置orderNo参数
      if (searchText.value.length >= 10) {
        params.orderNo = searchText.value
      } else {
        params.keyword = searchText.value
      }
    } else {
      params.orderNo = ''
      params.keyword = ''
    }

    console.log('getOrderList-params', params)
    // 调用维修工单API接口获取数据
    const requestParams = {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerOrderMergeStatus:
        params.customerOrderStatus === 'ERROR' ? '' : params.customerOrderStatus,
    }
    delete requestParams.customerOrderStatus
    requestParams.todoTaskQuery = requestParams.customerOrderMergeStatus === 'READY_CONFIRM'

    const { data } = await httpPost('/drsp_elf/customer/order/repair/page', requestParams)
    const resultOrderList = data.result || []

    orderList.value =
      params.pageNo === 1 ? resultOrderList : [...orderList.value, ...resultOrderList]
    total.value = data.total
    loadFinished.value = orderList.value.length >= data.total
    loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
    // 首次加载完成后，设置 isFirstLoading 为 false
    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
    if (!loadFinished.value) params.pageNo++
  } catch (error) {
    console.error('获取工单列表失败', error)
    loadFinished.value = true
    loadMoreStatus.value = 'nomore'
    isFirstLoading.value = false
  } finally {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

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

// 生命周期钩子
onLoad((query) => {
  console.log('repairOrder-query', query)

  // 查看更多页面跳进来的 工单状态默认处理中，全部工单 我的工单跳过来显示全部且不含异常
  params.customerOrderStatus = ['moreOrder'].includes(query.goTo) ? 'IN_PROGRESS' : 'ERROR'
  console.log('params', params, query)
  // 设置默认时间范围（默认本年）
  const today = new Date()
  const oneYearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000)
  params.timeList = [timeFormat(oneYearAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
  params.beginTime = params.timeList[0]
  params.endTime = params.timeList[1]

  // 我的工单要传creator
  const isFromMyOrder = ['myOrder'].includes(query.goTo)
  const userInfo = getUserInfo()
  if (isFromMyOrder) {
    params.creator = userInfo.userNo
  } else {
    // 全部工单传 null
    params.creator = null
  }
  params.customerId = userInfo.orgId

  // 初始化数据
  onRefresh() // 获取工单列表
})
</script>
<style lang="scss" scoped>
// 工具类样式
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.w-full {
  width: 100%;
}

.h-full {
  height: 100%;
}

.flex-1 {
  flex: 1;
}

.flex-none {
  flex: none;
}

.flex {
  display: flex;
}

.flex-col {
  flex-direction: column;
}

.overflow-hidden {
  overflow: hidden;
}

.bg-gray-100 {
  background-color: #f4f7fc;
}

.bg-white {
  background-color: #fff;
}

.border-1 {
  border-width: 1px;
}

.border-solid {
  border-style: solid;
}

.border-white {
  border-color: #fff;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.p-24rpx {
  padding: 24rpx;
}

.text-gray-700 {
  color: #1e293b;
}

.text-32rpx {
  font-size: 32rpx;
}

.font-medium {
  font-weight: 500;
}

.text-blue-500 {
  color: #207df5;
}

.font-bold {
  font-weight: bold;
}
</style>

<style lang="scss">
.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
