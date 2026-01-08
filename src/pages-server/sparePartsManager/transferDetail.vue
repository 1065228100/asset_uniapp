<!-- 移交单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '移交单详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-card" v-if="transferDetail.orderNo">
        <!-- 移交单号卡片 -->
        <TransferOrderNoTag :orderDetail="transferDetail"></TransferOrderNoTag>

        <!-- 跟踪流程模块 -->
        <WorkOrderProgress
          :orderDetail="transferDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
          title="跟踪流程"
        />

        <!-- 移交详情模块 -->
        <TransferDetailCom
          :orderDetail="transferDetail"
          :orderNo="orderNo"
          @openProgress="openProgress"
        />

        <!-- 移交货品清单模块 -->
        <TransferListTable
          :productList="transferProducts"
          :editable="false"
        />

        <!-- 接收货品详情模块 -->
        <ReceiveGoodsDetail
          :orderDetail="transferDetail"
          :status="currentStatus"
          :editable="isReceiveEditable"
          @update="onReceiveInfoUpdate"
        />

      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <!-- 待确认状态按钮 - 只有当前用户是接收用户时才显示 -->
    <view v-if="shouldShowBottomButtons" class="bottom-double-btn">
      <view class="btn-item" @click="onReturn">
        关闭
      </view>
      <view class="btn-item" @click="onConfirmReceive">
        接收货品确认
      </view>
    </view>

    <ProgressDialog ref="progressDialogRef" title="移交单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import TransferOrderNoTag from '@/pages-server/sparePartsManager/components/transferOrderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import TransferDetailCom from '@/pages-server/sparePartsManager/components/transferDetailCom.vue'
import TransferListTable from '@/pages-server/sparePartsManager/components/transferListTable.vue'
import ReceiveGoodsDetail from '@/pages-server/sparePartsManager/components/receiveGoodsDetail.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'

// 响应式数据
const pageLoad = ref(false)
const transferDetail = ref<any>({}) // 移交单详情数据
const eventList = ref<any[]>([]) // 跟踪流程数据
const transferProducts = ref<any[]>([]) // 移交货品列表
const receiveInfo = ref<any>({}) // 接收信息

// 路由参数
const orderNo = ref('')
const status = ref('') // 移交状态
const from = ref('')

// 组件引用
const progressDialogRef = ref<any>(null)

// 计算属性
// 当前状态 - 直接使用接口返回的flowStatus
const currentStatus = computed(() => {
  return transferDetail.value?.flowStatus || status.value || 'READY_CONFIRM'
})

// 是否可编辑接收信息
const isReceiveEditable = computed(() => {
  return currentStatus.value === 'READY_CONFIRM'
})

// 是否显示底部按钮 - 需要同时满足状态为READY_CONFIRM且当前用户为接收用户
const shouldShowBottomButtons = computed(() => {
  if (currentStatus.value !== 'READY_CONFIRM') {
    return false
  }

  // 在计算属性内部获取用户信息
  const userStore = useUserStore()
  const currentUserId = userStore.userInfo?.userId
  const receiveUserId = transferDetail.value?.receiveUserId

  // 只有当前用户是接收用户时才显示按钮
  return currentUserId && receiveUserId && currentUserId === receiveUserId
})


// 时间格式化
const timeFormatStr = (val: string) => {
  return val ? timeFormat(val, 'YYYY-MM-DD HH:mm') : ''
}

// 页面加载
onLoad((params) => {
  orderNo.value = params.orderNo || ''
  status.value = params.status || ''
  from.value = params.from || ''

  init()
  getOrderAllEventList()
})

// 获取工单跟踪流程
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: orderNo.value,
    })

    if (data && (data as any).result) {
      (data as any).result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormatStr(item.createTime) : ''
      })
      eventList.value = (data as any).result
    }
    console.log('移交单跟踪流程', eventList.value)
  } catch (error) {
    console.error('获取移交单跟踪流程失败', error)
  }
}

