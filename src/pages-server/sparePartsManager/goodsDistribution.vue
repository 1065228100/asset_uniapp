<!-- 备件申请详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '分配发货详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-card" v-if="applyDetail.orderNo">
        <!-- 工程使用卡片 -->
        <!-- <OrderNoTag :orderDetail="applyDetail"></OrderNoTag> -->

        <!-- 跟踪流程模块 -->
        <!-- <WorkOrderProgress
          :orderDetail="applyDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
        /> -->

        <!-- 根据状态显示不同的内容模块 -->
        <!-- 分配发货详情页面内容 -->

        <!-- 领料详情模块 -->
        <MaterialDetailItem :orderDetail="applyDetail" :status="status || applyDetail.flowStatus" />

        <!-- 分配发货清单模块 -->
        <DistributionListTable :productList="selectedProducts" />
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <!-- 待收货状态按钮 -->
    <view v-if="currentStatus === 'READY_RECEIVE'" class="footer">
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onConfirmReceive"
        >
          确认收货
        </uv-button>
      </view>
    </view>

    <!-- 操作提示 -->
    <!-- <view class="operation-tips" v-if="isDraftOrReturn">
      <text class="tips-text">
        {{
          (status || applyDetail.flowStatus) === 'READY_APPLY' ? '待申领可编辑、保存、关闭、提交等操作' :
          '退回可编辑，关闭和再次提交操作'
        }}
      </text>
    </view> -->

    <ProgressDialog ref="progressDialogRef" title="维修单工单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, provide, nextTick, watch } from 'vue'
import dayjs from 'dayjs'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import { DistributionStatusEnum, DistributionStatusList, KeyToLabel } from './formDes.js'
import MaterialDetailItem from '@/pages-server/sparePartsManager/components/MaterialDetailItem.vue'
import DistributionListTable from '@/pages-server/sparePartsManager/components/DistributionListTable.vue'

// 响应式数据
const pageLoad = ref(false)
const applyDetail = ref<any>({}) // 申请详情数据
const eventList = ref<any[]>([]) // 跟踪流程数据
const orgTree = ref<any[]>([]) // 组织树数据
const selectedProducts = ref<any[]>([]) // 选择的产品列表
// 路由参数
const extStatus = ref('')
const orderNo = ref('')
const status = ref('') // 申请状态：READY_STOCK_OUT(待出库)、READY_RECEIVE(待收货)、FINISH(已收货)、CLOSE(已关单)
const from = ref('')
const warehouseId = ref('') // 仓库ID

// 组件引用
const progressDialogRef = ref<any>(null)

// 计算属性
// 当前状态
const currentStatus = computed(() => {
  return status.value || applyDetail.value.flowStatus
})

// 时间格式化
const timeFormatStr = (val: string) => {
  return val ? timeFormat(val, 'YYYY-MM-DD HH:mm') : ''
}

// KeyToLabel 方法
const keyToLabel = (k: string, a: any[]) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}

// 优先级配置
const OrderPriorityLevelList = [
  { key: 'NORMAL', label: '一般', color: '#FFB551' },
  { key: 'HIGH', label: '重要', color: '#FF485B' },
  { key: 'URGENT', label: '紧急', color: 'red' },
]

const OrderPriorityLevelMap = {
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
}

// 页面加载
onLoad((params) => {
  extStatus.value = params.extStatus || ''
  orderNo.value = params.orderNo || ''
  status.value = params.status || ''
  from.value = params.from || ''
  warehouseId.value = params.warehouseId || ''

  init()
  getOrderAllEventList()
})

// 获取工单跟踪流程
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: orderNo.value,
    })

    if (data && data.result) {
      data.result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormatStr(item.createTime) : ''
      })
      eventList.value = data.result
    }
    console.log('工单跟踪流程', eventList.value)
  } catch (error) {
    console.error('获取工单跟踪流程失败', error)
  }
}

