<!-- 巡检工单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检工单详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-card" v-if="orderDetail.status">
        <OrderNoTag :orderDetail="orderDetail"></OrderNoTag>
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
        />
        <!-- 工单信息 -->
        <OrderInfo :orderDetail="orderDetail" :orderNo="orderNo"></OrderInfo>
        <!-- 选择工程师 -->
        <SelectEngineer
          v-if="showSelectEngineer && isAllOrderWithPermission"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
        ></SelectEngineer>
        <!-- 巡检信息 -->
        <InspectionInfo
          v-if="orderDetail.finishTime"
          :checkList="orderDetail.checkList"
          :orderDetail="orderDetail"
        ></InspectionInfo>
        <!-- 验收信息 -->
        <CommentCom v-if="comment" :comment="comment" :orderDetail="orderDetail"></CommentCom>
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="详情获取中..."></uv-loading-page>
      </view>
    </view>
    <view class="selectEngineerCard fc" v-if="engineerUserList.length">
      <view class="title">已选{{ engineerUserList.length }}人：</view>
      <view class="selectEngineer h-scrollbar fc">
        <view class="selectEngineer-item" v-for="(item, index) in engineerUserList" :key="index">
          <image
            class="selectEngineer-avatar"
            :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
            alt=""
            style="width: 100rpx; height: 100rpx"
          />
          <view class="selectEngineer-name fcc">
            <view class="engineer-name-span" v-if="item.userNo === ownerUserNo">
              <view class="owner-icon-wrapper">
                <view class="owner-icon">责</view>
              </view>
            </view>
            <text>{{ item.name }}</text>
          </view>
        </view>
      </view>
    </view>
    <DetailBtn
      v-if="isAllOrderWithPermission"
      :orderDetail="orderDetail"
      :type="3"
      :orgTree="orgTree"
      @success="replaceList"
      @assistReach="init"
    ></DetailBtn>
    <view
      v-if="['READY_ACCEPTANCE'].includes(status) && isAllOrderWithPermission"
      class="flex-space-between footer"
    >
      <!-- <view class="back_text btn-item" @click="goBack">
        <image :src="`${IMG_BASE_URL}/apply/back.png`" alt="" style="width: 54rpx; height: 54rpx" />
        返回
      </view> -->
      <view class="btn-item">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickModify"
        >
          修改
        </uv-button>
      </view>
      <view class="btn-item" style="margin-left: 20rpx">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickPreview"
        >
          预览
        </uv-button>
      </view>
      <view class="btn-item" style="margin-left: 20rpx">
        <uv-button
          type="primary"
          shape="circle"
          :customStyle="{ borderRadius: '50rpx' }"
          @click="onClickShare"
        >
          分享
        </uv-button>
      </view>
    </view>
    <BottomBtn
      :isShowBack="true"
      label="工单预览"
      v-else-if="['FINISH'].includes(status)"
      @click="onClickPreview"
    ></BottomBtn>

    <BottomBtn
      :isShowBack="true"
      label="修订"
      v-if="['READY_REVISE'].includes(status)"
      @click="onClickRevise"
    />

    <ProgressDialog
      ref="progressDialogRef"
      title="巡检单工单流程"
      :eventList="eventList"
    ></ProgressDialog>
    <SignInfoDialog
      ref="signInfoDialogRef"
      title="签到信息"
      :eventList="orderDetail.signRecordList || []"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus } from '@/utils/enums'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import OrderNoTag from '@/pages-order/inspectionOrder/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import OrderInfo from '@/pages-order/inspectionOrder/components/orderInfo.vue'
import SelectEngineer from '@/pages-order/inspectionOrder/components/selectEngineer.vue'
import InspectionInfo from '@/pages-order/inspectionOrder/components/inspectionInfo.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import DetailBtn from '@/pages-order/inspectionOrder/components/detailBtn.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'
import { OrderPriorityLevelList, OrderPriorityLevelMap, KeyToLabel } from './formdesc.js'

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const engineerUserList = ref<any[]>([])
const ownerUserNo = ref('')

// 路由参数
const orderNo = ref('')
const status = ref('')
const from = ref('')

// 组件引用
const progressDialogRef = ref<any>(null)
const signInfoDialogRef = ref<any>(null)

