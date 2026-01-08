<!-- 分配发货详情表格组件 -->
<template>
  <view class="distribution-container">
    <view class="list-header">
      <text class="list-title">分配发货详情</text>
    </view>

    <view class="distribution-table" v-if="displayList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 80rpx">ID</view>
        <view class="table-cell header-cell" style="width: 200rpx">更新时间</view>
        <view class="table-cell header-cell" style="width: 160rpx">领用方式</view>
        <view class="table-cell header-cell" style="width: 120rpx">状态</view>
        <view class="table-cell header-cell" style="width: 120rpx">分配数</view>
        <view class="table-cell header-cell" style="width: 160rpx">操作</view>
      </view>

      <!-- 表格内容 -->
      <view class="table-content">
        <view class="table-row" v-for="(item, index) in displayList" :key="item.orderNo || index">
          <view class="table-cell" style="width: 80rpx">{{ index + 1 }}</view>
          <view
            class="table-cell"
            style="width: 200rpx"
            :title="item.modifyTimeDesc || item.updateTime"
          >
            {{ item.modifyTimeDesc || item.updateTime || '--' }}
          </view>
          <view class="table-cell" style="width: 160rpx">
            <view class="pickup-method">
              {{ getPickupMethodText(item.flowType) }}
            </view>
          </view>
          <view class="table-cell" style="width: 120rpx">
            <view class="status-tag" :class="getStatusClass(item.flowStatus)">
              {{ getStatusText(item.flowStatus) }}
            </view>
          </view>
          <view class="table-cell" style="width: 120rpx">
            <text class="allocated-quantity">
              {{ item.assignTotalQuantity || item.allocatedQuantity || '--' }}
            </text>
          </view>
          <view class="table-cell" style="width: 160rpx">
            <view class="action-buttons">
              <uv-button
                v-if="item.flowStatus === 'READY_RECEIVE'"
                type="success"
                size="mini"
                :customStyle="{ fontSize: '22rpx', padding: '8rpx 16rpx', marginLeft: '8rpx' }"
                @click="onReceiveGoods(item, index)"
              >
                去收货
              </uv-button>
              <uv-button
                v-else
                type="primary"
                size="mini"
                :customStyle="{ fontSize: '22rpx', padding: '8rpx 16rpx' }"
                @click="onViewDetail(item, index)"
              >
                查看
              </uv-button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-container">
      <uv-empty text="暂无分配发货详情" mode="list" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue'
import { FlowStatusEnum, DistributionStatusEnum } from '../formDes.js'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 定义组件名称
defineOptions({
  name: 'DistributionTable',
})

// 定义接口
interface DistributionItem {
  id?: string
  orderNo?: string // 工单号
  updateTime?: string
  status?: string
  flowStatus?: string // 流转状态
  flowType?: string // 流转类型
  allocatedQuantity?: number
  assignTotalQuantity?: number // 分配总数量
  warehouseName?: string
  operatorName?: string
  receivedQuantity?: number
  modifyTimeDesc?: string // 修改时间描述
  [key: string]: any
}

// 定义props
interface Props {
  distributionList?: DistributionItem[]
  parentOrderNo?: string // 父级工单号
}

const props = withDefaults(defineProps<Props>(), {
  distributionList: () => [],
  parentOrderNo: '',
})

// 定义 emit 事件
const emit = defineEmits<{
  updateDistributionList: [list: DistributionItem[]]
  viewDetail: [item: DistributionItem, index: number]
  receiveGoods: [item: DistributionItem, index: number]
}>()

// 响应式数据
const loading = ref(false)
const receiveOrderList = ref<any[]>([]) // 领用单列表
const pageParams = ref({
  pageNo: 1,
  pageSize: 10,
  total: 0,
})

// 获取用户信息
const userStore = useUserStore()
const storeUserInfo = computed(() => userStore.userInfo)

// 合并显示数据：优先显示接口数据，如果没有则显示传入的 distributionList
const displayList = computed(() => {
  if (receiveOrderList.value.length > 0) {
    return receiveOrderList.value
  }
  return props.distributionList
})

// 直接使用 formDes.js 中的 FlowStatusEnum

// 方法
const getStatusText = (status: string) => {
  // 优先使用分配发货状态枚举
  if (DistributionStatusEnum[status]) {
    return DistributionStatusEnum[status].label
  }
  // 其次使用流转状态枚举
  if (FlowStatusEnum[status]) {
    return FlowStatusEnum[status].label
  }
  // 特殊处理不在枚举中的状态
  if (status === 'READY_CONFIRM') {
    return '待确认'
  }
  return '待申领'
}

const getStatusClass = (status: string) => {
  // 根据分配发货状态返回对应的CSS类名
  switch (status) {
    case 'READY_STOCK_OUT':
      return 'pending'
    case 'READY_RECEIVE':
      return 'delivered'
    case 'FINISH':
      return 'received'
    case 'CLOSE':
      return 'cancelled'
    default:
      return 'pending'
  }
}

