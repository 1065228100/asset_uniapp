<!-- 备件申请详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '申领单详情',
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
        <OrderNoTag :orderDetail="applyDetail"></OrderNoTag>

        <!-- 跟踪流程模块 -->
        <WorkOrderProgress
          :orderDetail="applyDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
        />

        <!-- 根据状态显示不同的内容模块 -->
        <template v-if="isDraftOrReturn">
          <!-- 申领信息模块 (待申领/退回状态可编辑) -->
          <BasicInfoCom
            ref="basicInfoComRef"
            :orderDetail="applyDetail"
            :orderNo="orderNo"
            :editable="true"
            @update="onApplyInfoUpdate"
          />

          <!-- 选择添加备品模块 -->
          <SelectProductCom
            ref="selectProductComRef"
            v-model="selectedProducts"
            :warehouseId="warehouseId || applyDetail.warehouseId"
          />

          <!-- 申领货品清单模块 -->
          <!-- <ApplyListTable
            :productList="selectedProducts"
            :editable="false"
          /> -->
        </template>

        <template v-else>
          <!-- 申领详情模块 (申领中/完成/关单/待出库/待领用状态只读) -->
          <ApplyDetailCom
            :orderDetail="applyDetail"
            :orderNo="orderNo"
            @openProgress="openProgress"
          />

          <!-- 申领货品清单模块 -->
          <ApplyListTable :productList="selectedProducts" :editable="false" />

          <!-- 分配发货详情模块 (仅申领中/完成/关单/待出库/待领用状态显示) -->
          <DistributionTable
            :distributionList="distributionList"
            :parentOrderNo="orderNo"
            :showSummary="true"
            @viewDetail="onViewDistributionDetail"
            @receiveGoods="onReceiveGoods"
            @updateDistributionList="onDistributionListUpdate"
          />
        </template>
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <!-- 待申领状态按钮 -->
    <view
      v-if="(status || applyDetail.flowStatus) === 'READY_APPLY'"
      class="flex-space-between footer"
    >
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onSaveDraft"
        >
          保存
        </uv-button>
      </view>
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClose"
        >
          关闭
        </uv-button>
      </view>
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onSubmit"
        >
          提交申领
        </uv-button>
      </view>
    </view>

    <!-- 退回状态按钮 -->
    <view
      v-else-if="(status || applyDetail.flowStatus) === 'BACK'"
      class="flex-space-between footer"
    >
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClose"
        >
          关闭
        </uv-button>
      </view>
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onSubmit"
        >
          提交申领
        </uv-button>
      </view>
    </view>

    <!-- 完成按钮 - 待领用状态 -->
    <view v-else-if="isShowFinishButton" class="flex-space-between footer">
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="applyOrderFinish"
        >
          完成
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
import { ref, computed, provide, nextTick, watch } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import OrderNoTag from '@/pages-server/sparePartsManager/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import BasicInfoCom from '@/pages-server/sparePartsManager/components/basicInfoCom.vue'
import SelectProductCom from '@/pages-server/sparePartsManager/components/selectProductCom.vue'
import ApplyListTable from '@/pages-server/sparePartsManager/components/applyListTable.vue'
import ApplyDetailCom from '@/pages-server/sparePartsManager/components/applyDetailCom.vue'
import DistributionTable from '@/pages-server/sparePartsManager/components/distributionTable.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'

// 响应式数据
const pageLoad = ref(false)
const isPageInitialized = ref(false) // 页面是否已初始化
const applyDetail = ref<any>({}) // 申请详情数据
const eventList = ref<any[]>([]) // 跟踪流程数据
const orgTree = ref<any[]>([]) // 组织树数据
const selectedProducts = ref<any[]>([]) // 选择的产品列表
const distributionList = ref<any[]>([]) // 分配发货详情列表

