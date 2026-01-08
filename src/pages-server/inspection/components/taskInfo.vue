<!-- 巡检任务信息组件 -->
<template>
  <view class="contentCard">
    <DetailCardTitle title="任务信息">
      <!-- <template #default>
        <uv-button
          size="mini"
          v-if="eventList.length"
          :customStyle="{ borderRadius: '16rpx', marginLeft: '20rpx' }"
          type="primary"
          plain
          @click="showProgressDialog"
        >
          查看流程
        </uv-button>
      </template> -->
    </DetailCardTitle>
    <view class="info-content">
      <ItemLine label="任务名称" labelWidth="158rpx" :content="orderDetail.taskName || '-'" />
      <ItemLine label="项目名称" labelWidth="158rpx" :content="orderDetail.maintainName || '-'" />
      <ItemLine label="巡检周期" labelWidth="158rpx" :content="orderDetail.cycle || '-'" />
      <ItemLine
        label="起止日期"
        labelWidth="158rpx"
        :content="`${orderDetail.startTimeDesc} 至 ${orderDetail.endTimeDesc}`"
      />
      <ItemLine label="服务商" labelWidth="158rpx" :content="orderDetail.tenantName" />
      <ItemLine label="服务站点" labelWidth="158rpx" :content="orderDetail.providerName" />
      <PhoneItemLine
        label="站点负责人"
        labelWidth="158rpx"
        :content="orderDetail.ownerUserName"
        :phone="orderDetail.ownerUserTel"
      />
      <ItemLine label="任务进度" labelWidth="158rpx" :isSlot="true">
        <view class="progress fc">
          <view class="progress-container">
            <view :style="{ width: `${getPercentage}%` }" class="progressBox-finish" />
          </view>
          <text class="progress-label">
            {{ orderDetail.finishedNum + orderDetail.terminatedNum }}/{{ orderDetail.orderNum }}
          </text>
        </view>
      </ItemLine>
    </view>
    <view class="line" />
    <view class="tools fc">
      <view class="toolBox">
        <view
          v-for="(item, index) in filteredToolList"
          :key="index"
          class="tools-item"
          @click="goToolPage(item)"
        >
          <image
            class="toolsItemImg"
            :src="`${IMG_BASE_URL}/order/${item.icon}.png`"
            alt=""
            width="56rpx"
            height="56rpx"
          />
          <text class="tools-item-label">{{ item.label }}</text>
        </view>
      </view>
    </view>
    <!-- 流程对话框占位，暂时简化处理 -->
    <view v-if="false">
      <!-- ProgressDialog 组件较复杂，暂时用占位 -->
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'BasicInfoCom',
})

// 定义props
interface Props {
  orderDetail: {
    taskName?: string
    maintainName?: string
    cycle?: string
    startTimeDesc?: string
    endTimeDesc?: string
    tenantName?: string
    providerName?: string
    ownerUserName?: string
    ownerUserTel?: string
    finishedNum: number
    terminatedNum: number
    orderNum: number
    status: string
    issuedFlag?: boolean
    templateId?: string
    orderNo?: string
    reportUrl?: string
  }
  orderNo?: string
}

const props = defineProps<Props>()

// 响应式数据
const eventList = ref<any[]>([])

// 工具列表
const toolList = computed(() => {
  let baseItems = [
    {
      label: '巡检模板',
      showStatus: [1, 2],
      icon: 'inspection_template_icon',
      router: 'taskTemp',
    },
  ]
  if (!props.orderDetail.issuedFlag) {
    baseItems = [
      ...baseItems,
      {
        label: '巡检报告',
        showStatus: [2],
        icon: 'inspection_icon',
        router: 'taskReport',
      },
      {
        label: '器材清单',
        showStatus: [1, 2],
        icon: 'order_flow_icon',
        router: 'equipmentList',
      },
    ]
  }
  return baseItems
})

// 过滤后的工具列表
const filteredToolList = computed(() => {
  return toolList.value.filter((item) => item.showStatus.includes(Number(props.orderDetail.status)))
})

// 计算进度百分数
const getPercentage = computed(() => {
  const { finishedNum, terminatedNum, orderNum } = props.orderDetail
  if (orderNum === 0) return 0
  return ((finishedNum + terminatedNum) / orderNum) * 100
})

// 订单事件
const orderEvents = {
  CREATE: { label: '创建任务', key: 'CREATE' },
  EDIT: { label: '编辑任务', key: 'EDIT' },
  PUBLISH: { label: '发布任务', key: 'PUBLISH' },
  FINISH: { label: '完成任务', key: 'FINISH' },
}

