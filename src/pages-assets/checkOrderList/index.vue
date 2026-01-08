<route lang="json5">
{
  style: {
    navigationBarTitleText: '资产摸底',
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
          actionText="搜索"
          placeholder="请输入任务名称/网点名称/工单号搜索"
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
        <view class="text-[#1e293b] text-[32rpx] font-medium">工单列表</view>
        <uv-checkbox-group
          v-model="checkTimeoutValue"
          @change="onlyTimeoutChange"
          :customStyle="{ flex: 'initial' }"
        >
          <uv-checkbox
            shape="square"
            name="timeout"
            label="仅超时"
            labelSize="32rpx"
            labelColor="#64748b"
          ></uv-checkbox>
        </uv-checkbox-group>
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
            <OrderItem :from="from || 'helper-allOrder'" :list="[item]" type="repair"></OrderItem>
          </view>
        </template>
      </ScrollView>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted, watch } from 'vue'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterOrderTimePriority from '@/components/FilterOrderTimePriority/index.vue'
import OrderItem from '@/businessCom/order/orderItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat } from '@/utils/index'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getProviderChildTree, getAllInspectOrderPage, getOrderStat } from '@/service/app/store'
import { OrderStatus } from '@/utils/dataDict'

// 注释掉实际引入，稍后在组件迁移时再添加
// import { timeFormat } from '@/utils'

// 临时的timeFormat函数，用于演示
// const timeFormat = (
//   date: Date | string | number,
//   format: string = 'YYYY-MM-DD HH:mm:ss',
// ): string => {
//   const d = date instanceof Date ? date : new Date(date)
//   return d.toISOString().split('T')[0] // 简化版，仅返回YYYY-MM-DD格式
// }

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
const checkTimeoutValue = ref<string[]>([]) // 添加复选框组的数据绑定

// 参数配置和类型定义
interface OrderParams {
  pageNo: number
  pageSize: number
  status: string
  keyword: string
  includeChildAll: boolean
  queryType: number
  timeList: string[]
  responseStatus: string
  providerId: string
  beginTime: string
  endTime: string
  orderNo: any
  engineerQueryFlag?: boolean
  abnormalFilter?: boolean
  [key: string]: any // 允许添加其他属性
}

// 参数配置
const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  status: 'ERROR',
  keyword: '',
  includeChildAll: true,
  queryType: 3,
  timeList: [] as string[],
  responseStatus: '',
  providerId: '',
  beginTime: '',
  endTime: '',
  orderNo: null,
  engineerQueryFlag: false, // 添加与旧页面一致的字段
  source: 3,
})

// 状态列表
const statusList = reactive([
  { statusDesc: '全部', num: '0', active: false, value: '' },
  { statusDesc: '未完成', num: '0', active: false, value: 0 },
  { statusDesc: '已完成', num: '0', active: false, value: 1 },
  { statusDesc: '已终止', num: '0', active: false, value: 2 },
])

// 计算属性
const computedStatusList = computed(() => {
  // 使用已引入的OrderStatus对象
  let orderStatusList = Object.values(OrderStatus)
  // 过滤掉'待确认'和'待回复'状态，与旧页面保持一致
  orderStatusList = orderStatusList.filter((item) => {
    return !['待确认', '待回复'].includes(item.label)
  })
  return [
    { key: 'ERROR', label: '全部且不含异常', desc: '全部且不含异常' },
    ...orderStatusList,
    { label: '全部', desc: '全部', key: '' },
  ]
})

// 监听params.responseStatus的变化，同步更新复选框状态
watch(
  () => params.responseStatus,
  (newVal) => {
    checkTimeoutValue.value = newVal === '1' ? ['timeout'] : []
  },
  { immediate: true }, // 立即执行一次，确保初始状态正确
)

