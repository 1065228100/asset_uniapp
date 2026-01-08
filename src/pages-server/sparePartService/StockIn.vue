<route lang="json5">
{
  style: {
    navigationBarTitleText: '入库管理',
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
        <TreeSelect
          ref="treeSelect"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        />

        <!-- 筛选 时间 工单状态 -->
        <FilterSelect
          orderDefaultLabel="类型"
          :warehouseList="computedWarehouseList"
          :tab-list="computedStatusList"
          :defaultOrderStatus="params.customerOrderMergeStatus"
          @update:defaultOrderStatus="(val) => (params.customerOrderMergeStatus = val)"
          @onOrderChange="onOrderChange"
          @onTimeChange="onTimeChange"
          @onServiceProviderChange="onServiceProviderChange"
          @onWarehouseChange="onWarehouseChange"
          :defaultTime="params.timeList"
          :default-key="defaultTimeKey"
          @update:default-key="(val) => (defaultTimeKey = val)"
        />
      </view>
    </view>

    <view class="flex-space-between">
      <h3 class="title">
        入库单
        <span class="total">（{{ total }}）</span>
      </h3>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        height="100%"
        :emptyText="'暂无入库单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <StockInItem :list="[item]" />
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部按钮 -->
    <bottom-btn
      :isShowBack="true"
      label="新建入库"
      @click="addStock"
      v-if="hasAddStockPermission"
    />
    <bottom-btn v-else label="返回" @click="goBack" />
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import FilterSelect from '@/pages-server/sparePartService/components/stockFilterSelect.vue'
import StockInItem from '@/pages-server/sparePartService/components/StockInItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { hasPermission } from '@/utils/permissions.js' // 导入权限判断方法

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const repairOrgTree = ref<any[]>([])
const warehouseList = ref<any[]>([])
const defaultTimeKey = ref('year') // 默认本月
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const hasMore = ref(true)
const isFirstLoading = ref(true) // 添加首次加载状态
const total = ref(0)

// 参数配置
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  customerOrderMergeStatus: null, // 流转类型
  keyword: '', // 搜索关键字
  includeChildAll: true, // 是否包含下级
  queryType: 3,
  warehouse: null, // 仓库ID
  timeList: [] as string[], // 时间范围
  customerId: '', // 客户ID
  flowType: '', // 流转类型
  traceId: '', // 追踪ID
  warehouseId: '', // 仓库ID
  queryTimeType: 1, // 查询时间类型 1:审核时间
  orderNo: null, // 工单号
  providerId: '', // 服务商ID
  tenantIds: [] as string[], // 服务商ID数组
})

// 计算属性
const computedStatusList = computed(() => {
  return [
    {
      label: '全部',
      key: null,
    },
    {
      label: '采购入库',
      key: 'PURCHASE_IN',
    },
    {
      label: '利旧入库',
      key: 'REUSE_IN',
    },
    {
      label: '盘点入库',
      key: 'INVENTORY_IN',
    },
  ]
})

const computedWarehouseList = computed(() => {
  return [
    {
      label: '全部',
      key: null,
    },
    ...warehouseList.value.map((item) => ({
      label: item.warehouseName,
      key: item.warehouseId,
    })),
  ]
})

// 判断是否有添加入库权限
const hasAddStockPermission = computed(() => {
  console.log("hasPermission('AddStock')", hasPermission('AddStock'))
  return hasPermission('AddStock')
})

// 添加入库单
const addStock = () => {
  uni.navigateTo({
    url: '/pages-server/sparePartService/addStock',
  })
}

// 仓库变更
const onWarehouseChange = (val) => {
  params.warehouse = val.key
  onRefresh()
}

// 选择服务商
const onServiceProviderChange = (id) => {
  params.tenantIds = id ? [id] : []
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

    // 处理搜索关键字
    if (searchText.value.includes('RKD')) {
      params.orderNo = searchText.value
      params.keyword = null
    } else {
      params.orderNo = null
      params.keyword = searchText.value
    }

    // 构建请求参数
    const requestParams = {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerId: params.customerId,
      flowType: params.customerOrderMergeStatus, // 使用选择的流转类型
      includeChildAll: params.includeChildAll,
      keyword: params.keyword,
      orderNo: params.orderNo,
      queryTimeType: params.queryTimeType,
      stockType: 'STOCK_IN',
      traceId: params.traceId,
      warehouseId: params.warehouse, // 使用选择的仓库ID
    }

    // 调用接口获取数据
    const res = await httpPost('/drsp_elf/warehouse/stock/order/page', requestParams)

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
    console.error('获取入库单列表失败', error)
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
        params.providerId = orgTree[0].id
      }
      repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))

      // 获取仓库列表
      await getWarehouseList()
    }
  } catch (error) {
    console.error('获取服务站列表失败', error)
  }
}

// 获取仓库列表
const getWarehouseList = async () => {
  try {
    const res = await httpPost('/drsp_elf/warehouse/list', {
      orgId: params.providerId || '',
      includeChildAll: params.includeChildAll,
    })

    if (res.code === 0) {
      warehouseList.value = res.data.result || []
    }
  } catch (error) {
    console.error('获取仓库列表失败', error)
  }
}

// 检查权限
// const checkPermission = async () => {
//   try {
//     // 在实际应用中，这里应该调用权限检查API
//     const res = await httpGet('/drsp_elf/permission/check', {
//       code: 'AddStock',
//     })

//     if (res.code === 0) {
//       hasAddStockPermission.value = res.data
//     }
//   } catch (error) {
//     console.error('检查权限失败', error)
//     hasAddStockPermission.value = false
//   }
// }

// 选择机构确定按钮
const onSelectOrg = async (data) => {
  params.customerId = data.id || ''
  params.providerId = data.id || ''
  await getWarehouseList() // 切换机构时重新获取仓库列表
  onRefresh()
}

// 点击选择包含辖内
const onChangeIncludeChildAll = async (value) => {
  params.includeChildAll = value
  await getWarehouseList() // 切换包含辖内时重新获取仓库列表
  onRefresh()
}

// 选择工单查询数据
const onOrderChange = async (data) => {
  params.customerOrderMergeStatus = data.key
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
  // 设置默认时间范围为过去30天到今天
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  const beginTime = timeFormat(thirtyDaysAgo, 'YYYY-MM-DD')
  const endTime = timeFormat(today, 'YYYY-MM-DD')
  params.timeList = [beginTime, endTime]

  // 初始化数据
  queryOrgTree()
  // checkPermission()
})

// 页面显示时执行
onShow(() => {
  // 页面显示时刷新数据
  onRefresh()
})
</script>

<style lang="scss" scoped>
.flex-space-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  padding-left: 30rpx;
  color: #333333;
  margin-block: 24rpx;
  font-size: 32rpx;

  .total {
    font-family: din_alternate_bold;
    font-weight: 400;
    font-size: 28rpx;
    color: #207df5;
    line-height: 40rpx;
    text-align: center;
    font-style: normal;
  }
}

.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