// 获取巡检任务流程列表
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', { orderNo: props.orderNo })
    if (data && data.result) {
      data.result.forEach((item: any) => {
        item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
      })
      eventList.value = data.result || []
    }
  } catch (error) {
    console.error('获取流程列表失败:', error)
  }
}

// 显示流程对话框
const showProgressDialog = () => {
  // 暂时简化处理，可以后续添加弹窗组件
  uni.showToast({
    title: '查看流程功能待完善',
    icon: 'none',
  })
}

// 去工具页面
const goToolPage = (item: any) => {
  if (item.router === 'taskReport') {
    return frontDownload()
  }
  if (item.router === 'taskTemp') {
    return uni.navigateTo({
      url: `/pages-sub/template/index?templateId=${props.orderDetail.templateId}&orderNo=${props.orderDetail.orderNo}&customerQueryFlag=true`,
    })
  }
  if (item.router === 'equipmentList') {
    return uni.navigateTo({
      url: `/pages-sub/equipmentList/index?templateId=${props.orderDetail.templateId}&orderNo=${props.orderDetail.orderNo}&customerQueryFlag=true`,
    })
  }
  // uni.navigateTo({
  //   url: `/pages-server/inspection/${item.router}?templateId=${props.orderDetail.templateId}&orderNo=${props.orderDetail.orderNo}&customerQueryFlag=true`,
  // })
}

// 打开pdf巡检报告
const frontDownload = () => {
  if (!props.orderDetail.reportUrl) {
    uni.showToast({
      title: '该巡检任务暂无巡检报告',
      icon: 'none',
    })
    return
  }

  // UniApp中下载文件
  uni.downloadFile({
    url: props.orderDetail.reportUrl,
    success: (res) => {
      if (res.statusCode === 200) {
        uni.openDocument({
          filePath: res.tempFilePath,
          success: () => {
            console.log('打开文档成功')
          },
        })
      }
    },
    fail: () => {
      uni.showToast({
        title: '下载失败',
        icon: 'none',
      })
    },
  })
}

// 生命周期
onMounted(() => {
  getOrderAllEventList()
})
</script>
<style lang="scss" scoped>
.contentCard {
  border-radius: 16rpx;
  padding: 30rpx;
  margin: 20rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 0, 0, 0.08);
  background: #fff;
}

.info-content {
  padding: 30rpx; // 0.4rem * 75 = 30rpx
  background: #f5f9fc;
  border-radius: 12rpx; // 0.16rem * 75 = 12rpx
  margin-bottom: 24rpx; // 0.32rem * 75 = 24rpx
  padding-top: 20rpx; // 0.2667rem * 75 ≈ 20rpx

  .progress-line {
    align-items: center;
  }
}

.imgList {
  image {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 180rpx; // 2.4rem * 75 = 180rpx
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; // 0.1333rem * 75 ≈ 10rpx
    border-radius: 10rpx; // 0.1333rem * 75 ≈ 10rpx
  }
}

.detail-deviceName {
  padding: 32rpx 0; // 0.4267rem * 75 ≈ 32rpx
  font-size: 28rpx; // 0.3733rem * 75 ≈ 28rpx
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx; // 0.5333rem * 75 ≈ 40rpx
}

.line {
  width: 100%;
  height: 2rpx; // 1px * 2 = 2rpx
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 ≈ 10rpx
}

.line-engineer-tell {
  color: #4080ff; // 主题色
}

.tools {
  padding-top: 20rpx; // 0.2667rem * 75 ≈ 20rpx
  height: 112rpx; // 1.5rem * 75 ≈ 112rpx
  overflow-x: scroll;
  white-space: nowrap;

  .toolBox {
    display: flex;
    justify-content: space-between;
    padding: 0 30rpx;
    flex: 1;
  }

  .tools-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    width: 144rpx; // 1.92rem * 75 = 144rpx

    .toolsItemImg {
      width: 56rpx; // 0.7467rem * 75 ≈ 56rpx
      height: 56rpx; // 0.7467rem * 75 ≈ 56rpx
    }

    .tools-item-label {
      margin-top: 8rpx; // 0.1067rem * 75 ≈ 8rpx
      font-size: 24rpx; // 0.32rem * 75 = 24rpx
      color: #333;
      width: 100%;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.progress {
  line-height: 48rpx; // 0.64rem * 75 = 48rpx

  .progress-container {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #d9e4f7;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progressBox-finish {
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #25db9b;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progress-label {
    letter-spacing: 1rpx; // 0.0133rem * 75 ≈ 1rpx
    padding-left: 12rpx; // 0.16rem * 75 = 12rpx
  }
}

/* 通用flex布局类 */
.fc {
  display: flex;
  align-items: center;
}
</style>
