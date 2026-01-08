<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检任务详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>
<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page" v-if="!isEmpty(orderDetail.status)">
      <view class="detail-card">
        <TaskDetailTag :orderDetail="orderDetail"></TaskDetailTag>
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgress"
          :data="eventList"
        />
        <!-- 任务信息 -->
        <TaskInfo :orderDetail="orderDetail" :orderNo="orderNo"></TaskInfo>
        <!-- 巡检单列表 -->
        <DetailOrderList :customerQueryFlag="true" :orderNo="orderNo"></DetailOrderList>
        <ProgressDialog
          ref="progressDialog"
          title="巡检任务流程"
          :eventList="eventList"
          :orderEvents="orderEvents"
        />
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc">
      <uv-button type="default" round @click="navigateBack" :customStyle="{ width: '300rpx' }">
        返回
      </uv-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted, provide } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import TaskDetailTag from '@/businessCom/order/inspection/taskDetailTag.vue'
import TaskInfo from '@/pages-server/inspection/components/taskInfo.vue'
import DetailOrderList from '@/businessCom/order/inspection/detailOrderList.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import { isEmpty } from '@/utils/validate'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'

// 定义组件名称
defineOptions({
  name: 'InspectionTaskDetail',
})

// 响应式数据
const orderDetail = ref<any>({}) // 工单详情
const eventList = ref<any[]>([]) // 跟踪流程列表
const pageLoad = ref(false)
const progressDialog = ref<any>(null)

// 路由参数
const orderNo = ref('')
const maintainPlanId = ref('')

// 工单事件配置
const orderEvents = ref({
  CREATE: { label: '创建任务', key: 'CREATE' },
  EDIT: { label: '编辑任务', key: 'EDIT' },
  PUBLISH: { label: '发布任务', key: 'PUBLISH' },
  FINISH: { label: '完成任务', key: 'FINISH' },
})

// 初始化数据
const initData = (data: any) => {
  orderDetail.value = data
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}

// 打开进度弹窗
const openProgress = () => {
  if (progressDialog.value) {
    progressDialog.value.openDialog()
  }
}

// 获取订单详情
const getInspectionTaskDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({ title: '详情获取中...' })
    const orderDetailStorage = uni.getStorageSync('inspectionOrderTaskDetail')
    if (orderDetailStorage) {
      orderDetail.value = JSON.parse(orderDetailStorage)
    }
    const { data } = await httpGet('/drsp_elf/maintain/plan/detail', {
      maintainPlanId: maintainPlanId.value,
      customerQueryFlag: true,
    })
    orderDetail.value = data
    uni.setStorageSync('inspectionOrderTaskDetail', JSON.stringify(data))
    uni.hideLoading()
  } catch (error) {
    console.error('获取详情失败', error)
    uni.hideLoading()
  } finally {
    pageLoad.value = true
  }
}

// 提供给子组件的数据
provide('detail', {
  orderDetail,
  orderNo,
  maintainPlanId,
  initData,
})

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  maintainPlanId.value = options?.maintainPlanId || ''
})

// 页面挂载
onMounted(() => {
  getInspectionTaskDetail()
  getOrderAllEventList()
})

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
