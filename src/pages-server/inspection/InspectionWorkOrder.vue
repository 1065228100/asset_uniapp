<!-- 巡检工单列表页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检工单',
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
          placeholder="请输入任务名称/网点名称/工单号搜索"
          @search="inputSearch()"
          @clear="inputSearch()"
          @custom="inputSearch()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <TreeSelect
          ref="treeSelectRef"
          :isShowIncludeChildAll="isShowIncludeChildAll"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        />

        <!-- 筛选 时间 工单状态 -->
        <FilterSelect
          :isShowServiceScenario="false"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.customerOrderMergeStatus"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          @onServiceProviderChange="onServiceProviderChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
        />
      </view>

      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">
          共
          <text class="text-[#207df5] font-bold">{{ total }}</text>
          个工单
        </view>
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
        :emptyText="'暂无巡检工单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <OrderItem :from="from || 'helper-allOrder'" :list="[item]" type="repair"></OrderItem>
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
import FilterSelect from '@/components/FilterOrderTimePriority/filterSelect.vue'
import OrderItem from '@/pages-server/inspection/components/orderItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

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
const treeSelectRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true) // 添加首次加载状态
const isShowIncludeChildAll = ref(true) // 包含辖内
const total = ref(0)

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 参数配置和类型定义
interface OrderParams {
  pageNo: number
  pageSize: number
  customerOrderMergeStatus: string | null
  keyword: string
  includeChildAll: boolean
  queryType: number
  timeList: string[]
  tenantIds: string[]
  providerId: string
  beginTime: string
  endTime: string
  orderNo: any
  engineerQueryFlag?: boolean
  [key: string]: any // 允许添加其他属性
}

// 参数配置
const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  customerOrderMergeStatus: null,
  keyword: '',
  includeChildAll: true,
  queryType: 3,
  timeList: [] as string[],
  tenantIds: [] as string[],
  providerId: '',
  beginTime: '',
  endTime: '',
  orderNo: null,
  engineerQueryFlag: false,
})

// 计算属性
const computedStatusList = computed(() => {
  return [
    {
      label: '全部',
      key: null,
    },
    {
      label: '服务中',
      key: 'IN_PROGRESS',
    },
    {
      label: '待验收',
      key: 'READY_COMMENT',
    },
    {
      label: '已完成',
      key: 'FINISH',
    },
  ] // 状态list
})

// 获取路由参数中的包含辖内设置
// 注意：此函数应该在页面生命周期钩子中调用，如onMounted或onLoad
// 避免在组件初始化时立即调用，因为此时页面可能还未完全加载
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
    const str = options.includeChildAll
    return ![false, 'false'].includes(str)
  } catch (error) {
    console.error('获取路由参数失败:', error)
    return true // 默认值
  }
}

// 监听包含辖内的变化（移除immediate，避免在页面未完全加载时执行）
watch(
  () => getRouteIncludeChildAll(),
  (val) => {
    if (!val) {
      params.includeChildAll = false
      isShowIncludeChildAll.value = false
    }
  },
)

// 方法
// input搜索
const inputSearch = async () => {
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
    // 根据搜索文本设置参数，与源文件保持一致
    if (searchText.value.includes('XJ') && searchText.value.length === 14) {
      params.orderNo = searchText.value
      params.keyword = ''
    } else {
      params.orderNo = null
      params.keyword = searchText.value
    }

    console.log('getOrderList-params', params)
    // 调用巡检工单API接口获取数据，与源文件保持一致的接口路径
    const { data } = await httpPost('/drsp_elf/inspect/order/page', {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerQueryFlag: true,
    })
    const resultOrderList = data.result || []
    resultOrderList.forEach((v: any) => {
      v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
      v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
    })
    orderList.value =
      params.pageNo === 1 ? resultOrderList : [...orderList.value, ...resultOrderList]
    total.value = data.total
    loadFinished.value = orderList.value.length >= data.total
    // 首次加载完成后，设置 isFirstLoading 为 false
    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
  } catch (error) {
    console.error('获取工单列表失败', error)
    loadFinished.value = true
    isFirstLoading.value = false
  } finally {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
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
  const userInfo = getUserInfo()
  params.providerId = data.id || userInfo.orgId
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  params.customerOrderMergeStatus = data.key
  orderList.value = [] // 清空列表，确保重新加载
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
  console.log('inspectionWorkOrder-query', query)
  // 如果是参与工单，设置工程师查询标志，与源文件保持一致
  if (props.from === 'participationOrder') {
    params.engineerQueryFlag = true
  }

  // 设置默认时间范围，与源文件保持一致
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  params.timeList = [timeFormat(thirtyDaysAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
  params.beginTime = params.timeList[0]
  params.endTime = params.timeList[1]

  // 在onLoad中正确获取路由参数并初始化包含辖内设置
  // 直接从query参数中获取includeChildAll，这是正确的获取路由参数的方式
  const includeChildAllFromRoute = query?.includeChildAll
  const shouldIncludeChildAll = ![false, 'false'].includes(includeChildAllFromRoute)

  isShowIncludeChildAll.value = shouldIncludeChildAll
  if (!shouldIncludeChildAll) {
    params.includeChildAll = false
  }

  // 初始化数据
  queryOrgTree() // 获取组织树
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
</style>

<style lang="scss">
.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
