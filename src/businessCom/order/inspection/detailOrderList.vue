<template>
  <view class="detailOrderList contentCard" style="margin-top: 20rpx">
    <DetailCardTitle title="任务工单列表" />
    <view class="orderlist">
      <view class="search-container">
        <uv-search
          v-model="params.childCustomerName"
          placeholder="请输入网点名称"
          @search="inputSearch"
          @clear="inputSearch"
          @custom="inputSearch"
          showAction
          actionText="搜索"
        />
      </view>
      <StatusList :list="statusList" @onItemClick="onItemClick"></StatusList>
      <!-- 超时筛选 - 使用与engineeringDelivery一致的checkbox样式 -->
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
          <DetailOrderItem
            :customerQueryFlag="customerQueryFlag"
            :list="orderList"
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
import DetailOrderItem from '@/businessCom/order/inspection/detailOrderItem.vue'
import { httpGet, httpPost } from '@/utils/http'
import { isEmpty } from '@/utils/validate'

// 定义组件名称
defineOptions({
  name: 'DetailOrderList',
})

// 定义接口类型
interface StatusItem {
  name: string
  num: string | number
  active: boolean
  value: string
  statusSet: any[]
}

interface Props {
  orderNo: string
  customerQueryFlag?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  customerQueryFlag: false,
})

// 响应式数据
const params = ref({
  pageNo: 1,
  pageSize: 10,
  taskOrderNo: '',
  childCustomerName: '',
  includeChildAll: true,
  timeOut: false,
  statusSet: [],
  customerOrderMergeStatus: '',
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
const checkTimeoutValue = ref<string[]>([]) // 添加复选框组的数据绑定
// 监听params.timeOut的变化，同步更新复选框状态
watch(
  () => params.value.timeOut,
  (newVal) => {
    checkTimeoutValue.value = newVal ? ['timeout'] : []
  },
  { immediate: true }, // 立即执行一次，确保初始状态正确
)

// 初始化数据
const initData = () => {
  params.value.taskOrderNo = props.orderNo
  inputSearch()
}

// 搜索
const inputSearch = () => {
  getInspectOrderChildTotal()
  getOrderList()
}

// 状态点击
const onItemClick = (data: StatusItem) => {
  console.log('onItemClick', data)
  if (props.customerQueryFlag) {
    params.value.customerOrderMergeStatus = data.statusSet
  } else {
    params.value.statusSet = data.statusSet
  }
  params.value.pageNo = 1
  orderList.value = []
  getOrderList()
}
// 获取工单列表
const getOrderList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/inspect/order/list', {
      ...params.value,
      customerQueryFlag: props.customerQueryFlag,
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
    const { data } = await httpGet('/drsp_elf/inspect/order/child/total', {
      ...params.value,
      customerQueryFlag: props.customerQueryFlag,
    })
    // 客户商状态
    if (props.customerQueryFlag) {
      // 定义状态列表为全局常量
      const stateList = ['IN_PROGRESS', 'READY_COMMENT', 'FINISH', 'TERMINATION']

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
      console.log(statusList.value)
      return
    }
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

// 超时改变事件
const onlyTimeoutChange = () => {
  // 根据复选框是否选中来设置timeOut值
  params.value.timeOut = checkTimeoutValue.value.includes('timeout')
  params.value.pageNo = 1
  orderList.value = []
  getOrderList()
}

// 组件挂载时初始化
onMounted(() => {
  initData()
})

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