// 初始化
const init = async () => {
  try {
    await getApplyDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 获取领料单详情
const getApplyDetail = async () => {
  pageLoad.value = false
  uni.showLoading({
    title: '详情获取中...',
  })

  const res = await httpGet('/drsp_elf/equipment/receive/order/detail', {
    orderNo: orderNo.value,
  })

  if (res.code === 0 && res.data) {
    await handleData(res.data)
    await queryOrgTree()

    // 页面数据加载完成
  } else {
    uni.showToast({
      title: res.msg || '获取详情失败',
      icon: 'none',
    })
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 处理数据
const handleData = async (data: any) => {
  // 使用接口返回的字段，不做额外映射
  applyDetail.value = data
  console.log('data.equipmentContents', data.equipmentContents)

  // 如果status、extStatus没有值，则使用返回数据中的值进行赋值
  if (!status.value && data.flowStatus) {
    status.value = data.flowStatus
  }
  if (!extStatus.value && data.extStatus) {
    extStatus.value = data.extStatus
  }

  // 如果从URL传递了warehouseId，则优先使用URL中的值
  if (warehouseId.value && warehouseId.value !== data.warehouseId) {
    data.warehouseId = warehouseId.value
    applyDetail.value.warehouseId = warehouseId.value
  }

  // 等待下一个tick，确保warehouseId已经传递给子组件
  await nextTick()

  // 初始化选择的产品列表 - 使用接口字段 equipmentContents
  if (data.equipmentContents && Array.isArray(data.equipmentContents)) {
    // 直接使用接口字段，不做额外映射
    selectedProducts.value = data.equipmentContents.map((item: any) => ({
      ...item,
      // 对于分配发货清单，使用 assignQuantity 作为已分配数量
      allocatedQuantity: item.assignQuantity || 0,
      // 保持原有字段用于兼容性
      changeQuantity: item.assignQuantity || item.applyQuantity || 0,
      id: item.equipmentId,
      name: item.equipmentName,
    }))
    console.log('领料单产品列表', selectedProducts.value)
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree', {
      source: 'all',
    })

    if (data && data.result) {
      orgTree.value = data.result
      if (['DISPATCH', 'REDISPATCH'].includes(applyDetail.value.status)) {
        setChangeProvderInfo(orgTree.value[0])
      }
    }

    uni.hideLoading()
    pageLoad.value = true
  } catch (error) {
    console.error('获取服务站列表失败', error)
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 派单和改派支持切换站点
const setChangeProvderInfo = (data: any) => {
  console.log('setChangeProvderInfo', data)
  applyDetail.value.providerId = data.id
  applyDetail.value.ownerUserName = data.adminName
  applyDetail.value.ownerUserTel = data.adminContactTel
}

// 监听选择的产品列表变化，更新申请详情
watch(
  selectedProducts,
  (products) => {
    console.log('产品列表更新:', products)

    // 更新申请详情中的产品信息 - 将 changeQuantity 映射回 applyQuantity
    applyDetail.value.equipmentContents = products.map((item: any) => ({
      ...item,
      applyQuantity: item.changeQuantity || 1, // 将 changeQuantity 映射回 applyQuantity
      equipmentId: item.id || item.equipmentId, // 确保有正确的 equipmentId 字段
      equipmentName: item.name || item.equipmentName, // 确保有正确的 equipmentName 字段
    }))

    applyDetail.value.applyTotalQuantity = products.reduce((total: number, item: any) => {
      return total + (Number(item.changeQuantity) || 0)
    }, 0)
  },
  { deep: true },
)

// 打开进度弹窗
const openProgress = () => {
  console.log('打开进度弹窗')
  if (progressDialogRef.value) {
    progressDialogRef.value.open()
  }
}

// 确认收货
const onConfirmReceive = () => {
  uni.showModal({
    title: '确认收货',
    content: '确认收货所有商品吗？收货后将无法撤销。',
    success: (res) => {
      if (res.confirm) {
        executeConfirmReceive()
      }
    },
  })
}

// 执行确认收货
const executeConfirmReceive = async () => {
  uni.showLoading({ title: '确认收货中...' })

  try {
    // 构建请求参数 - 只需要传递 orderNo
    const requestData = {
      orderNo: orderNo.value,
    }

    console.log('确认收货请求参数:', requestData)

    // 调用确认收货接口
    const res = await httpPost('/drsp_elf/equipment/receive/order/confirm', requestData)

    if (res.code === 0) {
      uni.showToast({
        title: '收货成功',
        icon: 'success',
      })

      // 收货成功后更新状态并返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.msg || '收货失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('确认收货失败:', error)
    uni.showToast({
      title: '收货失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 打开进度弹窗
const openProgressDialog = () => {
  if (progressDialogRef.value) {
    progressDialogRef.value.openDialog()
  }
}

// 替换列表（操作完成后的跳转逻辑）
const replaceList = async () => {
  //【待回复】【待派单】【已退单】【待审核】【待协助】【待完工】菜单，工单详情，操作完成后，都返回到首页
  //【抢单】【待接单】【待到达】【挂起中】返回详情
  const list = [
    { status: 'READY_REPLY', back: true, goStatus: '' },
    { status: 'READY_DISPATCH', back: true, goStatus: '' },
    { status: 'BACK', back: true, goStatus: '' },
    { status: 'ASSIST', back: true, goStatus: '' },
    { status: 'SNATCH', back: false, goStatus: 'READY_REACH' }, //抢单
    { status: 'READY_ACCEPT', back: false, goStatus: 'READY_REACH' }, //待接单
    { status: 'READY_REACH', back: false, goStatus: 'READY_COMPLETE' }, //待到达
    { status: 'HANG', back: false, goStatus: 'READY_COMPLETE' }, //挂起中
  ]

  const current = list.find((v) => v.status === status.value)
  if (current?.back) {
    uni.navigateBack({
      delta: 2,
    })
  } else if (current) {
    uni.redirectTo({
      url: `/pages-order/repairOrder/orderDetail?orderNo=${orderNo.value}&from=home-allOrder&status=${current.goStatus}`,
    })
    await init()
  }
}

// 提供给子组件的数据
provide('detail', {
  applyDetail,
  eventList,
  orgTree,
  extStatus: computed(() => extStatus.value),
  orderNo: computed(() => orderNo.value),
  status: computed(() => status.value),
  from: computed(() => from.value),
  warehouseId: computed(() => warehouseId.value),
  timeFormat: timeFormatStr,
  keyToLabel,
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  DistributionStatusEnum,
  DistributionStatusList,
  KeyToLabel,
  getOrderAllEventList: () => {
    if (applyDetail.value.status === 'READY_COMPLETE') {
      getApplyDetail()
    }
  },
  init,
  getApplyDetail,
  queryOrgTree,
  setChangeProvderInfo,
  goBack,
  openProgressDialog,
  replaceList,
})
</script>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #00a8ff 0, #007bff 340rpx, #f7f7f7 494rpx);

  .detail-page {
    overflow-y: auto;
    flex: 1;
    padding: 20rpx 0;
  }
}

.detail-card {
  padding-bottom: 200rpx;
}

.back_text {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.footer {
  height: 120rpx;
  background-color: #fff;
  box-shadow: 0 -4rpx 8rpx 0 rgba(0, 0, 0, 0.09);
  padding: 32rpx 32rpx 0;
  .btn-item {
    flex: 1;
    margin-right: 20rpx;
  }
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-space-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.h-scrollbar {
  overflow-x: auto;
}

.mt24 {
  margin-top: 24rpx;
}

.operation-tips {
  padding: 20rpx 32rpx;
  background-color: #fff5f5;
  margin: 20rpx 32rpx;
  border-radius: 8rpx;
  border-left: 4rpx solid #ff4757;

  .tips-text {
    color: #ff4757;
    font-size: 24rpx;
    line-height: 1.5;
  }
}
</style>
