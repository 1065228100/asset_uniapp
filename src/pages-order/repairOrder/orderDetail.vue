<!-- 维修工单详情页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '维修工单详情',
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
        <!-- 报修信息 -->
        <BasicInfoCom ref="basicInfoComRef" :orderDetail="orderDetail" :orderNo="orderNo" />
        <!-- 选择工程师 -->
        <SelectEngineer
          ref="selectEngineerRef"
          v-if="showSelectEngineer && isHomeAllOrderWithPermission"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
          @carChange="carListChange"
          @tabChange="onTabChange"
        ></SelectEngineer>
        <!-- 维修信息 -->
        <FinishInfoCom
          v-if="
            !['READY_REPLY', 'READY_DISPATCH', 'BACK', 'READY_CONFIRM'].includes(orderDetail.status)
          "
          :finishInfo="orderDetail.finishInfo"
          :orderDetail="orderDetail"
        />
        <!-- 验收信息 -->
        <CommentCom v-if="comment" :comment="comment" :orderDetail="orderDetail" />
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
      ref="detailBtnRef"
      v-if="isHomeAllOrderWithPermission"
      :orderDetail="orderDetail"
      :type="1"
      :orgTree="orgTree"
      @success="replaceList"
      @assistReach="init"
    />
    <view
      v-if="['READY_ACCEPTANCE'].includes(status) && isHomeAllOrderWithPermission"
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
    <!--    这个是参与工单和全部工单进入的详情页面  -->
    <BottomBtn
      :isShowBack="true"
      label="工单预览"
      v-if="['FINISH'].includes(status)"
      @click="onClickPreview"
    ></BottomBtn>

    <BottomBtn
      :isShowBack="true"
      label="修订"
      v-if="['READY_REVISE'].includes(status)"
      @click="onClickRevise"
    />

    <ProgressDialog ref="progressDialogRef" title="维修单工单流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, provide, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus, OrderOperates } from '@/utils/enums'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import OrderNoTag from '@/pages-order/repairOrder/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import BasicInfoCom from '@/pages-order/repairOrder/components/basicInfoCom.vue'
import SelectEngineer from '@/pages-order/repairOrder/components/selectEngineer.vue'
import FinishInfoCom from '@/pages-order/repairOrder/components/finishInfoCom.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import DetailBtn from '@/pages-order/repairOrder/components/detailBtn.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const engineerUserList = ref<any[]>([])
const ownerUserNo = ref('')
const selectedCars = ref<any[]>([])
const activeTab = ref(0) // 当前激活的tab，0=选择工程师，1=选择车辆

// 路由参数
const extStatus = ref('')
const orderNo = ref('')
const status = ref('')
const from = ref('')

// 组件引用
const progressDialogRef = ref<any>(null)
const basicInfoComRef = ref<any>(null)
const selectEngineerRef = ref<any>(null)
const detailBtnRef = ref<any>(null)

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

