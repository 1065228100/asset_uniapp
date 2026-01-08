<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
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
          placeholder="请输入工程名称/网点名称搜索"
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
          :isShowIncludeChildAll="isShowIncludeChildAll"
          @onChange="onChangeIncludeChildAll"
          @onSelectOrg="onSelectOrg"
        />

        <!-- 筛选 时间 工程状态 -->
        <FilterOrderTimePriority
          orderDefaultLabel="工程状态"
          :showPrioritySelect="false"
          :tab-list="statusList"
          :defaultOrderStatus="params.customerOrderMergeStatus"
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
      <ScrollView
        class="w-full h-full pb-[200rpx] pt-[20rpx]"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="!loadFinished"
        height="100%"
        :emptyText="'暂无工程数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <ProjectItem
              :from="props.from || 'helper-allOrder'"
            :list="[item]"
            type="repair"
          ></ProjectItem>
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
import ProjectItem from '@/pages-server/engineering/components/ProjectItem.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'AllEngineeringServices',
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
const isFirstLoad = ref(true)
const isShowIncludeChildAll = ref(true) // 包含辖内

// 参数对象
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  customerOrderMergeStatus: '',
  keyword: '',
  includeChildAll: true,
  queryFrameworkType: 2,
  timeList: [] as string[],
  projectOwnerUserId: undefined as string | undefined,
  customerId: undefined as string | undefined,
})

// 状态列表
const statusList = ref([
  {
    label: '全部',
    key: '',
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
])

// 计算属性 - 包含辖内
const includeChildAll = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage?.options || {}
  const str = options.includeChildAll
  return ![false, 'false'].includes(str)
})

// 监听包含辖内变化
watch(
  includeChildAll,
  (val) => {
    if (!val) {
      params.includeChildAll = false
      isShowIncludeChildAll.value = false
    }
  },
  { immediate: true },
)

// 页面加载
onLoad((options) => {
  console.log('allEngineeringServices-options', options)
  if (options.from === 'participationEngineering') {
    const userInfo = getUserInfo()
    params.projectOwnerUserId = userInfo.userId
  }
  // 设置动态导航栏标题
  uni.setNavigationBarTitle({
    title: options.from === 'participationEngineering' ? '工程项目' : '工程项目',
  })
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
  params.customerOrderMergeStatus = status
}
// 状态变更
const onOrderChange = async (data: any) => {
  params.customerOrderMergeStatus = data.key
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
  params.customerId = data.id ? data.id : userInfo.orgId
  isFirstLoad.value = false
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

// 获取工程列表
const getOrderList = async () => {
  try {
    if (isFirstLoad.value) return
    isFirstLoading.value = params.pageNo === 1

    const requestParams = {
      ...params,
      beginTime: params.timeList[0],
      endTime: params.timeList[1],
      customerQueryFlag: true,
    }

    const { data } = await httpPost('/drsp_elf/engineering/project/page', requestParams)

    const newOrderList = data.result || []
    newOrderList.forEach((v: any) => {
      v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
      v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
    })

    if (params.pageNo === 1) {
      orderList.value = []
    }
    orderList.value = [...orderList.value, ...newOrderList]

    loadFinished.value = orderList.value.length >= data.total
    loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
    isFirstLoading.value = false
  } catch (error) {
    console.error('getOrderList error:', error)
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}
</script>
<style lang="scss" scoped>
.page-background {
  height: 100%;
  width: 100%;
  background-color: #f4f7fc;
  display: flex;
  flex-direction: column;

  .contant-background {
    width: 100%;
    flex: 1;
    overflow-y: auto;
    padding-top: 30rpx;
  }
}

.vaList-notList {
  :deep(.van-list__finished-text) {
    display: none;
  }
}

.status-list-background {
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 30rpx;
  box-sizing: border-box;
  background: #fff;
  overflow: hidden;
  overflow-x: scroll;
  padding-top: 0;
  padding-bottom: 0;

  .status-item {
    position: relative;
    display: flex;
    align-items: center;
    width: auto;
    height: 60rpx;
    background-color: #f7f7f7;
    border-radius: 60rpx;
    padding-left: 20rpx;
    padding-right: 20rpx;
    box-sizing: border-box;
    margin-right: 16rpx;
    flex-shrink: 0;

    .item-title {
      font-size: 24rpx;
      color: #333333;
      flex-shrink: 0;
    }

    .item-title.active {
      color: #4080ff;
      font-family: PingFangSC-Bold;
    }

    .item-num {
      margin-left: 4rpx;
      font-size: 24rpx;
      color: #333333;
      flex-shrink: 0;
    }

    .item-num.active {
      color: #4080ff;
    }

    .timeout-title {
      position: absolute;
      top: -20rpx;
      right: 10rpx;
      font-size: 20rpx;
      background: red;
      color: #fff;
      padding: 4rpx 8rpx 4rpx 8rpx;
      box-sizing: border-box;
      border-radius: 20rpx;
    }
  }
}

// 通用样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}
</style>
