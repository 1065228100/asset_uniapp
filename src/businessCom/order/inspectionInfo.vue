<!-- 巡检信息 -->
<template>
  <view
    class="contentCard"
    :style="{
      margin: '32rpx 20rpx',
      padding: '32rpx',
      backgroundColor: '#fff',
      borderRadius: '16rpx',
    }"
    v-if="checkList"
  >
    <view class="title fbc">
      <view class="detail-title">
        巡检信息
        <uv-button
          v-if="orderDetail.settledNeedDesc"
          size="mini"
          :customStyle="{
            borderRadius: '8px',
            marginLeft: '10px',
            border: '1px solid #1989fa',
            color: '#1989fa',
          }"
          :type="orderDetail.settledNeedDesc == '收费' ? 'info' : 'primary'"
          plain
        >
          {{ orderDetail.settledNeedDesc }}
        </uv-button>
      </view>

      <uv-button
        v-if="showPerformanceBtn"
        class="check-btn"
        @click="goPerformancePage"
        :customStyle="{
          width: '180rpx',
          height: '60rpx',
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
        }"
      >
        查看绩效
      </uv-button>
      <uv-button
        class="check-btn"
        v-if="orderDetail.status === 'READY_COMPLETE'"
        @click="openSignDialog"
        :customStyle="{
          width: '180rpx',
          height: '60rpx',
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
        }"
      >
        签到信息{{ orderDetail.signRecordList.filter((v) => v.signType).length }}/{{
          orderDetail.signRecordList.length
        }}
      </uv-button>
    </view>
    <ItemLine label="巡检结果" :isSlot="true">
      <text :style="{ lineHeight: '48rpx' }">
        {{ `巡检${checkList.contentNum}项，不合格${checkList.contentNotQualifiedNum}项` }}；
      </text>
    </ItemLine>
    <ItemLine label="巡检清单" :isSlot="true">
      <text @click="goInspectMenu" class="templateList">查看巡检清单</text>
    </ItemLine>
    <ItemLine label="巡检路数" :isSlot="true" v-if="orderConfigList && orderConfigList.length">
      <view v-for="item in orderConfigList" :key="item.propertiesName">
        {{ item.propertiesName }}实际{{ item.propertiesValue }}路, 巡检{{ item.inputValue }}路；
      </view>
    </ItemLine>
    <ItemLine label="巡检建议" :content="orderDetail.suggestion"></ItemLine>
    <ImageItemLine label="巡检前" :imgs="checkList.beforeFileUrls"></ImageItemLine>
    <ImageItemLine label="巡检后" :imgs="checkList.afterFileUrls"></ImageItemLine>
    <ImageItemLine label="巡检凭证" :imgs="checkList.voucherFileUrls"></ImageItemLine>
    <ItemLine
      v-if="showEquipments"
      label="器材清单"
      :labelPosition="equipmentsList.length ? 'top' : 'left'"
      :isSlot="true"
    >
      <Equipmentstable
        v-if="equipmentsList.length"
        :customerQueryFlag="customerQueryFlag"
        :equipmentsList="equipmentsList"
      ></Equipmentstable>
      <div v-else class="noData" style="color: #ccc">暂无数据</div>
    </ItemLine>
    <ItemLine label="完工时间" :content="orderDetail.finishTime"></ItemLine>
    <view class="line"></view>
    <template v-if="orderDetail.ownerUserName">
      <ItemLine labelWidth="150rpx" label="服务站点" :content="orderDetail.providerName"></ItemLine>
      <PhoneItemLine
        label="站点负责人"
        labelWidth="150rpx"
        :content="orderDetail.ownerUserName"
        :phone="orderDetail.ownerUserTel"
      ></PhoneItemLine>
      <PhoneItemLine
        label="工程师"
        labelWidth="150rpx"
        :content="engineers"
        :phone="engineerPhone"
      ></PhoneItemLine>
    </template>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import Equipmentstable from '@/businessCom/order/equipmentstable.vue'

defineOptions({
  name: 'InspectionInfoCom',
})

interface CheckList {
  contentNum?: number
  contentNotQualifiedNum?: number
  beforeFileUrls?: string[]
  afterFileUrls?: string[]
  voucherFileUrls?: string[]
}

interface Engineer {
  name: string
  phone: string
}

interface Equipment {
  name?: string
  equipmentName?: string
  measureUnit?: string
  unit?: string
  type?: string
}

