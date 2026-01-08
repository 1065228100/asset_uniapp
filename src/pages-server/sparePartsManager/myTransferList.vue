<route lang="json5">
{
  style: {
    navigationBarTitleText: '我的移交单',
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
          placeholder="请输入单号搜索"
          @search="onSearchRefresh()"
          @clear="onSearchRefresh()"
          @custom="onSearchRefresh()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <!-- <TreeSelect
          ref="treeSelect"
          :isShowIncludeChildAll="isShowIncludeChildAll"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        /> -->

        <!-- 发起/接受筛选按钮 -->
        <view class="filter-type-container">
          <view class="filter-type-wrapper">
            <view
              class="filter-type-btn"
              :class="{ 'filter-type-btn-active': params.filterType === 'creator' }"
              @tap="onFilterTypeChange('creator')"
            >
              我发起的
            </view>
            <view
              class="filter-type-btn"
              :class="{ 'filter-type-btn-active': params.filterType === 'receiver' }"
              @tap="onFilterTypeChange('receiver')"
            >
              我接受的
            </view>
          </view>
        </view>

        <!-- 筛选 时间 工单状态 -->
        <FilterOrderTimePriority
          :showPrioritySelect="false"
          :tab-list="tabList"
          :defaultOrderStatus="params.status"
          @update:defaultOrderStatus="(val) => (params.status = val)"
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
      <ScrollView
        class="w-full h-full pt-[30rpx]"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        :height="'auto'"
        :emptyText="'暂无工单数据'"
        :emptyButtonText="'添加记录'"
        :isFirstLoading="isFirstLoading"
        @loadMore="loadMoreData"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <TransferItem goto="transferDetail" :list="[item]" from="myTransferList" />
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottom-btn-container">
      v-if="AddOrder"
      <view class="bottom-btn" @tap="addOrder">
        <text>新建货品申领单</text>
      </view>
    </view>
    <view v-else class="bottom-btn-container">
      <view class="bottom-btn" @tap="goBack">
        <text>返回</text>
      </view>
    </view> -->
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterOrderTimePriority from '@/components/FilterOrderTimePriority/index.vue'
import TransferItem from '@/pages-server/sparePartsManager/components/transferItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import { TransferStatusList } from './formDes.js'
// import { hasPermission } from '@/utils/permissions'



// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const repairOrgTree = ref<any[]>([])
const defaultTimeKey = ref('year') // 默认本月
const scrollViewRef = ref<any>(null)

// 滚动加载相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)
const hasMore = ref(true)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const refresherTriggered = ref(false)
const isFirstLoading = ref(true)
// const isShowIncludeChildAll = ref(true) // 包含辖内
const total = ref(0)
// 标签页相关
const active = ref(0)
const tabList = ref([])
const index = ref(0)

// 参数配置
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  status: null,
  keyword: '',
  // includeChildAll: true,
  // queryType: 3,
  timeList: [] as string[],
  beginTime: '',
  endTime: '',
  orderNo: null,
  filterType: 'creator', // 筛选类型：creator-我发起的，receiver-我接受的
  // customerTenantId: '',
  // providerId: '',
})

// 计算属性 - 使用formDes.js中的枚举值
const computedStatusList = computed(() => {
  return [
    {
      label: '全部',
      key: null,
    },
    ...TransferStatusList.map(item => ({
      label: item.name,
      key: item.key,
    }))
  ]
})

// 判断是否有新建订单权限
const from = ref('')
// const AddOrder = computed(() => {
//   return hasPermission('AddOrder') && from.value !== 'moreOrder'
// })

// 选择服务商
// const onServiceProviderChange = (id) => {
//   params.customerTenantId = id
//   onRefresh()
// }

// 搜索刷新（使用防抖）
const onSearchRefresh = async () => {
  // 重置页码和加载状态
  currentPage.value = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用防抖版本的函数
  debouncedGetTransferList(true)
}

