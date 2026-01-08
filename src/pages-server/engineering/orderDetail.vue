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
          @openProgress="$refs.progressDialogRef.openDialog()"
          :data="eventList"
          :orderEvents="orderEvents"
        />
        <OrderInfo ref="orderInfo" :orderDetail="orderDetail" :orderNo="orderNo"></OrderInfo>
        <!-- 选择工程师 -->
        <!-- <SelectEngineer
          v-if="showSelectEngineer && from == 'allOrder'"
          :orderDetail="orderDetail"
          :orgTree="orgTree"
          @change="engineerListChange"
          @setInfo="setChangeProvderInfo"
        ></SelectEngineer> -->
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
        <text>详情获取中...</text>
      </view>
    </view>

    <BottomBtn label="返回" @click="goBack" />
    <ProgressDialog
      ref="progressDialogRef"
      title="工程单工单流程"
      :eventList="eventList"
      :orderEvents="orderEvents"
    ></ProgressDialog>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus } from '@/utils/enums'
import { timeFormat } from '@/utils/index'
import OrderNoTag from '@/businessCom/order/engineering/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import OrderInfo from '@/pages-server/engineering/components/OrderInfo.vue'
import FinishInfo from '@/pages-server/engineering/components/FinishInfo.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'

defineOptions({
  name: 'detail',
})

// 响应式数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])
const orgTree = ref<any[]>([])
const orderEvents = ref({
  REGISTER: { label: '登记', key: 'REGISTER' },
})

// 路由参数
const orderNo = ref('')

// 进度弹窗引用
const progressDialogRef = ref<any>(null)

// 计算属性

// 提供给子组件的数据
provide('detail', {
  orderDetail,
  eventList,
  orderNo: computed(() => orderNo.value),
})

// 页面加载
onLoad((params) => {
  orderNo.value = params.orderNo || ''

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
      data.visitTimeDesc = data.visitTime ? timeFormat(data.visitTime, 'YYYY-MM-DD HH:mm') : ''
      data.finishTimeDesc = data.finishTime ? timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm') : ''

      // 确保finishInfo存在
      if (!data.finishInfo) {
        data.finishInfo = {}
      }
      data.finishInfo.afterFileUrls = data.finishInfo.afterFileUrls || []
      data.finishInfo.beforeFileUrls = data.finishInfo.beforeFileUrls || []
      data.finishInfo.voucherFileUrls = data.finishInfo.voucherFileUrls || []

      orderDetail.value = data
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

// 返回
const goBack = () => {
  uni.navigateBack()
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