interface OrderDetail {
  settledNeedDesc?: string
  status: string
  suggestion?: string
  finishTime?: string
  ownerUserName?: string
  providerName?: string
  ownerUserTel?: string
  engineerList?: Engineer[]
  auxiliaryEquipments?: Equipment[]
  equipmentContents?: Equipment[]
  otherSettleEquipments?: Equipment[]
  orderConfigList?: any[]
  signRecordList?: any[]
  orderNo?: string
  moduleConfig?: string[]
}

const props = defineProps<{
  checkList: CheckList
  orderDetail: OrderDetail
  isCustomer?: boolean
  customerQueryFlag?: boolean
}>()

// 响应式数据
const showPerformance = ref(false) // 是否展示绩效信息
const showEquipments = ref(false) // 是否展示库存器材信息

// 计算属性
const engineers = computed(() => {
  const { engineerList } = props.orderDetail
  if (engineerList && engineerList.length) {
    return engineerList.map((v) => v.name).join('、')
  } else {
    return ''
  }
})

const engineerPhone = computed(() => {
  const { engineerList } = props.orderDetail
  return engineerList && engineerList.length ? engineerList[0].phone : '-'
})

// 是否展示查看绩效按钮
const showPerformanceBtn = computed(() => {
  const showStatusList = ['READY_APPROVE', 'FINISH']
  const isShowStatus = showStatusList.includes(props.orderDetail.status)
  return isShowStatus && showPerformance.value
})

// 库存器材+信息化器材+结算器材列表
const equipmentsList = computed(() => {
  const auxiliaryEquipments = props.orderDetail.auxiliaryEquipments || []
  const equipmentContents = props.orderDetail.equipmentContents || []
  const otherSettleEquipments = props.orderDetail.otherSettleEquipments || []

  equipmentContents.forEach((v) => (v.name = v.name || v.equipmentName))
  equipmentContents.forEach((v) => (v.unit = v.measureUnit || v.unit || ''))
  auxiliaryEquipments.forEach((v) => (v.type = '库存'))
  equipmentContents.forEach((v) => (v.type = '信息化'))
  otherSettleEquipments.forEach((v) => (v.type = '结算'))

  return [...auxiliaryEquipments, ...equipmentContents, ...otherSettleEquipments]
})

// 工单完工后的属性配置信息
const orderConfigList = computed(() => {
  return props.orderDetail && props.orderDetail.orderConfigList
})
// 方法
const goInspectMenu = () => {
  console.log('goInspectMenu', props.orderDetail)
  const checkList = props.orderDetail?.checkList || {}
  const deviceGroupList = checkList?.deviceGroupList || []
  uni.navigateTo({
    url: `/pages-sub/inspectionChecklist/index?orderNo=${props.orderDetail.orderNo}`,
    success: (res) => {
      res.eventChannel.emit('orderDetailDeviceGroupList', { deviceGroupList })
    },
  })
}

// 请求是否展示器材和绩效权限
const getConfigmoduleList = async () => {
  const { moduleConfig } = props.orderDetail
  if (moduleConfig) {
    showPerformance.value = moduleConfig.includes('PERFORMANCE') && !props.isCustomer
    showEquipments.value = moduleConfig.includes('EQUIPMENT')
  }
}

// 去绩效查看页面
const goPerformancePage = () => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/performance?orderNo=${props.orderDetail.orderNo}`,
  })
}

// 打开签到信息弹窗
const openSignDialog = () => {
  // 这里可以添加签到信息弹窗的逻辑
  console.log('打开签到信息弹窗')
}

// 生命周期
onMounted(() => {
  getConfigmoduleList()
})
</script>
<style lang="scss" scoped>
.imgList {
  display: flex;
  flex-wrap: wrap;

  image {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 180rpx; // 2.4rem * 75 = 180rpx
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; // 0.1333rem * 75 = 10rpx
    border-radius: 10rpx; // 0.1333rem * 75 = 10rpx
  }
}

.title {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx; // 0.2667rem * 75 = 20rpx
    font-size: 32rpx; // 0.4267rem * 75 = 32rpx
    color: #000000;
    line-height: 60rpx; // 0.8rem * 75 = 60rpx
    display: flex;
    align-items: center;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10rpx; // 0.1333rem * 75 = 10rpx
      background-color: #1770ff; // 使用主题色
      width: 8rpx; // 0.1067rem * 75 = 8rpx
      height: 40rpx; // 0.5333rem * 75 = 40rpx
      border-radius: 2px;
    }
  }

  .check-btn {
    font-size: 24rpx;
  }
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 = 10rpx
}

.line-engineer-tell {
  color: #1770ff; // 使用主题色
}

.templateList {
  color: #1770ff; // 使用主题色
  cursor: pointer;
  line-height: 48rpx; // 0.64rem * 75 = 48rpx
}

// 全局样式类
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
