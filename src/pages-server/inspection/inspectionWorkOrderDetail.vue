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
      <!-- <view class="detail-bg"> </view> -->
      <view class="detail-card" v-if="orderDetail.status">
        <OrderNoTag :orderDetail="orderDetail"></OrderNoTag>
        <WorkOrderProgress
          :orderDetail="orderDetail"
          @openProgress="openProgress"
          :data="eventList"
        />
        <!-- :orderEvents="orderEvents" -->
        <!-- 工单信息 -->
        <OrderInfo :orderDetail="orderDetail" :orderNo="orderNo"></OrderInfo>
        <!-- 巡检信息 -->
        <InspectionInfo
          :customerQueryFlag="true"
          :isCustomer="true"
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
    <!-- 工程师选择卡片 -->
    <view class="selectEngineerCard fc" v-if="engineerUserList.length">
      <view class="title">已选{{ engineerUserList.length }}人：</view>
      <view class="selectEngineer h-scrollbar fc">
        <view class="selectEngineer-item" v-for="(item, index) in engineerUserList" :key="index">
          <image
            class="selectEngineer-avatar"
            :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
            width="100rpx"
            height="100rpx"
          />
          <view class="selectEngineer-name fcc">
            <text class="engineer-name-span" v-if="item.userNo === ownerUserNo">
              <text class="owner-icon-wrapper">
                <text class="owner-icon">责</text>
              </text>
            </text>
            <text>{{ item.name }}</text>
          </view>
        </view>
      </view>
    </view>
    <!-- 底部按钮 -->
    <view class="bottomBtn fcc" v-if="isShowCommentbtn">
      <!-- <uv-button
        type="default"
        round
        @click="navigateBack"
        :customStyle="{ width: '300rpx', marginRight: '20rpx' }"
      >
        返回
      </uv-button> -->
      <uv-button
        type="primary"
        round
        color="#4080ff"
        @click="goEvaluate"
        :customStyle="{ borderRadius: '50rpx', width: `calc(100% - 60rpx)` }"
      >
        验收
      </uv-button>
    </view>
    <view class="bottomBtn fcc" v-else-if="['FINISH'].includes(orderDetail.customerOrderStatus)">
      <uv-button
        type="primary"
        round
        color="#4080ff"
        @click="onPreview"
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
    <ProgressDialog ref="progressDialog" title="巡检单工单流程" :eventList="eventList" />
    <SignInfoDialog
      ref="signInfoDialog"
      title="签到信息"
      :eventList="orderDetail.signRecordList || []"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OrderNoTag from '@/pages-server/inspection/components/orderNoTag.vue'
import WorkOrderProgress from '@/businessCom/order/WorkOrderProgress.vue'
import OrderInfo from '@/pages-server/inspection/components/orderInfo.vue'
import InspectionInfo from '@/businessCom/order/inspectionInfo.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'
import { isEmpty } from '@/utils/validate'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'InspectionWorkOrderDetail',
})

// 响应式数据
const orderDetail = ref<any>({}) // 工单详情
const eventList = ref<any[]>([]) // 跟踪流程列表
const pageLoad = ref(false)
const engineerUserList = ref<any[]>([]) // 选择的工程师列表
const ownerUserNo = ref('') // 负责人
const progressDialog = ref<any>(null)
const signInfoDialog = ref<any>(null)

// 路由参数
const orderNo = ref('')
const status = ref('')
const from = ref('')

// 工单事件配置
// const orderEvents = ref({
//   CREATE: { label: '创建工单', key: 'CREATE' },
//   DISPATCH: { label: '派单', key: 'DISPATCH' },
//   ACCEPT: { label: '接单', key: 'ACCEPT' },
//   REACH: { label: '到达', key: 'REACH' },
//   COMPLETE: { label: '完工', key: 'COMPLETE' },
//   COMMENT: { label: '验收', key: 'COMMENT' },
//   FINISH: { label: '完成', key: 'FINISH' },
// })
// 计算属性
const isShowCommentbtn = computed(() => {
  return ['READY_COMMENT'].includes(orderDetail.value.customerOrderStatus)
})

const comment = computed(() => {
  const isShow = !!orderDetail.value.commentFlag
  const statusShow = ['FINISH'].includes(orderDetail.value.customerOrderStatus)
  return isShow && statusShow && orderDetail.value.commentInfo
})

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  status.value = options?.status || ''
  from.value = options?.from || ''
})
// 页面挂载
onMounted(() => {
  init()
})

// 初始化
const init = async () => {
  try {
    await getOrderAllEventList()
    await getInspectionOrderDetail()
    pageLoad.value = true
  } catch (error) {
    console.error('初始化失败', error)
    pageLoad.value = true
  }
}

// 工单预览
const onPreview = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderDetail.value.orderNo}&customerQueryFlag=true`,
  })
}

// 跳转评价
const goEvaluate = () => {
  uni.navigateTo({
    url: `/pages-server/evaluate?orderNo=${orderNo.value}&from=InspectionOrderEvaluate&type=inspection`,
  })
}
// 查看签到信息
const openSignDialog = () => {
  if (signInfoDialog.value) {
    signInfoDialog.value.openDialog()
  }
}

// 获取工单流程事件列表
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
// 获取巡检工单详情
const getInspectionOrderDetail = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })
    const { data } = await httpGet('/drsp_elf/inspect/order/child/detail', {
      orderNo: orderNo.value,
    })

    // 格式化时间
    data.finishTime = data.finishTime ? timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm') : ''
    data.visitTime = data.visitTime ? timeFormat(data.visitTime, 'YYYY-MM-DD HH:mm') : ''
    data.createTime = data.createTime ? timeFormat(data.createTime, 'YYYY-MM-DD HH:mm') : ''

    // 初始化文件URL数组
    if (data.checkList) {
      data.checkList.afterFileUrls = data.checkList.afterFileUrls || []
      data.checkList.beforeFileUrls = data.checkList.beforeFileUrls || []
      data.checkList.voucherFileUrls = data.checkList.voucherFileUrls || []
    }

    orderDetail.value = data
    uni.hideLoading()
  } catch (error) {
    console.error('获取工单详情失败', error)
    uni.hideLoading()
  }
}
// 打开进度弹窗
const openProgress = () => {
  if (progressDialog.value) {
    progressDialog.value.openDialog()
  }
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}

// 工程师选择
const engineerListChange = (e: any) => {
  engineerUserList.value = e.engineerUserList
  ownerUserNo.value = e.ownerUserNo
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

  .detail-card {
    padding-bottom: 200rpx;
  }
}

.loading-container {
  width: 100%;
  height: 200rpx;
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

// 通用样式类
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
