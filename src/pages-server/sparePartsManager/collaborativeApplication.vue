<route lang="json5">
{
  style: {
    navigationBarTitleText: '协同申请',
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
          @search="onRefresh()"
          @clear="onRefresh()"
          @custom="onRefresh()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <TreeSelect
          ref="treeSelect"
          :isShowIncludeChildAll="isShowIncludeChildAll"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        />

        <!-- 筛选 时间 工单状态 -->
        <FilterSelect
          :isShowServiceScenario="false"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.status"
          @update:defaultOrderStatus="(val) => (params.status = val)"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          @onSceneChange="onSceneChange"
          @onServiceProviderChange="onServiceProviderChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
          @update:default-key="(val) => (defaultTimeKey = val)"
          serviceDefaultLabel="客户商"
        />
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <ScrollView
        class="w-full h-full pt-[20rpx]"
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
            <SparePartItem goto="flowOrderDetail" :list="[item]" from="CollaborativeApplication" />
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-btn-container">
      <!-- v-if="AddOrder" -->
      <view class="bottom-btn" @tap="addOrder">
        <text>新建流转单</text>
      </view>
    </view>
    <!-- <view v-else class="bottom-btn-container">
      <view class="bottom-btn" @tap="goBack">
        <text>返回</text>
      </view>
    </view> -->
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterSelect from '@/components/FilterOrderTimePriority/filterSelect.vue'
import SparePartItem from '@/pages-server/sparePartsManager/components/SparePartItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat, debounce } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { hasPermission } from '@/utils/permissions'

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
const isShowIncludeChildAll = ref(true) // 包含辖内

// 参数配置
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  status: null,
  keyword: '',
  includeChildAll: true,
  queryType: 3,
  timeList: [] as string[],
  beginTime: '',
  endTime: '',
  orderNo: null,
  customerTenantId: '',
  providerId: '',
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
      label: '待分配',
      key: 'READY_ALLOCATION',
    },
    {
      label: '已退回',
      key: 'BACK',
    },
    {
      label: '待领用',
      key: 'READY_ACCEPTANCE',
    },
    {
      label: '已完成',
      key: 'FINISH',
    },
  ]
})

// 判断是否有新建订单权限
const from = ref('')
const AddOrder = computed(() => {
  return hasPermission('AddOrder') && from.value !== 'moreOrder'
})

// 新建流转单
const addOrder = () => {
  uni.navigateTo({
    url: '/pages-server/sparePartService/addOrder',
  })
}

// 选择服务商
const onServiceProviderChange = (id: any) => {
  params.customerTenantId = id
  onRefresh()
}

// 选择场景服务（如果需要的话）
const onSceneChange = (id: any) => {
  // 由于 isShowServiceScenario="false"，这个函数可能不会被调用
  // 但为了组件兼容性，保留这个函数
  console.log('场景服务变更:', id)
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
    await getOrderList()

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
  getOrderList(false)
}

// 获取工单列表（原始函数）
const _getOrderList = async (reset = true) => {
  try {
    // 显示加载中提示
    // uni.showLoading({
    //   title: '数据加载中',
    // })

    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const requestParams = {
      pageNo: reset ? 1 : currentPage.value,
      pageSize: pageSize.value,
      ...params,
      orderNo: searchText.value,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
    }

    // 使用 httpPost 替换原来的 getSparePartFlowOrderPage
    const res = await httpPost('/drsp_elf/warehouse/stock/flow/order/page', requestParams)

    if (res.code === 0) {
      const { result, total: totalCount } = res.data as any

      // 更新数据
      const resultList = result || []
      resultList.forEach((v: any) => {
        v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
        v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
      })

      if (reset) {
        orderList.value = resultList
      } else {
        // 追加数据
        orderList.value = [...orderList.value, ...resultList]
      }

      // 更新总记录数
      totalRecords.value = totalCount || 0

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
  } catch (error) {
    console.log('获取工单列表失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  } finally {
    // 隐藏加载中提示
    // uni.hideLoading()
  }
}

// 创建防抖版本的获取工单列表函数
const getOrderList = debounce(_getOrderList, 300)

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    // 使用 httpGet 替换原来的 getProviderChildTree，修正接口路径
    const res = await httpGet('/drsp_elf/provider/child_tree', {
      source: 'all',
    })

    if (res.code === 0) {
      const orgTree = (res.data as any).result || []
      if (orgTree.length > 0) {
        params.providerId = orgTree[0].id
      }
      repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
    }
  } catch (error) {
    console.error('获取服务站列表失败', error)
  }
}

// 点击选择包含辖内
const onChangeIncludeChildAll = (value: any) => {
  currentPage.value = 1
  params.includeChildAll = value
  onRefresh()
}

// 选择机构确定按钮
const onSelectOrg = (data: any) => {
  params.providerId = data.id || ''
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data: any) => {
  params.status = data.key
  await onRefresh()
}

// 选择时间
const onTimeChange = (timeList: any) => {
  params.timeList = timeList
  onRefresh()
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

// 页面加载时执行
onLoad((query) => {
  from.value = query?.from || ''

  // 如果来源是参与工单，设置工程师查询标志
  if (from.value === 'participationOrder') {
    params.engineerQueryFlag = true
  }

  // 设置默认时间范围为过去30天到今天
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  params.beginTime = timeFormat(thirtyDaysAgo, 'YYYY-MM-DD')
  params.endTime = timeFormat(today, 'YYYY-MM-DD')
  params.timeList = [params.beginTime, params.endTime]

  // 包含辖内设置
  if ([false, 'false'].includes(query?.includeChildAll)) {
    params.includeChildAll = false
    isShowIncludeChildAll.value = false
  }

  // 初始化数据
  queryOrgTree()
})

// 页面显示时执行
onShow(() => {
  // 页面显示时刷新数据
  onRefresh()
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

.custom-scroll-view {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}
</style>
