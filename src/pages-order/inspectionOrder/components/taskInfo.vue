<!-- 任务信息组件 -->
<template>
  <view class="contentCard">
    <DetailCardTitle title="任务信息">
      <!-- 查看流程按钮预留位置 -->
    </DetailCardTitle>
    <view class="info-content">
      <ItemLine label="任务名称" :content="orderDetail?.taskName || '-'" labelWidth="152rpx" />
      <ItemLine label="项目名称" :content="orderDetail?.maintainName || '-'" labelWidth="152rpx" />
      <ItemLine label="合同方" :content="orderDetail?.customerName || '-'" labelWidth="152rpx" />
      <ItemLine
        label="所属客户商"
        :content="orderDetail?.customerTenantName || '-'"
        labelWidth="152rpx"
      />
      <ItemLine label="服务站点" :content="orderDetail?.providerName || '-'" labelWidth="158rpx" />
      <ItemLine label="巡检周期" :content="orderDetail?.cycle || '-'" labelWidth="152rpx" />
      <ItemLine
        label="起止日期"
        :content="`${orderDetail?.startTimeDesc || ''} 至 ${orderDetail?.endTimeDesc || ''}`"
        labelWidth="152rpx"
      />
      <ItemLine
        label="创建日期"
        :content="orderDetail?.createTimeDesc || '-'"
        labelWidth="152rpx"
      />
      <ItemLine class="progress-line" label="任务进度" labelWidth="152rpx" isSlot>
        <view class="progress fc">
          <view class="progress-container">
            <view :style="{ width: `${getPercentage}%` }" class="progressBox-finish" />
          </view>
          <text class="progress-label">
            {{ (orderDetail?.finishedNum || 0) + (orderDetail?.terminatedNum || 0) }}/{{
              orderDetail?.orderNum || 0
            }}
          </text>
        </view>
      </ItemLine>
    </view>
    <view class="line" />
    <view class="tools fc">
      <view
        v-for="(item, index) in filteredToolList"
        :key="index"
        class="tools-item"
        @click="goToolPage(item)"
      >
        <image
          class="tools-item-img"
          :src="`${IMG_BASE_URL}/order/${item.icon}.png`"
          mode="aspectFit"
        />
        <text class="tools-item-label">{{ item.label }}</text>
      </view>
    </view>
    <ProgressDialog ref="progressDialogRef" title="巡检任务流程" :eventList="eventList" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ProgressDialog from '@/businessCom/order/progressDialog.vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
})
// 响应式数据
const eventList = ref([])
const progressDialogRef = ref()

// 工具列表
const toolList = ref([
  {
    label: '巡检模板',
    showStatus: [1, 2],
    icon: 'inspection_template_icon',
    router: 'inspectTaskTemp',
  },
  {
    label: '巡检报告',
    showStatus: [2],
    icon: 'inspection_icon',
    router: 'inspectTaskReport',
  },
  {
    label: '器材清单',
    showStatus: [1, 2],
    icon: 'order_flow_icon',
    router: 'inspectTaskEquipmentList',
  },
])
// 计算属性 - 计算进度百分数
const getPercentage = computed(() => {
  const { finishedNum = 0, terminatedNum = 0, orderNum = 0 } = props.orderDetail || {}
  if (orderNum === 0) return 0
  return ((finishedNum + terminatedNum) / orderNum) * 100
})

// 计算属性 - 过滤工具列表
const filteredToolList = computed(() => {
  return toolList.value.filter((item) => item.showStatus.includes(props.orderDetail?.status))
})

// 方法
// 获取巡检任务流程列表
const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', {
      orderNo: props.orderNo,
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

// 去工具页面
const goToolPage = (item: any) => {
  if (item.router === 'InspectionOrderTaskReport') {
    return frontDownload()
  }
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/${item.router}?templateId=${props.orderDetail?.templateId}&orderNo=${props.orderDetail?.orderNo}`,
  })
}

// 打开pdf巡检报告
const frontDownload = () => {
  if (!props.orderDetail?.reportUrl) {
    uni.showToast({
      title: '该巡检任务暂无巡检报告',
      icon: 'none',
    })
    return
  }
  // 在小程序中打开文档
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
  })
}

// 生命周期
onMounted(() => {
  getOrderAllEventList()
})
</script>
<style lang="scss" scoped>
.contentCard {
  background-color: #fff;
  border-radius: 16rpx;
  margin-top: 32rpx; // 0.4267rem * 75 = 32rpx
  padding: 32rpx; // 0.4267rem * 75 = 32rpx
}

.info-content {
  padding: 30rpx; // 0.4rem * 75 = 30rpx
  background: #f5f9fc;
  border-radius: 12rpx; // 0.16rem * 75 = 12rpx
  margin-top: 30rpx; // 0.4rem * 75 = 30rpx
  margin-bottom: 24rpx; // 0.32rem * 75 = 24rpx
  padding-top: 20rpx; // 0.2667rem * 75 = 20rpx

  .progress-line {
    align-items: center;
  }
}

.imgList {
  image {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 180rpx; // 2.4rem * 75 = 180rpx
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; // 0.1333rem * 75 = 10rpx
    border-radius: 10rpx; // 0.1333rem * 75 = 10rpx
  }
}

.detail-deviceName {
  padding: 32rpx 0; // 0.4267rem * 75 = 32rpx
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx; // 0.5333rem * 75 = 40rpx
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 = 10rpx
}

.line-engineer-tell {
  color: #007aff; // 使用主题色
}

.tools {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding-top: 20rpx; // 0.2667rem * 75 = 20rpx

  .tools-item {
    display: flex;
    align-items: center;
    flex-direction: column;
    text-align: center;
    margin-right: 40rpx;

    .tools-item-img {
      width: 60rpx; // 0.64rem * 75 = 48rpx
      height: 60rpx; // 0.64rem * 75 = 48rpx
    }

    .tools-item-label {
      margin-top: 8rpx; // 0.1067rem * 75 = 8rpx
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
    width: 260rpx; // 3.4667rem * 75 = 260rpx
    height: 16rpx; // 0.2133rem * 75 = 16rpx
    background: #d9e4f7;
    border-radius: 16rpx; // 0.2133rem * 75 = 16rpx
  }

  .progressBox-finish {
    height: 16rpx; // 0.2133rem * 75 = 16rpx
    background: #25db9b;
    border-radius: 16rpx; // 0.2133rem * 75 = 16rpx
  }

  .progress-label {
    letter-spacing: 2rpx; // 0.0267rem * 75 = 2rpx
    padding-left: 10rpx; // 0.1333rem * 75 = 10rpx
  }
}

// 通用样式类
.fc {
  display: flex;
  align-items: center;
}
</style>