// 下拉刷新
const onRefresh = async () => {
  // 显示刷新中状态
  refresherTriggered.value = true

  try {
    // 重置页码和加载状态
    currentPage.value = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await getTransferList()

    // 提示刷新成功
    // uni.showToast({
    //   title: '刷新成功',
    //   icon: 'success',
    //   duration: 1000,
    // })
  } catch (error) {
    console.error('刷新数据失败', error)
    uni.showToast({
      title: '刷新失败，请重试',
      icon: 'none',
    })
  } finally {
    // 结束刷新状态
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
    refresherTriggered.value = false
  }
}

// 加载更多数据
const loadMoreData = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  getTransferList(false)
}

// 获取移交单列表
const getTransferList = async (reset = true) => {
  loadMoreStatus.value = 'loading'

  // 获取用户信息
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)

  // 准备请求参数
  const requestParams: any = {
    pageNo: reset ? 1 : currentPage.value,
    pageSize: pageSize.value,
  }

  // 根据筛选类型添加用户参数
  if (params.filterType === 'creator') {
    // 我发起的：传creator参数
    requestParams.creator = storeUserInfo.value.userId
  } else if (params.filterType === 'receiver') {
    // 我接受的：传userId参数
    requestParams.userId = storeUserInfo.value.userId
  }

  // 如果有开始时间，则添加beginTime参数
  if (params.beginTime) {
    requestParams.beginTime = params.beginTime
  }

  // 如果有结束时间，则添加endTime参数
  if (params.endTime) {
    requestParams.endTime = params.endTime
  }

  // 如果status不为空，则添加flowStatus参数
  if (params.status !== null && params.status !== '') {
    requestParams.flowStatus = params.status
  }

  // 如果有搜索单号，则添加orderNo参数
  if (searchText.value && searchText.value.trim()) {
    requestParams.orderNo = searchText.value.trim()
  }

  // 如果有服务站ID，则添加providerId参数
  // if (params.providerId) {
  //   requestParams.providerId = params.providerId
  // }

  // 添加包含辖内参数
  // requestParams.includeChildAll = params.includeChildAll

  const res = await httpPost('/drsp_elf/equipment/transfer/order/page', requestParams)

  if (res.code === 0) {
    const { result, total } = res.data

    // 更新数据
    if (reset) {
      // 使用展开运算符创建新数组，确保响应式更新
      orderList.value = [...(result || [])]
      currentPage.value = 1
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
}

// 防抖控制变量
let debounceTimer: number | null = null

// 防抖版本的 getTransferList 函数
const debouncedGetTransferList = (reset = true, delay = 300) => {
  // 清除之前的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // 设置新的定时器
  debounceTimer = setTimeout(() => {
    getTransferList(reset)
    debounceTimer = null
  }, delay)
}

// 获取移交单状态统计 - 使用formDes.js中的枚举
const getTransferStatusStat = async (shouldLoadData = true) => {
  const filteredStatusList = TransferStatusList.filter(item =>
    ['READY_CONFIRM', 'FINISH', 'CLOSE'].includes(item.key)
  )

  // 添加"全部"选项作为第一个选项，修正数据结构为 { key, label }
  tabList.value = [
    { key: '', label: '全部' },
    ...filteredStatusList.map(item => ({
      key: item.key,
      label: item.name
    }))
  ]

  if (shouldLoadData && tabList.value.length > 0) {
    params.status = tabList.value[0].key
    await getTransferList()
  }
}

// 获取服务站列表
// const queryOrgTree = async () => {
//   try {
//     // 使用 httpGet 替换原来的 getProviderChildTree
//     const res = await httpGet('/drsp_elf/org/provider/tree', {
//       source: 'all',
//     })

//     if (res.code === 0) {
//       const orgTree = res.data.result || []
//       if (orgTree.length > 0) {
//         params.providerId = orgTree[0].id
//       }
//       repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
//     }
//   } catch (error) {
//     console.error('获取服务站列表失败', error)
//   }
// }

// 点击选择包含辖内
// const onChangeIncludeChildAll = (value: boolean) => {
//   currentPage.value = 1
//   params.includeChildAll = value
//   hasMore.value = true
//   loadMoreStatus.value = 'loadmore'

//   // 使用防抖版本的函数
//   debouncedGetTransferList(true)
// }

// 选择机构确定按钮
// const onSelectOrg = (data: any) => {
//   params.providerId = data.id || ''
//   currentPage.value = 1
//   hasMore.value = true
//   loadMoreStatus.value = 'loadmore'

//   // 使用防抖版本的函数
//   debouncedGetTransferList(true)
// }

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  params.status = data.key
  currentPage.value = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用防抖版本的函数
  debouncedGetTransferList(true)
}

