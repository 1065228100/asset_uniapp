<!-- 事项工单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '事项工单详情',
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

        <!-- 派单信息-选择工程师 -->
        <SelectEngineer
          v-if="showSelectEngineer && isAllOrderWithPermission"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
        ></SelectEngineer>
        <!-- 完工信息 -->
        <EventInfo v-if="orderDetail.finishTime" :orderDetail="orderDetail"></EventInfo>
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
    <BottomBtn
      :isShowBack="true"
      v-else-if="['READY_REVISE'].includes(status)"
      label="修订"
      @click="onClickRevise"
    />
    <ProgressDialog ref="progressDialogRef" title="事项单工单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, provide } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus } from '@/utils/enums'
import { useUserStore } from '@/store/user'
import OrderNoTag from '@/pages-order/eventOrder/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import OrderInfo from '@/pages-order/eventOrder/components/orderInfo.vue'
import SelectEngineer from '@/pages-order/eventOrder/components/selectEngineer.vue'
import EventInfo from '@/pages-order/eventOrder/components/eventInfo.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import DetailBtn from '@/pages-order/eventOrder/components/detailBtn.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import { timeFormat } from '@/utils/index'
import { OrderPriorityLevelList, OrderPriorityLevelMap, KeyToLabel } from './components/formdesc.js'

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const engineerUserList = ref<any[]>([])
const ownerUserNo = ref('')

// 路由参数
const pages = getCurrentPages()
const currentPage = pages[pages.length - 1]
const options = (currentPage as any)?.options || {}

const extStatus = ref(options.extStatus || '')
const orderNo = ref(options.orderNo || '')
const status = ref(options.status || '')
const from = ref(options.from || '')

// 进度弹窗引用
const progressDialogRef = ref<any>(null)

// 计算属性
const showSelectEngineer = computed(() => {
  const orderStatus_bool = ['READY_DISPATCH', 'BACK'].includes(orderDetail.value.status)
  return status.value !== 'SNATCH' && orderStatus_bool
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

// 方法
const timeFormatStr = (val: string) => {
  return val ? timeFormat(val, 'YYYY-MM-DD HH:mm') : ''
}
// 提供给子组件的数据 - 使用computed保持响应式
provide('detail', {
  orderDetail,
  eventList,
  orgTree,
  engineerUserList,
  ownerUserNo,
  // 枚举数据，与原页面保持一致
  OrderStatus,
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  // 使用computed保持响应式，与其他页面保持一致
  status: computed(() => status.value), // 修复：使用路由参数的status，与原页面保持一致
  orderNo: computed(() => orderNo.value),
  extStatus: computed(() => extStatus.value),
  from: computed(() => from.value),
  showSelectEngineer,
  comment,
  isAllOrderWithPermission,
  // 工具方法
  keyToLabel: KeyToLabel,
  timeFormat: (date: string) => {
    return date ? timeFormat(date, 'YYYY-MM-DD') : ''
  },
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
    await getEventOrderDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 获取事项工单详情
const getEventOrderDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    const { data } = await httpGet('/drsp_elf/matter/order/detail', {
      orderNo: orderNo.value,
    })

    if (data) {
      data.finishTime = data.finishTime ? timeFormatStr(data.finishTime) : ''
      data.visitTime = data.visitTime ? timeFormatStr(data.visitTime) : ''
      data.createTime = data.createTime ? timeFormatStr(data.createTime) : ''

      orderDetail.value = data

      // 如果status、extStatus没有值，则使用返回数据中的值进行赋值
      if (!status.value && data.status) {
        status.value = data.status
      }
      if (!extStatus.value && data.extStatus) {
        extStatus.value = data.extStatus
      }

      console.log('orderDetail', orderDetail.value)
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
      console.log('orderDetail.value.status', orderDetail.value.status)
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
  console.log('setChangeProvderInfo', data)
  orderDetail.value.isProviderIdChange = true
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
    url: `/pages-order/eventOrder/complete?orderNo=${orderNo.value}&taskOrderNo=${orderDetail.value.taskOrderNo}&status=READY_REVISE`,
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
      url: `/pages-order/eventOrder/orderDetail?orderNo=${orderNo.value}&from=allOrder&status=${current.goStatus}`,
    })
    await init()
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
    padding-bottom: 200rpx; /* 为底部按钮预留空间 */
  }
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

.h-scrollbar {
  overflow-x: auto;
}
</style>
