<route lang="json5">
{
  style: {
    navigationBarTitleText: '工程详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>
<template>
  <view class="detail">
    <view class="detail-page" v-if="!isEmpty(orderDetail.status)">
      <view class="detail-card">
        <OrderTag :orderDetail="orderDetail"></OrderTag>
        <WorkOrderProgress
          title="工程进度"
          :orderDetail="orderDetail"
          @openProgress="openProgress"
          :data="eventList"
        />
        <!-- 工程信息 -->
        <ProjectInfo :orderDetail="orderDetail" :orderNo="orderNo"></ProjectInfo>
        <!-- 巡检单列表 -->
        <DetailOrderList
          ref="detailOrderList"
          :orderDetail="orderDetail"
          :orderNo="orderNo"
        ></DetailOrderList>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc" v-if="isFinish">
      <uv-button
        type="primary"
        round
        color="#4080ff"
        @click="onClickPreview"
        :customStyle="{ borderRadius: '50rpx', width: `calc(100% - 60rpx)` }"
      >
        预览
      </uv-button>
    </view>
    <view class="bottomBtn fcc" v-else>
      <uv-button type="default" round @click="navigateBack" :customStyle="{ width: '300rpx' }">
        返回
      </uv-button>
    </view>

    <ProgressDialog
      ref="progressDialog"
      title="巡检任务流程"
      :eventList="eventList"
      :orderEvents="orderEvents"
    />
  </view>
</template>
<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import OrderTag from '@/pages-server/engineering/components/OrderTag.vue'
import ProjectInfo from '@/pages-server/engineering/components/ProjectInfo.vue'
import DetailOrderList from '@/pages-server/engineering/components/DetailOrderList.vue'
import { isEmpty } from '@/utils/validate'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'

// 定义组件名称
defineOptions({
  name: 'EngineerDetail',
})

// 响应式数据
const orderDetail = ref<any>({}) // 工单详情
const eventList = ref<any[]>([]) // 跟踪流程列表
const pageLoad = ref(false)
const detailOrderList = ref<any>(null)
const progressDialog = ref<any>(null)

// 路由参数
const orderNo = ref('')
const maintainPlanId = ref('')

// 工单事件配置
const orderEvents = ref({
  CREATE: { label: '创建工程', key: 'CREATE' },
  EDIT: { label: '编辑工程', key: 'EDIT' },
  PUBLISH: { label: '发布工程', key: 'PUBLISH' },
  REVISE: { label: '工程修订', key: 'REVISE' },
  FINISH: { label: '完成工程', key: 'FINISH' },
})

// 计算属性
const isShowCommentbtn = computed(() => {
  return ['READY_COMMENT'].includes(orderDetail.value.customerOrderStatus)
})

const isReadyAcceptance = computed(() => {
  return ['READY_ACCEPTANCE'].includes(orderDetail.value.status)
})

const isFinish = computed(() => {
  return ['FINISH'].includes(orderDetail.value.status)
})

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  maintainPlanId.value = options?.maintainPlanId || ''
})

// 页面挂载
onMounted(() => {
  getProjectDetail()
  getOrderAllEventList()
})
// 评价页面跳转
// const goEvaluate = () => {
//   uni.navigateTo({
//     url: `/pages-order/evaluate/index?orderNo=${orderNo.value}&from=engineeringServices&type=engineeringServices`,
//   })
// }

// 点击预览
const onClickPreview = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderDetail.value.orderNo}&customerQueryFlag=true`,
  })
}

// 点击分享
// const onClickShare = () => {
//   uni.navigateTo({
//     url: `/pages-order/share/orderShare?qrcode=${orderDetail.value.shareLink}`,
//   })
// }

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}

// 获取巡检任务流程列表
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', { orderNo: orderNo.value })
    data.result.forEach((item: any) => {
      item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
    })
    eventList.value = data.result || []
  } catch (error) {
    console.error('获取流程列表失败', error)
  }
}

// 打开进度弹窗
const openProgress = () => {
  if (progressDialog.value) {
    progressDialog.value.openDialog()
  }
}

// 获取订单详情
const getProjectDetail = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })
    const orderDetailStorage = uni.getStorageSync('engineerDetail')
    if (orderDetailStorage) {
      orderDetail.value = JSON.parse(orderDetailStorage)
    }
    const { data } = await httpGet('/drsp_elf/engineering/project/detail', {
      orderNo: orderNo.value,
    })
    data.startTimeDesc = timeFormat(data.startTime, 'YYYY-MM-DD')
    data.endTimeDesc = timeFormat(data.endTime, 'YYYY-MM-DD')
    uni.setStorageSync('engineerDetail', JSON.stringify(data))
    orderDetail.value = data
    uni.hideLoading()
    if (detailOrderList.value && detailOrderList.value.initData) {
      detailOrderList.value.initData()
    }
  } catch (error) {
    console.error('获取详情失败', error)
    uni.hideLoading()
  }
}

// 初始化数据
const initData = (data: any) => {
  orderDetail.value = data
}
</script>
<style lang="scss" scoped>
.detail-card {
  padding-bottom: 200rpx;
}
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #00a8ff 0, #007bff 340rpx, #f7f7f7 494rpx);

  .detail-page {
    overflow-y: auto;
    flex: 1;
    padding: 32rpx 0 40rpx;
  }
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
    color: #1770ff;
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

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120rpx;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  padding: 20rpx;
  box-sizing: border-box;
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
</style>