// 计算属性
const showSelectEngineer = computed(() => {
  const orderStatusBool = ['READY_DISPATCH', 'BACK'].includes(orderDetail.value.status)
  return status.value !== 'SNATCH' && orderStatusBool
})

// 是否展示验收信息
const comment = computed(() => {
  const isShow = !!orderDetail.value.commentFlag
  const statusShow = ['FINISH'].includes(orderDetail.value.customerOrderStatus)
  return isShow && statusShow && orderDetail.value.commentInfo
})

// 扩展的校验逻辑：检查是否满足 allOrder 的所有条件
const isAllOrderWithPermission = computed(() => {
  console.log('from.value', from.value)
  // 直接展示
  if (from.value === 'allOrder') {
    return true
  }

  // 状态条件：详情接口返回的status在指定状态列表里[待接单、待到达、待出发、待完工、挂起中]
  const allowedStatuses = ['READY_ACCEPT', 'READY_REACH', 'READY_TO_GO', 'READY_COMPLETE', 'HANG']
  if (!allowedStatuses.includes(orderDetail.value.status)) {
    return false
  }

  // 工程师权限条件：详情接口返回的engineerIds里包含当前登录用户的userId
  try {
    const userStore = useUserStore()
    const storeUserInfo = computed(() => userStore.userInfo)
    const currentUserId = storeUserInfo.value?.userId

    if (!currentUserId) {
      return false
    }

    // 检查 engineerIds 数组是否包含当前用户ID
    const engineerIds = orderDetail.value.engineerIds || []
    return engineerIds.includes(currentUserId)
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return false
  }
})

// 页面加载
onLoad((params) => {
  orderNo.value = params.orderNo || ''
  status.value = params.status || ''
  from.value = params.from || ''

  getOrderAllEventList()
  init()
})

// 获取工单跟踪流程
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: orderNo.value,
    })

    if (data && data.result) {
      data.result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
      })
      eventList.value = data.result
    }
  } catch (error) {
    console.error('获取工单跟踪流程失败', error)
  }
}

// 初始化
const init = async () => {
  try {
    await getInspectionOrderDetail()
  } catch (error) {
    console.error('初始化失败', error)
    await getInspectionOrderDetail()
  }
}

// 获取巡检工单详情
const getInspectionOrderDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    const { data } = await httpGet('/drsp_elf/inspect/order/child/detail', {
      orderNo: orderNo.value,
    })

    if (data) {
      data.finishTime = data.finishTime ? timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm') : ''
      data.visitTime = data.visitTime ? timeFormat(data.visitTime, 'YYYY-MM-DD HH:mm') : ''
      data.createTime = data.createTime ? timeFormat(data.createTime, 'YYYY-MM-DD HH:mm') : ''
      data.checkList = data.checkList || {}
      data.checkList.afterFileUrls = data.checkList.afterFileUrls || []
      data.checkList.beforeFileUrls = data.checkList.beforeFileUrls || []
      data.checkList.voucherFileUrls = data.checkList.voucherFileUrls || []
      orderDetail.value = data

      // 如果status没有值，则使用返回数据中的值进行赋值
      if (!status.value && data.status) {
        status.value = data.status
      }

      await queryOrgTree()
    }
  } catch (error) {
    console.error('获取工单详情失败', error)
    uni.hideLoading()
    pageLoad.value = true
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
      if (['DISPATCH', 'REDISPATCH'].includes(orderDetail.value.status)) {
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
  orderDetail.value.providerId = data.id
  orderDetail.value.ownerUserName = data.adminName
  orderDetail.value.ownerUserTel = data.adminContactTel
}

// 工程师选择变化
const engineerListChange = (e: any) => {
  engineerUserList.value = e.engineerUserList
  ownerUserNo.value = e.ownerUserNo
}

// 点击修订
const onClickRevise = () => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/complete?orderNo=${orderDetail.value.orderNo}&taskOrderNo=${orderDetail.value.taskOrderNo}&status=READY_REVISE`,
  })
}

// 点击修改
const onClickModify = () => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/complete?orderNo=${orderDetail.value.orderNo}&taskOrderNo=${orderDetail.value.taskOrderNo}&status=${orderDetail.value.status}`,
  })
}

