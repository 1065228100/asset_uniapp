<!-- 工程单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '工程单详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <!-- <view class="detail-bg"> </view> -->
      <view class="detail-card" v-if="orderDetail.status">
        <OrderNoTag :orderDetail="orderDetail"></OrderNoTag>
        <!-- 工单信息 -->
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgressDialog"
          :data="eventList"
          :orderEvents="orderEvents"
        />
        <OrderInfo ref="orderInfo" :orderDetail="orderDetail" :orderNo="orderNo"></OrderInfo>
        <!-- 选择工程师 -->
        <SelectEngineer
          v-if="showSelectEngineer && isAllOrderWithPermission"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
        ></SelectEngineer>
        <!-- 完工信息 -->
        <FinishInfo
          v-if="orderDetail.finishTime"
          :orderDetail="orderDetail"
          :finishInfo="orderDetail.finishInfo"
        ></FinishInfo>
        <!-- 验收信息 -->
        <!-- <CommentCom v-if="comment" :comment="comment" :orderDetail="orderDetail"></CommentCom> -->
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
            srcset=""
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
    <!-- <BottomBtn
      :isShowBack="true"
      label="修订"
      v-if="extStatus"
      @click="onClickRevise"
    /> -->
    <BottomBtn
      :isShowBack="true"
      label="修订"
      v-if="['READY_REVISE'].includes(status)"
      @click="onClickRevise"
    />
    <DetailBtn
      v-if="isAllOrderWithPermission"
      :orderDetail="orderDetail"
      :type="3"
      :orgTree="orgTree"
      @success="replaceList"
      @assistReach="init"
    ></DetailBtn>

    <ProgressDialog
      ref="progressDialogRef"
      title="工程单工单流程"
      :eventList="eventList"
      :orderEvents="orderEvents"
    ></ProgressDialog>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus } from '@/utils/enums'
import { useUserStore } from '@/store/user'
import { OrderPriorityLevelList, OrderPriorityLevelMap, KeyToLabel } from './components/formdesc.js'
import OrderNoTag from '@/businessCom/order/engineering/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import OrderInfo from '@/pages-order/engineeringDelivery/components/orderInfo.vue'
import SelectEngineer from '@/pages-order/engineeringDelivery/components/selectEngineer.vue'
import FinishInfo from '@/pages-order/engineeringDelivery/components/finishInfo.vue'
import DetailBtn from '@/pages-order/engineeringDelivery/components/detailBtn.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import { timeFormat } from '@/utils/index'

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const engineerUserList = ref<any[]>([])
const ownerUserNo = ref('')
const orderEvents = ref({
  REGISTER: { label: '登记', key: 'REGISTER' },
})

// 路由参数
const extStatus = ref('')
const orderNo = ref('')
const status = ref('')
const from = ref('')

// 进度弹窗引用
const progressDialogRef = ref<any>(null)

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

// 提供给子组件的数据 - 修复：提供完整的数据，保持与原页面一致
provide('detail', {
  orderDetail,
  eventList,
  orgTree,
  engineerUserList,
  ownerUserNo,
  orderEvents,
  status: computed(() => status.value), // 修复：使用路由参数中的status，而不是orderDetail.status
  orderNo: computed(() => orderNo.value),
  from: computed(() => from.value),
  extStatus: computed(() => (extStatus.value ? true : '')),
  showSelectEngineer,
  comment,
  isAllOrderWithPermission,
  // 提供方法
  timeFormat: (val: any, format?: string) => timeFormat(val, format || 'YYYY-MM-DD  HH:mm'),
  keyToLabel: KeyToLabel,
  onClickRevise,
  engineerListChange,
  setChangeProvderInfo,
  init,
  getEngineeringOrderDetail,
  queryOrgTree,
  replaceList,
  // 提供常量
  OrderStatus,
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
})

// 页面加载
onLoad((params) => {
  extStatus.value = params.extStatus || ''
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
    // 没有获取到微信环境或者pc微信浏览器环境，则直接获取详情
    await getEngineeringOrderDetail()
  } catch (error) {
    console.error('初始化失败', error)
    await getEngineeringOrderDetail()
  }
}

// 获取工程单详情
const getEngineeringOrderDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    const orderDetailCache = uni.getStorageSync('engineeringOrderDetail')
    if (orderDetailCache) {
      orderDetail.value = JSON.parse(orderDetailCache)
    }

    const { data } = await httpGet('/drsp_elf/engineering/order/detail', {
      orderNo: orderNo.value,
    })

    if (data) {
      data.visitTimeDesc = data.visitTime ? timeFormat(data.visitTime) : ''
      data.finishTimeDesc = data.finishTime ? timeFormat(data.finishTime) : ''
      data.finishInfo.afterFileUrls = data.finishInfo.afterFileUrls || []
      data.finishInfo.beforeFileUrls = data.finishInfo.beforeFileUrls || []
      data.finishInfo.voucherFileUrls = data.finishInfo.voucherFileUrls || []

      orderDetail.value = data

      // 如果status、extStatus没有值，则使用返回数据中的值进行赋值
      if (!status.value && data.status) {
        status.value = data.status
      }
      if (!extStatus.value && data.extStatus) {
        extStatus.value = data.extStatus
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

// 修订
const onClickRevise = () => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/complete?orderNo=${orderNo.value}&status=READY_REVISE`,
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
      url: `/pages-order/engineeringDelivery/orderDetail?orderNo=${orderNo.value}&from=allOrder&status=${current.goStatus}`,
    })
    await init()
    await getOrderAllEventList()
  }
}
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

  .title {
    font-size: 32rpx;
    font-family: PingFangSC-Bold;
    color: #4080ff;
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

.engineer-name-span {
  color: #333;
  font-size: 24rpx;
  font-family: PingFangSC-Bold;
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

.h-scrollbar {
  overflow-x: auto;
}
</style>
