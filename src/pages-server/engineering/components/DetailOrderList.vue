<template>
  <view class="detailOrderList contentCard">
    <DetailCardTitle title="工程单列表" />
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
      <!-- 超时筛选 - 使用与参考文件一致的checkbox样式 -->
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
        <!-- 直接展示工单列表，只显示1页数据 -->
        <view v-if="orderList.length > 0">
          <DetailOrderItem :list="orderList"></DetailOrderItem>
        </view>
        <view v-else class="empty-text">暂无工单数据</view>
      </view>
    </view>
  </view>
</template>
<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import StatusList from '@/businessCom/order/statusList.vue'
import DetailOrderItem from './DetailOrderItem.vue'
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
  statusSet: any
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
  customerOrderMergeStatus: '',
})

const statusList = ref<StatusItem[]>([])
const orderList = ref<any[]>([])
const checkTimeoutValue = ref<string[]>([]) // 添加复选框组的数据绑定，与参考文件保持一致

// 计算属性
const from = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.from
})

// 监听params.timeOut的变化，同步更新复选框状态，与参考文件保持一致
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
  getOrderList()
}

// 状态点击
const onItemClick = (data: StatusItem) => {
  params.value.customerOrderMergeStatus = data.statusSet
  params.value.pageNo = 1
  orderList.value = []
  getOrderList()
}

// 获取工单列表
const getOrderList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/engineering/order/page', {
      ...params.value,
      customerQueryFlag: true,
      queryFrameworkType: 2,
    })
    // 只显示第一页数据，不进行分页加载
    orderList.value = data.result || []
  } catch (error) {
    console.error('获取工单列表失败', error)
  }
}

// 获取巡检单子工单统计信息
const getInspectOrderChildTotal = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/engineering/order/stat', {
      projectId: params.value.projectId,
      customerQueryFlag: true,
      queryFrameworkType: 2,
    })
    // 定义状态列表为全局常量
    const stateList = ['IN_PROGRESS', 'FINISH', 'TERMINATION']

    const numList = (data?.mergeStatusStat || [])
      .filter((e: any) => {
        return e && stateList.includes(e.status)
      })
      .map((v: any) => {
        return {
          name: v.statusDesc || '',
          num: v.num || 0,
          active: false,
          value: v.status || '',
          statusSet: v.status || '',
        }
      })

    // 在numList 前面添加 "全部" 选项，并计算总数
    if (Array.isArray(statusList.value)) {
      // 计算总数，确保每个元素都有数量属性
      const total = numList.reduce((sum: number, item: any) => sum + item.num, 0)

      // 在数组前面添加 "全部" 选项
      numList.unshift({
        name: '全部',
        num: total,
        active: true,
        value: '',
        statusSet: '',
      })
    }

    statusList.value = numList
  } catch (error) {
    console.error('获取统计信息失败', error)
  }
}

// 超时改变事件，与参考文件保持一致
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
    url: `/pages-server/engineering/creatOrder?projectId=${props.orderDetail.id}&providerId=${props.orderDetail.providerId}`,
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
    margin-top: 20rpx; // 0.2667rem * 75 = 20rpx
  }

  .search-container {
    margin-bottom: 20rpx;
  }

  .repair-list-background {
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

// 通用样式类
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.mb-24rpx {
  margin-bottom: 24rpx;
}
</style>