// 方法
// 超时改变事件
const onlyTimeoutChange = () => {
  // 根据复选框是否选中来设置responseStatus值
  params.responseStatus = checkTimeoutValue.value.includes('timeout') ? '1' : ''
  console.log('仅超时状态改变:', params.responseStatus)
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
    // 显示加载中提示
    // uni.showLoading({
    //   title: '数据加载中',
    // })

    if (searchText.value.includes('XJ') && searchText.value.length === 14) {
      params.orderNo = searchText.value
      params.keyword = null
    } else {
      params.orderNo = null
      params.keyword = searchText.value
    }
    const status = params.status === 'ERROR' ? '' : params.status
    console.log('getOrderList-params', params)
    // 调用实际API接口获取数据
    const { data } = await getAllInspectOrderPage({
      data: {
        ...params,
        status,
        beginTime: params.timeList[0],
        endTime: params.timeList[1],
      },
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
    console.error('获取工单列表失败', error)
    // 移除对不存在的loading属性的设置
    loadFinished.value = true
    isFirstLoading.value = false
  } finally {
    // 隐藏加载中提示
    // uni.hideLoading()

    // 调用暴露的finishRefresh方法结束刷新状态
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 获取工单维度的数量
const getOrderStatData = async () => {
  try {
    const paramsCopy = { ...params }
    // 安全删除可能不存在的属性
    if ('priorityLevel' in paramsCopy) {
      delete paramsCopy.priorityLevel
    }

    // 调用实际API获取工单统计数据
    const { data } = await getOrderStat(paramsCopy)

    if (data.mergeStatusStat && data.mergeStatusStat.length) {
      data.mergeStatusStat.forEach((v: any) => (v.active = false))
      statusList.splice(
        0,
        statusList.length,
        {
          num: data.allNum.toString(),
          value: '',
          statusDesc: '全部',
          active: true,
        },
        ...data.mergeStatusStat,
      )
    }
  } catch (error) {
    console.error('获取工单统计失败', error)
    // 错误处理静默，与旧页面保持一致
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    // 调用实际的API接口获取组织树数据
    const { data } = await getProviderChildTree({ source: 'all' })

    const orgTree = data.result || []
    if (orgTree.length > 0) {
      params.providerId = orgTree[0].id
    }
    repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
  } catch (error) {
    console.error('获取服务站列表失败', error)
    // 错误处理与旧页面保持一致，即使失败也保持无信息提示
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
  params.providerId = data.id || '' // 替换成实际的用户信息
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  // 全部且不含异常 传abnormalFilter 为true
  params.abnormalFilter = data.key === 'ERROR'
  if (data.key !== 'ERROR') {
    params.status = data.key
  }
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

// 获取数字展示
const getItemNum = (obj: any) => {
  const num = (obj.num || '0') + ''
  const item = { text: num, show: false }
  if (parseInt(num) > 0) {
    item.show = true
  }
  if (parseInt(num) > 99) {
    item.text = '99+'
  }
  return item
}

const pageOptions = ref({
  from: '',
})
// 生命周期钩子
// onLoad((query) => {
//   pageOptions.value.from = query?.from || ''
// })

onLoad((query) => {
  pageOptions.value.from = query?.from || ''
  // 如果是参与工单，设置工程师查询标志
  if (pageOptions.value.from === 'participationOrder') {
    params.engineerQueryFlag = true
  }

  // 设置默认时间范围为过去30天到今天(与旧页面保持一致)
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  console.log('thirtyDaysAgo', thirtyDaysAgo)
  console.log('today', today)
  // 修复类型问题，确保timeFormat接收的是字符串类型
  params.timeList = [timeFormat(thirtyDaysAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
  params.beginTime = params.timeList[0]
  params.endTime = params.timeList[1]

  // 初始化复选框状态
  checkTimeoutValue.value = params.responseStatus === '1' ? ['timeout'] : []

  // 初始化数据
  queryOrgTree() // 获取组织树
  onRefresh() // 获取工单列表
  getOrderStatData() // 获取工单统计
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
  // 这里可以添加额外逻辑，比如记录日志或进行验证
  if (newStatus !== params.status) {
    console.log('工单状态从', params.status, '变更为', newStatus)
    params.status = newStatus
  }
}
</script>

<style lang="scss">
.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
