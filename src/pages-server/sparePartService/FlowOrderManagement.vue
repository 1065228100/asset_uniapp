<route lang="json5">
{
  style: {
    navigationBarTitleText: '流转单管理',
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
          orderDefaultLabel="状态"
          :isShowServiceScenario="false"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.status"
          @update:defaultOrderStatus="(val) => (params.status = val)"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          @onServiceProviderChange="onServiceProviderChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
          @update:default-key="(val) => (defaultTimeKey = val)"
        />
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        height="100%"
        :emptyText="'暂无工单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <SparePartItem :list="[item]" />
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottom-btn-container">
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
import FilterSelect from '@/components/FilterOrderTimePriority/filterSelect.vue'
import SparePartItem from '@/pages-server/sparePartService/components/SparePartItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const repairOrgTree = ref<any[]>([])
const defaultTimeKey = ref('year') // 默认本月
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const hasMore = ref(true)
const isFirstLoading = ref(true) // 添加首次加载状态
const isShowIncludeChildAll = ref(true) // 包含辖内
const total = ref(0)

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
  customerId: '',
  tenantId: '',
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

// 选择服务商
const onServiceProviderChange = (id) => {
  params.tenantId = id
  onRefresh()
}

// 刷新列表
const onRefresh = async () => {
  params.pageNo = 1
  loadMoreStatus.value = 'loading'
  hasMore.value = true
  await getOrderList()
  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 加载更多
const onLoadMore = async () => {
  if (!hasMore.value) return
  params.pageNo++
  loadMoreStatus.value = 'loading'
  await getOrderList()
}

// 获取工单列表
const getOrderList = async () => {
  try {
    // 显示加载中状态
    loadMoreStatus.value = 'loading'

    params.orderNo = searchText.value

    // 使用 httpPost 替换原来的 getSparePartFlowOrderPage
    const res = await httpPost('/drsp_elf/warehouse/stock/flow/order/page', {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerQueryFlag: true,
    })

    if (res.code === 0) {
      const { result, total: totalCount } = res.data

      // 更新数据
      const resultList = result || []
      resultList.forEach((v) => {
        v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
        v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
      })

      orderList.value = params.pageNo === 1 ? resultList : [...orderList.value, ...resultList]
      total.value = totalCount
      console.log('orderList.value', orderList.value)

      // 判断是否还有更多数据
      hasMore.value = orderList.value.length < totalCount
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
    console.error('获取工单列表失败', error)
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  } finally {
    // 调用暴露的finishRefresh方法结束刷新状态
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    // 使用 httpGet 替换原来的 getProviderChildTree
    const res = await httpGet('/drsp_elf/provider/child_tree', {
      source: 'all',
    })

    if (res.code === 0) {
      const orgTree = res.data.result || []
      if (orgTree.length > 0) {
        params.customerId = orgTree[0].id
      }
      repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
    }
  } catch (error) {
    console.error('获取服务站列表失败', error)
  }
}

// 点击选择包含辖内
const onChangeIncludeChildAll = (value) => {
  params.pageNo = 1
  params.includeChildAll = value
  onRefresh()
}

// 选择机构确定按钮
const onSelectOrg = (data) => {
  params.customerId = data.id || ''
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data) => {
  params.status = data.key
  await onRefresh()
}

// 选择时间
const onTimeChange = (timeList) => {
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
  if (query?.from === 'participationOrder') {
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
</style>