// 扩展的校验逻辑：检查是否满足 home-allOrder 的所有条件
const isHomeAllOrderWithPermission = computed(() => {
  console.log('from.value', from.value)
  // 直接展示
  if (from.value === 'home-allOrder') {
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
    const currentUserId = userStore.userInfo?.userId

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
    await getRepairDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 获取维修工单详情
const getRepairDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    // 如果有缓存数据，先显示
    const cachedData = uni.getStorageSync('orderDetail')
    if (cachedData) {
      try {
        const parsedData = typeof cachedData === 'string' ? JSON.parse(cachedData) : cachedData
        handleData(parsedData)
      } catch (e) {
        console.error('解析缓存数据失败', e)
      }
    }

    const { data } = await httpGet('/drsp_elf/repair/order/detail', {
      orderNo: orderNo.value,
    })

    if (data) {
      handleData(data)
      await queryOrgTree()

      // 调用子组件方法
      if (basicInfoComRef.value && basicInfoComRef.value.getOrderAllEventList) {
        basicInfoComRef.value.getOrderAllEventList()
      }
    }
  } catch (error) {
    console.error('获取工单详情失败', error)
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 处理数据
const handleData = (data: any) => {
  data.finishTime = data.finishTime ? timeFormatStr(data.finishTime) : ''
  data.visitTime = data.visitTime ? timeFormatStr(data.visitTime) : ''
  data.createTime = data.createTime ? timeFormatStr(data.createTime) : ''
  data.faultImgList = data.faultImgList || []
  orderDetail.value = data

  // 如果status、extStatus没有值，则使用返回数据中的值进行赋值
  if (!status.value && data.status) {
    status.value = data.status
  }
  if (!extStatus.value && data.extStatus) {
    extStatus.value = data.extStatus
  }

  // 若工单处在待完工时，且用户已经协同签到，则隐藏签到按钮
  if (data.status === 'READY_COMPLETE' && data.signFlag) {
    if (detailBtnRef.value && detailBtnRef.value.OrderStatus) {
      detailBtnRef.value.OrderStatus['READY_COMPLETE'].handles = [
        OrderOperates.reappoint,
        OrderOperates.suspend,
        OrderOperates.backOrder,
        OrderOperates.assist,
      ]
    }
  }

  uni.setStorageSync('orderDetail', JSON.stringify(data))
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
      if (showSelectEngineer.value && isHomeAllOrderWithPermission.value) {
        // 调用子组件方法
        nextTick(() => {
          if (selectEngineerRef.value && selectEngineerRef.value.getEngineerrecommend) {
            selectEngineerRef.value.getEngineerrecommend()
          }
        })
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
  orderDetail.value.providerId = data.id
  orderDetail.value.ownerUserName = data.adminName
  orderDetail.value.ownerUserTel = data.adminContactTel
}

// 工程师选择变化
const engineerListChange = (e: any) => {
  engineerUserList.value = e.engineerUserList
  ownerUserNo.value = e.ownerUserNo
}

// 车辆选择变化
const carListChange = (e: any) => {
  selectedCars.value = e.selectedCars || []
}

// Tab切换
const onTabChange = (index: number) => {
  activeTab.value = index
}

// 点击修订
const onClickRevise = () => {
  uni.navigateTo({
    url: `/pages-order/repairOrder/complete?orderNo=${orderNo.value}&status=READY_REVISE&extStatus=true`,
  })
}

// 点击修改
const onClickModify = () => {
  uni.navigateTo({
    url: `/pages-order/repairOrder/complete?orderNo=${orderDetail.value.orderNo}&status=READY_COMPLETE&isModify=1`,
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

// 替换列表（操作完成后的跳转逻辑）
const replaceList = async () => {
  //【待回复】【待派单】【已退单】【待审核】【待协助】【待完工】菜单，工单详情，操作完成后，都返回到首页
  //【抢单】【待接单】【待到达】【挂起中】返回详情
  const list = [
    { status: 'READY_REPLY', back: true, goStatus: '' },
    { status: 'READY_DISPATCH', back: true, goStatus: '' },
    { status: 'BACK', back: true, goStatus: '' },
    { status: 'ASSIST', back: true, goStatus: '' },
    { status: 'SNATCH', back: false, goStatus: 'READY_TO_GO' }, //抢单
    { status: 'READY_ACCEPT', back: false, goStatus: 'READY_REACH' }, //待接单
    { status: 'READY_REACH', back: false, goStatus: 'READY_COMPLETE' }, //待到达
    { status: 'READY_TO_GO', back: false, goStatus: 'READY_REACH' }, // 待出发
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
  orderDetail,
  eventList,
  orgTree,
  engineerUserList,
  ownerUserNo,
  selectedCars,
  activeTab: computed(() => activeTab.value),
  extStatus: computed(() => extStatus.value),
  orderNo: computed(() => orderNo.value),
  status: computed(() => status.value),
  from: computed(() => from.value),
  showSelectEngineer,
  comment,
  isHomeAllOrderWithPermission,
  timeFormat: timeFormatStr,
  keyToLabel,
  OrderPriorityLevelList,
  OrderPriorityLevelMap,
  getOrderAllEventList: () => {
    if (orderDetail.value.status === 'READY_COMPLETE') {
      getRepairDetail()
    }
  },
  init,
  getRepairDetail,
  queryOrgTree,
  setChangeProvderInfo,
  engineerListChange,
  onClickRevise,
  onClickModify,
  onClickPreview,
  onClickShare,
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
  box-shadow: 0 -4rpx 8rpx 0 rgba(0, 0, 0, 0.09);
  padding: 0 32rpx;
  .btn-item {
    flex: 1;
    margin-right: 20rpx;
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
