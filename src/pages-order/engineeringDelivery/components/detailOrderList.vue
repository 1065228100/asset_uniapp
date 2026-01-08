<template>
  <view class="detailOrderList contentCard">
    <DetailCardTitle title="工程单列表">
      <uv-button
        v-if="orderDetail.status === 'UNDER_CONSTRUCTION'"
        class="check-btn"
        @click="goCreate()"
        size="small"
        type="primary"
      >
        新建工单
      </uv-button>
    </DetailCardTitle>
    <view class="orderlist">
      <view class="search-container">
        <uv-search
          v-model="params.keyword"
          placeholder="请输入工程阶段/工程事项搜索"
          @search="inputSearch"
          @clear="inputSearch"
          @custom="inputSearch"
          showAction
          actionText="搜索"
        />
      </view>
      <StatusList :list="statusList" @onItemClick="onItemClick"></StatusList>
      <!-- 超时筛选 - 使用与list.vue一致的checkbox样式 -->
      <view class="flex justify-between items-center mb-24rpx">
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
      <view class="repair-list-background">
        <!-- ScrollView组件已注释掉，只展示1页数据 -->
        <!-- <ScrollView
          class="w-full h-full"
          :data="orderList"
          :loadStatus="loadMoreStatus"
          :hasMore="!loadFinished"
          height="400rpx"
          :emptyText="'暂无工单数据'"
          :isFirstLoading="isFirstLoading"
          @loadMore="onLoadMore"
          @refresh="onRefresh"
          ref="scrollViewRef"
        >
          <template #default>
            <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
              <DetailOrderItem :list="[item]"></DetailOrderItem>
            </view>
          </template>
        </ScrollView> -->

        <!-- 直接展示工单列表，只显示1页数据 -->
        <view v-if="orderList.length > 0">
          <DetailOrderItem
            v-for="(item, index) in orderList"
            :key="item.id || index"
            :list="[item]"
          ></DetailOrderItem>
        </view>
        <view v-else class="empty-text">暂无工单数据</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import StatusList from '@/businessCom/order/statusList.vue'
// import ScrollView from '@/components/scrollView/index.vue' // 已注释掉ScrollView组件
import DetailOrderItem from './detailOrderItem.vue'
import { httpGet, httpPost } from '@/utils/http'
import { isEmpty } from '@/utils/validate'

// 定义组件名称
defineOptions({
  name: 'DetailOrderList',
})

// 定义接口类型
interface OrderDetail {
  id: string
  status: string
  providerId?: string
  [key: string]: any
}

interface StatusItem {
  name: string
  num: string | number
  active: boolean
  value: string
  statusSet: any[]
}

interface Props {
  orderDetail: OrderDetail
  orderNo: string
}

const props = defineProps<Props>()

// 响应式数据
const params = ref({
  pageNo: 1,
  pageSize: 10,
  projectId: '',
  status: '',
  keyword: '',
  includeChildAll: true,
  timeOut: false,
  statusSet: [],
})

const statusList = ref<StatusItem[]>([
  { name: '全部', num: '', active: true, value: '', statusSet: [] },
  {
    name: '未完成',
    num: '',
    active: false,
    value: 'NOT_FINISH',
    statusSet: [],
  },
  {
    name: '已完成',
    num: '',
    active: false,
    value: 'FINISH',
    statusSet: [],
  },
  {
    name: '已终止',
    num: '',
    active: false,
    value: 'TERMINATION',
    statusSet: [],
  },
])

const orderList = ref<any[]>([])
const checkTimeoutValue = ref<string[]>([]) // 添加复选框组的数据绑定，与list.vue保持一致
// 以下变量用于上拉加载、下拉刷新，已注释掉
// const scrollViewRef = ref<any>(null)
// const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
// const loadFinished = ref(false)
// const isFirstLoading = ref(true)

// 计算属性
const from = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage?.options || {}
  return options.from
})

// 监听params.timeOut的变化，同步更新复选框状态，与list.vue保持一致
watch(
  () => params.value.timeOut,
  (newVal) => {
    checkTimeoutValue.value = newVal ? ['timeout'] : []
  },
  { immediate: true }, // 立即执行一次，确保初始状态正确
)

// 初始化数据
const initData = () => {
  params.value.projectId = props.orderDetail.id
  inputSearch()
}

// 搜索
const inputSearch = () => {
  getInspectOrderChildTotal()
  // onRefresh() // 注释掉刷新方法，改为直接获取数据
  getOrderList()
}

// 刷新列表 - 已注释掉，只保留基本的数据获取
// const onRefresh = async () => {
//   params.value.pageNo = 1
//   orderList.value = []
//   isFirstLoading.value = false
//   loadMoreStatus.value = 'loading'
//   await getOrderList()
//   loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
//   if (scrollViewRef.value) {
//     scrollViewRef.value.finishRefresh()
//   }
// }

// 加载更多 - 已注释掉
// const onLoadMore = async () => {
//   params.value.pageNo++
//   await getOrderList()
// }

// 状态点击
const onItemClick = (data: StatusItem) => {
  params.value.statusSet = data.statusSet
  // onRefresh() // 注释掉刷新方法，改为直接获取数据
  params.value.pageNo = 1
  orderList.value = []
  getOrderList()
}

// 获取工单列表
const getOrderList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/engineering/order/page', params.value)
    // 只显示第一页数据，不进行分页加载
    orderList.value = data.result || []

    // 以下变量用于分页加载，已注释掉
    // const _finished = orderList.value.length >= data.total
    // loadFinished.value = _finished
    // isFirstLoading.value = false
  } catch (error) {
    console.error('获取工单列表失败', error)
    // isFirstLoading.value = false
  }
}

// 获取巡检单子工单统计信息
const getInspectOrderChildTotal = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/engineering/order/stat', {
      projectId: params.value.projectId,
      ignoreProvider: true, // 服务商
    })
    const numList = data?.mergeStatusStat || []
    let allNum = 0
    // 数量赋值
    numList.forEach((e: any) => {
      const target = statusList.value.find((status) => {
        return String(status.value) === e.status
      })
      if (target) {
        target.num = e.num || 0
        target.statusSet = e.statusSet // 状态筛选时要传给后端
        allNum += e.num
      }
    })
    statusList.value.forEach((e) => {
      if (isEmpty(e.value)) {
        e.num = allNum
      }
    })
  } catch (error) {
    console.error('获取统计信息失败', error)
  }
}

// 超时改变事件，与list.vue保持一致
const onlyTimeoutChange = () => {
  // 根据复选框是否选中来设置timeOut值
  params.value.timeOut = checkTimeoutValue.value.includes('timeout')
  params.value.pageNo = 1
  orderList.value = []
  getOrderList()
}

// 跳转创建页面
const goCreate = () => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/creatOrder?projectId=${props.orderDetail.id}&providerId=${props.orderDetail.providerId}`,
  })
}

// 暴露方法给父组件
defineExpose({
  initData,
})
</script>

<style lang="scss" scoped>
.contentCard {
  border-radius: 16rpx;
  padding: 30rpx;
  margin: 20rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 0, 0, 0.08);
  background: #fff;
}
.detailOrderList {
  .orderlist {
    margin-top: 20rpx;
  }

  .search-container {
    margin-bottom: 20rpx;
  }

  // 原来的自定义超时样式已删除，现在使用与list.vue一致的uv-checkbox样式

  .repair-list-background {
    // height: 400rpx;

    .empty-text {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 200rpx;
      color: #999;
      font-size: 28rpx;
    }
  }
}
</style>