// 初始化
const init = async () => {
  try {
    await getTransferDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 获取移交单详情
const getTransferDetail = async () => {
  pageLoad.value = false
  uni.showLoading({
    title: '详情获取中...',
  })

  const res = await httpGet('/drsp_elf/equipment/transfer/order/detail', {
    orderNo: orderNo.value,
  })

  if (res.code === 0 && res.data) {
    await handleTransferData(res.data)
  } else {
    uni.showToast({
      title: res.msg || '获取详情失败',
      icon: 'none'
    })
  }

  uni.hideLoading()
  pageLoad.value = true
}

// 处理移交单数据
const handleTransferData = async (data: any) => {
  transferDetail.value = data
  console.log('移交单详情数据', data)

  // 如果status没有值，则使用返回数据中的值进行赋值
  if (!status.value && data.flowStatus) {
    status.value = data.flowStatus
  }

  // 初始化移交货品列表 - 直接使用接口返回的equipmentContents字段
  if (data.equipmentContents && Array.isArray(data.equipmentContents)) {
    transferProducts.value = data.equipmentContents.map((item: any) => ({
      ...item,
      // 移交单使用changeQuantity字段
      changeQuantity: item.changeQuantity || 1,
      id: item.equipmentId || item.id,
      name: item.equipmentName || item.name,
    }))
  }

  // 初始化接收信息 - 根据接口字段构建
  receiveInfo.value = {
    receiveNote: data.acceptedMemo || '',
    receiveImages: data.confirmFileUrls || [],
    receivePerson: data.receiveUserName || '',
    receiveStation: data.receiveUserProviderName || '',
    receiveTime: data.modifyTimeDesc || ''
  }
}



// 处理接收信息更新
const onReceiveInfoUpdate = (data: any) => {
  console.log('接收信息更新:', data)
  receiveInfo.value = { ...receiveInfo.value, ...data }
}



// 打开进度弹窗
const openProgress = () => {
  console.log('打开进度弹窗')
  if (progressDialogRef.value) {
    progressDialogRef.value.open()
  }
}

// 退回操作
const onReturn = () => {
  uni.showModal({
    title: '确认退回',
    content: '确定要退回此移交单吗？',
    confirmText: '确认退回',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        executeReturn()
      }
    }
  })
}

// 执行退回
const executeReturn = async () => {
  uni.showLoading({ title: '退回中...' })

  try {
    // 调用退回移交单接口
    const res = await httpPost('/drsp_elf/equipment/flow/order/close', {
      orderNo: orderNo.value,
      memo: receiveInfo.value.receiveNote || ''
    })

    if (res.code === 0) {
      uni.showToast({
        title: '退回成功',
        icon: 'success'
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.msg || '退回失败',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('退回失败:', error)
    uni.showToast({
      title: '退回失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 确认接收
const onConfirmReceive = () => {
  // 验证必填项
  if (!receiveInfo.value.receiveNote) {
    uni.showToast({
      title: '请输入接收备注',
      icon: 'none'
    })
    return
  }

  uni.showModal({
    title: '确认接收',
    content: '确定要接收此移交单吗？',
    confirmText: '确认接收',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        executeReceive()
      }
    }
  })
}

// 执行接收
const executeReceive = async () => {
  uni.showLoading({ title: '接收中...' })

  try {
    // 提取图片URL数组
    const imageUrls = (receiveInfo.value.receiveImages || []).map((item: any) => {
      return typeof item === 'string' ? item : item.url
    })

    // 调用确认移交单接口
    const res = await httpPost('/drsp_elf/equipment/transfer/order/confirm', {
      orderNo: orderNo.value,
      confirmFileUrls: imageUrls,
      confirmFlag: true,
      memo: receiveInfo.value.receiveNote || ''
    })

    if (res.code === 0) {
      uni.showToast({
        title: '接收成功',
        icon: 'success'
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.msg || '接收失败',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('接收失败:', error)
    uni.showToast({
      title: '接收失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 打开进度弹窗
const openProgressDialog = () => {
  if (progressDialogRef.value) {
    progressDialogRef.value.openDialog()
  }
}

// 提供给子组件的数据
provide('detail', {
  transferDetail,
  eventList,
  orderNo: computed(() => orderNo.value),
  status: computed(() => status.value),
  from: computed(() => from.value),
  timeFormat: timeFormatStr,
  getOrderAllEventList,
  init,
  getTransferDetail,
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

.bottom-double-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;
  display: flex;
  gap: 20rpx;

  .btn-item {
    flex: 1;
    height: 80rpx;
    background: #3c9cff;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 32rpx;
    color: #ffffff;
    cursor: pointer;
    transition: all 0.3s ease;

    &:active {
      background: #2b7ce9;
      transform: scale(0.98);
    }

    &:first-child {
      background: #f5f5f5;
      color: #666666;

      &:active {
        background: #e0e0e0;
      }
    }
  }
}
</style>