// 获取领用方式文本
const getPickupMethodText = (flowType: string) => {
  // 根据接口文档中的流转类型映射
  switch (flowType) {
    case 'REPAIR_APPLY':
      return '维修申领'
    case 'ENGINEERING_APPLY':
      return '工程申领'
    case 'STOCK_APPLY':
      return '备货申领'
    case 'WAREHOUSE_RECEIVE':
      return '仓库领用'
    case 'PURCHASE_RECEIVE':
      return '采购领用'
    default:
      return '仓库领用'
  }
}

// 事件处理 - 跳转到详情页面
const goToDetail = (item: DistributionItem, index: number) => {
  console.log('跳转到详情页面:', item, index)

  // 跳转到分配发货详情页面，传递 orderNo 参数
  if (item.orderNo) {
    uni.navigateTo({
      url: `/pages-server/sparePartsManager/goodsDistribution?orderNo=${item.orderNo}`,
    })
  } else {
    uni.showToast({
      title: '缺少工单号信息',
      icon: 'none',
    })
  }
}

// 事件处理方法
const onViewDetail = (item: DistributionItem, index: number) => {
  emit('viewDetail', item, index)
  goToDetail(item, index)
}

const onReceiveGoods = (item: DistributionItem, index: number) => {
  emit('receiveGoods', item, index)
  goToDetail(item, index)
}

// 获取领用单列表
const getReceiveOrderList = async () => {
  if (!props.parentOrderNo) {
    console.log('缺少父级工单号，无法获取领用单列表')
    return
  }

  loading.value = true

  const requestData = {
    parentOrderNo: props.parentOrderNo,
    // pageNo: pageParams.value.pageNo,
    // pageSize: pageParams.value.pageSize,
  }

  console.log('获取领用单列表请求参数:', requestData)

  const res = await httpPost('/drsp_elf/equipment/receive/order/list', requestData)

  if (res.code === 0 && res.data) {
    receiveOrderList.value = res.data.result || []
    pageParams.value.total = res.data.total || 0
    console.log('领用单列表获取成功:', receiveOrderList.value)

    // 向父组件发送数据更新事件
    emit('updateDistributionList', receiveOrderList.value)
  } else {
    console.error('获取领用单列表失败:', res.msg)
    uni.showToast({
      title: res.msg || '获取领用单列表失败',
      icon: 'none',
    })
  }

  loading.value = false
}

// 监听 parentOrderNo 变化
// watch(() => props.parentOrderNo, (newVal) => {
//   if (newVal) {
//     getReceiveOrderList()
//   }
// }, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  if (props.parentOrderNo) {
    getReceiveOrderList()
  }
})
</script>

<style lang="scss" scoped>
.distribution-container {
  margin: 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.list-header {
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .list-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    position: relative;
    padding-left: 20rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      background-color: #007bff;
      width: 8rpx;
      height: 32rpx;
      border-radius: 2px;
    }
  }
}

.distribution-table {
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
  border: 1px solid #eee;
  border-radius: 0 0 16rpx 16rpx;

  .table-header,
  .table-row {
    display: flex;
    min-width: max-content;
    border-bottom: 1px solid #eee;
    flex-shrink: 0;
  }

  .table-header {
    background-color: #f8f9fa;
    font-weight: 400;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .table-content {
    max-height: 600rpx;
  }

  .table-cell {
    word-wrap: break-word;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    border-right: 1px solid #eee;
    min-width: 80rpx;
    padding: 20rpx;
    box-sizing: border-box;
    text-align: center;
    font-size: 24rpx;
    color: #666666;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80rpx;
    flex-shrink: 0;

    &:last-child {
      border-right: none;
    }
  }

  .header-cell {
    font-size: 26rpx;
    color: #333333;
    font-weight: 400;
    background-color: #f8f9fa;
  }

  .table-row:last-child {
    border-bottom: none;
  }
}

.allocated-quantity {
  color: #007bff;
  font-weight: 500;
}

.status-tag {
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 500;

  &.pending {
    background-color: #fff7e6;
    color: #fa8c16;
  }

  &.allocated {
    background-color: #e6f7ff;
    color: #1890ff;
  }

  &.shipping {
    background-color: #f9f0ff;
    color: #722ed1;
  }

  &.delivered {
    background-color: #f6ffed;
    color: #52c41a;
  }

  &.received {
    background-color: #f6ffed;
    color: #52c41a;
  }

  &.completed {
    background-color: #f6ffed;
    color: #52c41a;
  }

  &.cancelled {
    background-color: #fff1f0;
    color: #ff4d4f;
  }
}

.pickup-method {
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 500;
  background-color: #f0f0f0;
  color: #666666;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8rpx;
}

.empty-container {
  padding: 60rpx 32rpx;
}
</style>