// 路由参数
const extStatus = ref('')
const orderNo = ref('')
const status = ref('') // 申请状态：READY_APPLY(待申领)、BACK(退回)、IN_APPLY(申领中)、FINISH(完成)、CLOSE(关单)、READY_STOCK_OUT(待出库)、READY_RECEIVE(待领用)
const from = ref('')
const warehouseId = ref('') // 仓库ID

// 组件引用
const progressDialogRef = ref<any>(null)
const basicInfoComRef = ref<any>(null)
const selectProductComRef = ref<any>(null)

// 用户信息
const userStore = useUserStore()
const storeUserInfo = computed(() => userStore.userInfo)

// 计算属性
// 是否为待申领或退回状态（可编辑状态）
const isDraftOrReturn = computed(() => {
  return ['READY_APPLY', 'BACK'].includes(status.value || applyDetail.value.flowStatus)
})

// 展示完工按钮
const isShowFinishButton = computed(() => {
  const currentStatus = status.value || applyDetail.value.flowStatus

  if (currentStatus == 'FINISH') {
    return false
  }

  // 检查所有设备内容是否已分配完成
  const allAssigned =
    applyDetail.value.equipmentContents?.every(
      ({ readyAssignQuantity }) => readyAssignQuantity <= 0,
    ) || false

  // 检查所有领用单是否已完成（如果有分配列表的话）
  const allFinished =
    distributionList.value.length === 0 ||
    distributionList.value.every(({ flowStatus }) => flowStatus === 'FINISH')

  // 所有条件都满足时才显示完成按钮
  return allAssigned && allFinished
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
  isPageInitialized.value = true
})

