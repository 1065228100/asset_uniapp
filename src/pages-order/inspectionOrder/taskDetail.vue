<!-- 巡检任务详情页面 -->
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
  <view class="detail">
    <view class="detail-page" v-if="!isEmpty(orderDetail.status)">
      <view class="detail-card">
        <TaskDetailTag :orderDetail="orderDetail" />
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgress"
          :data="eventList"
        />
        <!-- 任务信息 -->
        <TaskInfo :orderDetail="orderDetail" :orderNo="orderNo" />
        <!-- 巡检单列表 -->
        <DetailOrderList :orderNo="orderNo" />
        <ProgressDialog
          ref="progressDialogRef"
          title="巡检任务流程"
          :eventList="eventList"
          :orderEvents="orderEvents"
        />
      </view>
    </view>
    <!-- 底部返回按钮 -->
    <BottomBtn label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import TaskDetailTag from '@/pages-order/inspectionOrder/components/taskDetailTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import TaskInfo from '@/pages-order/inspectionOrder/components/taskInfo.vue'
import DetailOrderList from '@/pages-order/inspectionOrder/components/detailOrderList.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 工具函数
const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

// 响应式数据
const orderDetail = ref<any>({})
const eventList = ref<any[]>([])

// 路由参数
const maintainPlanId = ref('')
const orderNo = ref('')

// 组件引用
const progressDialogRef = ref<any>(null)

// 订单事件类型映射
const orderEvents = ref({
  CREATE: { label: '创建任务', key: 'CREATE' },
  EDIT: { label: '编辑任务', key: 'EDIT' },
  PUBLISH: { label: '发布任务', key: 'PUBLISH' },
  FINISH: { label: '完成任务', key: 'FINISH' },
})

// 页面加载
onLoad((params) => {
  maintainPlanId.value = params.maintainPlanId || ''
  orderNo.value = params.orderNo || ''
})

// 页面挂载
onMounted(() => {
  getInspectionTaskDetail()
  getOrderAllEventList()
})
// 获取巡检任务详情
const getInspectionTaskDetail = async () => {
  try {
    uni.showLoading({
      title: '详情获取中...',
    })

    // 先从缓存获取
    const orderDetailStorage = uni.getStorageSync('inspectionOrderTaskDetail')
    if (orderDetailStorage) {
      orderDetail.value = JSON.parse(orderDetailStorage)
    }

    const { data } = await httpGet('/drsp_elf/maintain/plan/detail', {
      maintainPlanId: maintainPlanId.value,
    })

    if (data) {
      orderDetail.value = data
      uni.setStorageSync('inspectionOrderTaskDetail', JSON.stringify(data))
    }

    uni.hideLoading()
  } catch (error) {
    console.error('获取任务详情失败:', error)
    uni.hideLoading()
  }
}

// 获取巡检任务流程列表
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: orderNo.value,
    })

    if (data && data.result) {
      data.result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
      })
      eventList.value = data.result || []
    }
  } catch (error) {
    console.error('获取巡检任务流程失败:', error)
  }
}

// 打开进度弹窗
const openProgress = () => {
  if (progressDialogRef.value) {
    progressDialogRef.value.openDialog()
  }
}

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 初始化数据（提供给子组件调用）
const initData = (data: any) => {
  orderDetail.value = data
}

// 提供给子组件的数据
provide('detail', {
  orderDetail,
  eventList,
  maintainPlanId: computed(() => maintainPlanId.value),
  orderNo: computed(() => orderNo.value),
  getInspectionTaskDetail,
  getOrderAllEventList,
  openProgress,
  goBack,
  initData,
  isEmpty,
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