// 选择时间
const onTimeChange = (timeList: any) => {
  params.timeList = timeList

  // 将时间列表转换为开始时间和结束时间
  if (timeList && timeList.length === 2) {
    params.beginTime = timeList[0]
    params.endTime = timeList[1]
  } else {
    params.beginTime = ''
    params.endTime = ''
  }

  // 重置页码和加载状态
  currentPage.value = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用防抖版本的函数
  debouncedGetTransferList(true)
}

// 筛选类型切换
const onFilterTypeChange = (type: 'creator' | 'receiver') => {
  if (params.filterType === type) return

  params.filterType = type
  currentPage.value = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用防抖版本的函数
  debouncedGetTransferList(true)
}

// 切换标签
const beforeChange = async (item) => {
  if (item.index === index.value) return

  index.value = item.index
  params.status = tabList.value[item.index].key
  currentPage.value = 1

  // 强制清空数据并触发响应式更新
  orderList.value = []
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  await getTransferList()
}

// 返回上一页
const goBack = () => {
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

// 添加页面初始化标志
// const isPageInitialized = ref(false)

// 页面加载时执行
onLoad((query) => {
  from.value = query?.from || ''

  // 设置默认时间范围为过去30天到今天
  // const today = new Date()
  // const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  // params.beginTime = timeFormat(thirtyDaysAgo, 'YYYY-MM-DD')
  // params.endTime = timeFormat(today, 'YYYY-MM-DD')
  // params.timeList = [params.beginTime, params.endTime]

  // 包含辖内设置
  // if ([false, 'false'].includes(query?.includeChildAll)) {
  //   params.includeChildAll = false
  //   isShowIncludeChildAll.value = false
  // }

  // 初始化数据 - 只在页面加载时调用一次
  // if (!isPageInitialized.value) {
  //   isPageInitialized.value = true
  //   getTransferStatusStat()
  // }
})

// 页面显示时执行
onShow(() => {
  // 只有在页面已经初始化后，才在页面显示时刷新数据
  // if (isPageInitialized.value) {
    // 不重新获取状态统计，只刷新列表数据
    getTransferList(true)
    getTransferStatusStat()
  // }
})
</script>

<style lang="scss" scoped>
.bottom-btn-container {
  width: 100%;
  height: 120rpx;
  padding: 15rpx 30rpx;
  background-color: #fff;
  box-sizing: border-box;
  border-top: 1rpx solid #eef2f6;
}

.bottom-btn {
  width: 100%;
  height: 90rpx;
  background-color: #4080ff;
  border-radius: 45rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 32rpx;

  &:active {
    opacity: 0.8;
  }
}

.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}

.order-tablist {
  margin: 0rpx 20rpx;
  position: sticky;
}

.custom-scroll-view {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

// 筛选类型按钮样式
.filter-type-container {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fff;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f1f1f1;
}

.filter-type-wrapper {
  display: flex;
  background-color: #f5f5f5;
  border-radius: 16rpx;
  padding: 4rpx;
  width: 100%;
}

.filter-type-btn {
  flex: 1;
  text-align: center;
  padding: 16rpx 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #666666;
  transition: all 0.2s ease;

  &.filter-type-btn-active {
    background-color: #1890ff;
    color: #ffffff;
    font-weight: 500;
  }

  &:active {
    opacity: 0.8;
  }
}
</style>