// 页面显示时刷新数据
onShow(() => {
  // 只有在页面已经初始化后才刷新数据，避免首次加载时重复请求
  if (isPageInitialized.value && orderNo.value) {
    console.log('页面显示，刷新详情数据')
    init()
    getOrderAllEventList()
  }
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

// 获取备件申请详情
const getApplyDetail = async () => {
  pageLoad.value = false
  uni.showLoading({
    title: '详情获取中...',
  })

  const res = await httpGet('/drsp_elf/equipment/apply/order/detail', {
    orderNo: orderNo.value,
  })

  if (res.code === 0 && res.data) {
    await handleData(res.data)
    await queryOrgTree()

    // 调用子组件方法
    if (basicInfoComRef.value && basicInfoComRef.value.getOrderAllEventList) {
      basicInfoComRef.value.getOrderAllEventList()
    }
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
    // 将 applyQuantity 字段映射为 changeQuantity 字段，以便 ProductItem 组件正确显示
    selectedProducts.value = data.equipmentContents.map((item) => ({
      ...item,
      changeQuantity: item.applyQuantity || 1, // 将 applyQuantity 映射为 changeQuantity
      id: item.equipmentId || item.id, // 确保有正确的 id 字段
      name: item.equipmentName || item.name, // 确保有正确的 name 字段
    }))
    console.log('selectedProducts11', selectedProducts.value)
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

// 处理申领信息更新
const onApplyInfoUpdate = (data: any) => {
  console.log('申领信息更新:', data)
  // 更新申请详情数据
  Object.assign(applyDetail.value, data)
}

// 处理分配列表更新
const onDistributionListUpdate = (list: any[]) => {
  console.log('分配列表更新:', list)
  distributionList.value = list
}

// 监听选择的产品列表变化，更新申请详情
watch(
  selectedProducts,
  (products) => {
    console.log('产品列表更新:', products)

    // 更新申请详情中的产品信息 - 将 changeQuantity 映射回 applyQuantity
    applyDetail.value.equipmentContents = products.map((item) => ({
      ...item,
      applyQuantity: item.changeQuantity || 1, // 将 changeQuantity 映射回 applyQuantity
      equipmentId: item.id || item.equipmentId, // 确保有正确的 equipmentId 字段
      equipmentName: item.name || item.equipmentName, // 确保有正确的 equipmentName 字段
    }))

    applyDetail.value.applyTotalQuantity = products.reduce((total, item) => {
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

// 查看分配详情
const onViewDistributionDetail = (item: any, index: number) => {
  console.log('查看分配详情:', item, index)
  uni.showModal({
    title: '分配详情',
    content: `分配时间：${item.updateTime}\n分配数量：${item.allocatedQuantity}\n分配仓库：${item.warehouseName}\n操作人：${item.operatorName}`,
    showCancel: false,
  })
}

// 去收货
const onReceiveGoods = (item: any, index: number) => {
  console.log('去收货:', item, index)
  // uni.showModal({
  //   title: '确认收货',
  //   content: `确认收货 ${item.assignTotalQuantity || item.allocatedQuantity} 件商品吗？`,
  //   success: (res) => {
  //     if (res.confirm) {
  //       // TODO: 调用收货接口
  //       uni.showToast({
  //         title: '收货成功',
  //         icon: 'success',
  //       })
  //       // 更新状态
  //       distributionList.value[index].status = 'RECEIVED'
  //       distributionList.value[index].receivedQuantity =
  //         item.assignTotalQuantity || item.allocatedQuantity
  //     }
  //   },
  // })
}

// 保存草稿
const onSaveDraft = async () => {
  handleApplyOrder('save')
}

// 提交申领单的统一处理函数
const handleApplyOrder = async (action: 'save' | 'submit') => {
  // 验证必填项
  if (!applyDetail.value.warehouseId) {
    uni.showToast({
      title: '请选择申领仓库',
      icon: 'none',
    })
    return
  }

  if (!selectedProducts.value.length) {
    uni.showToast({
      title: '请选择备件产品',
      icon: 'none',
    })
    return
  }

  // 如果是提交操作，需要二次确认
  if (action === 'submit') {
    uni.showModal({
      title: '确认提交',
      content: '确定要提交此申领单吗？提交后将进入审核流程。',
      confirmText: '确认提交',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          executeApplyOrder(action)
        }
      },
    })
  } else {
    executeApplyOrder(action)
  }
}

// 执行申领单操作
const executeApplyOrder = async (action: 'save' | 'submit') => {
  const loadingTitle = action === 'save' ? '保存中...' : '提交中...'
  uni.showLoading({ title: loadingTitle })

  try {
    // 构建请求参数，按照接口文档要求，与 createGoodsApplication.vue 中的接口一致，多一个 orderNo
    const requestData = {
      orderNo: orderNo.value, // 多一个 orderNo 字段
      warehouseId: applyDetail.value.warehouseId,
      flowType: applyDetail.value.flowType,
      expectedDate: timeFormat(applyDetail.value.expectedDate),
      receiver: applyDetail.value.receiver,
      receiverPhone: applyDetail.value.receiverPhone,
      address: applyDetail.value.address,
      memo: applyDetail.value.memo,
      // providerId 可以不传，根据接口文档说明
      equipmentContents: selectedProducts.value.map((item) => ({
        equipmentId: item.id || item.equipmentId,
        equipmentName: item.name || item.equipmentName,
        groupId: item.groupId,
        equipmentTypeId: item.equipmentTypeId,
        modelNumber: item.modelNumber,
        brand: item.brand,
        unit: item.unit,
        applyQuantity: Number(item.changeQuantity || item.applyQuantity), // 申请数量，使用changeQuantity字段
        serialFlag: item.serialFlag || false,
      })),
    }

    console.log(`${action === 'save' ? '保存草稿' : '提交申领单'}请求参数:`, requestData)

    // 根据操作类型调用不同的接口
    const apiPath =
      action === 'save'
        ? '/drsp_elf/equipment/apply/order/create'
        : '/drsp_elf/equipment/apply/order/submit'

    const res = await httpPost(apiPath, requestData)

    if (res.code === 0) {
      const successTitle = action === 'save' ? '保存成功' : '提交成功'
      uni.showToast({
        title: successTitle,
        icon: 'success',
      })

      // 成功后跳回上一个页面
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      const failTitle = action === 'save' ? '保存失败' : '提交失败'
      uni.showToast({
        title: res.msg || failTitle,
        icon: 'none',
      })
    }
  } catch (error) {
    const errorTitle = action === 'save' ? '保存失败' : '提交失败'
    console.error(`${errorTitle}:`, error)
    uni.showToast({
      title: errorTitle,
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 关闭
const onClose = () => {
  // 使用 uv-modal 弹窗二次确认
  uni.showModal({
    title: '确认关闭',
    content: '确定要关闭此工单吗？关闭后将无法再次操作。',
    confirmText: '确认关闭',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        closeOrder()
      }
    },
  })
}

// 关闭工单接口调用
const closeOrder = async () => {
  uni.showLoading({ title: '关闭中...' })

  // 构建请求参数，按照接口文档要求
  const requestData = {
    orderNo: orderNo.value,
    memo: '', // 备注，可以为空
    name: storeUserInfo.value.userName || '', // 用户名
    phone: storeUserInfo.value.phone || '', // 手机号
    tenantId: storeUserInfo.value.tenantId || null, // 租户id
  }

  console.log('关闭工单请求参数:', requestData)

  const res = await httpPost('/drsp_elf/equipment/flow/order/close', requestData)

  if (res.code === 0) {
    uni.showToast({
      title: '工单关闭成功',
      icon: 'success',
    })

    // 关闭成功后返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    uni.showToast({
      title: res.msg || '关闭失败',
      icon: 'none',
    })
  }

  uni.hideLoading()
}

// 提交申请
const onSubmit = async () => {
  // 额外验证提交申请的必填项
  if (!applyDetail.value.flowType) {
    uni.showToast({
      title: '请选择申领类型',
      icon: 'none',
    })
    return
  }

  if (!applyDetail.value.receiver) {
    uni.showToast({
      title: '请选择收货人',
      icon: 'none',
    })
    return
  }

  // 验证产品数量
  const hasInvalidQuantity = selectedProducts.value.some((item) => {
    const quantity = item.changeQuantity || item.applyQuantity
    return !quantity || quantity <= 0
  })
  if (hasInvalidQuantity) {
    uni.showToast({
      title: '请设置正确的产品数量',
      icon: 'none',
    })
    return
  }

  // 调用统一处理函数
  handleApplyOrder('submit')
}

// 打开进度弹窗
const openProgressDialog = () => {
  if (progressDialogRef.value) {
    progressDialogRef.value.openDialog()
  }
}

// 申领单完成
const applyOrderFinish = async () => {
  try {
    // 确认是否完成申领单
    const confirmResult = await new Promise((resolve) => {
      uni.showModal({
        title: '确认完成',
        content: '确定要完成此申领单吗？',
        confirmText: '确认完成',
        cancelText: '取消',
        success: (res) => {
          resolve(res.confirm)
        },
      })
    })

    if (!confirmResult) {
      return
    }

    uni.showLoading({ title: '完成中...' })

    const res = await httpPost('/drsp_elf/equipment/apply/order/finish', {
      orderNo: orderNo.value,
      memo: '',
    })

    if (res.code === 0) {
      uni.showToast({
        title: '申领单完成成功',
        icon: 'success',
      })

      // 完成后返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.msg || '完成失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('完成申领单失败:', error)
    uni.showToast({
      title: error.errMsg || '完成失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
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
  isShowFinishButton,
  applyOrderFinish,
  getOrderAllEventList: () => {
    if (applyDetail.value.status === 'READY_COMPLETE') {
      getApplyDetail()
    }
  },
  init,
  getApplyDetail,
  queryOrgTree,
  setChangeProvderInfo,
  onSaveDraft,
  handleApplyOrder,
  executeApplyOrder,
  onClose,
  closeOrder,
  onSubmit,
  openProgressDialog,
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
    padding: 40rpx 0;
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
  height: 144rpx;
  background-color: #fff;
  box-shadow: 0 -4rpx 8rpx 0 rgba(0, 0, 0, 0.09);
  padding: 0 32rpx;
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