// 点击预览
const onClickPreview = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderDetail.value.orderNo}`,
  })
}

// 点击分享
const onClickShare = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/shareOrder?qrcode=${orderDetail.value.shareLink}`,
  })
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

// 查看签到信息
const openSignDialog = () => {
  if (signInfoDialogRef.value) {
    signInfoDialogRef.value.openDialog()
  }
}

// 替换列表（操作完成后的跳转逻辑）
const replaceList = async () => {
  const list = [
    { status: 'READY_REPLY', back: true, goStatus: '' },
    { status: 'READY_DISPATCH', back: true, goStatus: '' },
    { status: 'BACK', back: true, goStatus: '' },
    { status: 'ASSIST', back: true, goStatus: '' },
    { status: 'SNATCH', back: false, goStatus: 'READY_TO_GO' }, //抢单
    { status: 'READY_ACCEPT', back: false, goStatus: 'READY_REACH' }, //待接单
    { status: 'READY_REACH', back: false, goStatus: 'READY_COMPLETE' }, //待到达
    { status: 'READY_TO_GO', back: false, goStatus: 'READY_REACH' }, // 待出发
    { status: 'HANG', back: false, goStatus: 'READY_COMPLETE' },

    
  ]

  const current = list.find((v) => v.status === status.value)
  if (current?.back) {
    uni.navigateBack({
      delta: 2,
    })
  } else if (current) {
    uni.redirectTo({
      url: `/pages-order/inspectionOrder/orderDetail?orderNo=${orderNo.value}&from=allOrder&status=${current.goStatus}`,
    })
    await init()
    await getOrderAllEventList()
  }
}

// 提供给子组件的数据
provide('detail', {
  orderDetail,
  eventList,
  orgTree,
  engineerUserList,
  ownerUserNo,
  status: computed(() => status.value), // 修复：使用路由参数中的status，而不是orderDetail.value.status
  orderNo: computed(() => orderNo.value),
  from: computed(() => from.value),
  showSelectEngineer,
  comment,
  isAllOrderWithPermission,
  timeFormat: (date: string) => timeFormat(date, 'YYYY-MM-DD'),
  keyToLabel: KeyToLabel,
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  OrderStatus,
  init,
  getInspectionOrderDetail,
  queryOrgTree,
  setChangeProvderInfo,
  engineerListChange,
  onClickRevise,
  onClickModify,
  onClickPreview,
  onClickShare,
  goBack,
  openProgressDialog,
  openSignDialog,
  replaceList,
  getOrderAllEventList,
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

.selectEngineerCard {
  height: 200rpx;
  width: 100%;
  box-sizing: border-box;
  background-color: #fff;
  padding: 32rpx 32rpx 0;
  /* 为底部固定按钮预留空间，避免重叠 */
  margin-bottom: 144rpx; /* BottomBtn的高度 */
  /* 确保在页面底部时不会被底部按钮遮挡 */
  position: relative;
  z-index: 1;

  .title {
    font-size: 32rpx;
    font-family: PingFangSC-Bold;
    color: #4080ff;
    font-weight: bold;
  }

  .selectEngineer {
    overflow-x: auto;
    flex: 1;

    .selectEngineer-item {
      padding: 0 30rpx;
      text-align: center;
    }

    .selectEngineer-avatar {
      width: 100rpx;
      height: 100rpx;
    }

    .selectEngineer-name {
      text-align: center;
      font-size: 24rpx;
      padding-top: 8rpx;
    }
  }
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
  padding: 0 32rpx;
  box-shadow: 0 -4rpx 8rpx 0 rgba(0, 0, 0, 0.09);
  .btn-item {
    flex: 1;
    // margin-right: 20rpx;
  }
}

.engineer-name-span {
  color: #333;
  font-size: 24rpx;
  font-family: PingFangSC-Bold;
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  margin-right: 4rpx;

  .owner-icon-wrapper {
    display: inline-block;
    background-image: linear-gradient(to Bottom, #fad861 0%, #f76c1d 100%);
    color: white;
    box-sizing: border-box;
    border-radius: 4rpx;

    .owner-icon {
      transform: scale(0.8);
      display: inline-block;
    }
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
</style>
