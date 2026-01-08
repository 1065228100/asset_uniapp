<!-- 巡检信息组件 -->
<template>
  <view class="contentCard" v-if="checkList">
    <view class="fbc">
      <view class="detail-title">
        巡检信息
        <uv-button
          v-if="orderDetail?.settledNeedDesc"
          size="mini"
          :customStyle="{
            borderRadius: '8rpx',
            marginLeft: '20rpx',
          }"
          :type="orderDetail?.settledNeedDesc == '收费' ? 'info' : 'primary'"
          plain
        >
          {{ orderDetail?.settledNeedDesc }}
        </uv-button>
      </view>

      <uv-button
        v-if="showPerformanceBtn"
        class="check-btn"
        @click="goPerformancePage"
        :customStyle="{
          width: '160rpx',
          height: '60rpx',
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
          marginRight: '16rpx',
        }"
      >
        查看绩效
      </uv-button>
      <uv-button
        class="check-btn"
        v-if="orderDetail?.status === 'READY_COMPLETE'"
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
        签到信息{{ signRecordList.filter((v) => v.signType).length }}/{{ signRecordList.length }}
      </uv-button>
    </view>
    <ItemLine label="巡检结果" isSlot>
      <text :style="{ lineHeight: '48rpx' }">
        {{ `巡检${checkList?.contentNum}项，不合格${checkList?.contentNotQualifiedNum}项` }}；
      </text>
    </ItemLine>
    <ItemLine label="巡检清单" isSlot>
      <text @click="goInspectMenu" class="templateList">查看巡检清单</text>
    </ItemLine>
    <ItemLine label="巡检路数" isSlot v-if="orderConfigList && orderConfigList.length">
      <text v-for="(item, index) in orderConfigList" :key="index">
        {{ item.propertiesName }}实际{{ item.propertiesValue }}路, 巡检{{ item.inputValue }}路；
      </text>
    </ItemLine>
    <ItemLine label="巡检建议" :content="orderDetail?.suggestion"></ItemLine>
    <ImageItemLine label="巡检前" :imgs="checkList?.beforeFileUrls"></ImageItemLine>
    <ImageItemLine label="巡检后" :imgs="checkList?.afterFileUrls"></ImageItemLine>
    <ImageItemLine label="巡检凭证" :imgs="checkList?.voucherFileUrls"></ImageItemLine>
    <ItemLine
      v-if="showEquipments"
      label="器材清单"
      :labelPosition="equipmentsList.length ? 'top' : 'left'"
      isSlot
    >
      <Equipmentstable
        :customerQueryFlag="customerQueryFlag"
        :equipmentsList="equipmentsList"
      ></Equipmentstable>
    </ItemLine>
    <ItemLine label="完工时间" :content="orderDetail?.finishTime"></ItemLine>
    <view class="line"></view>
    <view class="ownerUser" v-if="orderDetail?.ownerUserName">
      <ItemLine
        labelWidth="150rpx"
        label="服务站点"
        :content="orderDetail?.providerName"
      ></ItemLine>
      <PhoneItemLine
        label="站点负责人"
        labelWidth="150rpx"
        :content="orderDetail?.ownerUserName"
        :phone="orderDetail?.ownerUserTel"
      ></PhoneItemLine>
      <PhoneItemLine
        label="工程师"
        labelWidth="150rpx"
        :content="engineers"
        :phone="engineerPhone"
      ></PhoneItemLine>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import Equipmentstable from '@/businessCom/order/equipmentstable.vue'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/stores/user'
import { httpGet, httpPost } from '@/utils/http'

// 定义props
interface Props {
  orderDetail?: any
  checkList?: any
  orderConfigList?: any[]
  equipmentsList?: any[]
  customerQueryFlag?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  checkList: () => ({}),
  orderConfigList: () => [],
  equipmentsList: () => [],
  customerQueryFlag: false,
})

// 响应式数据
const showPerformance = ref(false) // 是否展示绩效信息
const showEquipments = ref(false) // 是否展示库存器材信息
// 计算属性
const engineers = computed(() => {
  const engineerList = props.orderDetail?.engineerList
  if (engineerList && engineerList.length) {
    return engineerList.map((v: any) => v.name).join('、')
  } else {
    return ''
  }
})

const engineerPhone = computed(() => {
  const engineerList = props.orderDetail?.engineerList
  return engineerList && engineerList.length ? engineerList[0].phone : '-'
})

// 是否展示查看绩效按钮
const showPerformanceBtn = computed(() => {
  const showStatusList = ['READY_APPROVE', 'FINISH']
  const isShowStatus = showStatusList.includes(props.orderDetail?.status)
  return isShowStatus && showPerformance.value
})

// 签到记录列表
const signRecordList = computed(() => {
  return props.orderDetail?.signRecordList || []
})
// 库存器材+信息化器材+结算器材列表
const equipmentsList = computed(() => {
  const auxiliaryEquipments = props.orderDetail?.auxiliaryEquipments || []
  const equipmentContents = props.orderDetail?.equipmentContents || []
  const otherSettleEquipments = props.orderDetail?.otherSettleEquipments || []

  equipmentContents.forEach((v: any) => (v.name = v.name || v.equipmentName))
  equipmentContents.forEach((v: any) => (v.unit = v.measureUnit || v.unit || ''))
  auxiliaryEquipments.forEach((v: any) => (v.type = '库存'))
  equipmentContents.forEach((v: any) => (v.type = '信息化'))
  otherSettleEquipments.forEach((v: any) => (v.type = '结算'))

  return [...auxiliaryEquipments, ...equipmentContents, ...otherSettleEquipments]
})

// 工单完工后的属性配置信息
const orderConfigList = computed(() => {
  return props.orderDetail?.orderConfigList || []
})
// 方法
// 去巡检清单
const goInspectMenu = () => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/inspectMenu?orderNo=${props.orderDetail?.orderNo}`,
  })
}

// 请求是否展示器材和绩效权限
const getConfigmoduleList = async () => {
  const moduleConfig = props.orderDetail?.moduleConfig || []
  showPerformance.value = moduleConfig.includes('PERFORMANCE') && !props.customerQueryFlag
  showEquipments.value = moduleConfig.includes('EQUIPMENT')
}
// 去绩效查看页面
const goPerformancePage = () => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/performance?orderNo=${props.orderDetail?.orderNo}`,
  })
}

// 打开签到信息弹窗
const openSignDialog = () => {
  // 这里需要实现签到信息弹窗逻辑
  console.log('打开签到信息弹窗')
}

// 生命周期
onMounted(() => {
  getConfigmoduleList()
  console.log('orderDetail', props.orderDetail)
})
</script>
<style lang="scss" scoped>
.contentCard {
  background-color: #fff;
  border-radius: 16rpx; // 0.2133rem * 75 = 16rpx
  margin: 32rpx 20rpx; // marginTop: 0.4267rem * 75 = 32rpx
  padding: 32rpx; // 0.4267rem * 75 = 32rpx
}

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
    background-color: #007aff; // 使用主题色
    width: 8rpx; // 0.1067rem * 75 = 8rpx
    height: 40rpx; // 0.5333rem * 75 = 40rpx
    border-radius: 2px;
  }
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 = 10rpx
}

:deep(.ownerUser) {
  margin-top: 10rpx; // 0.1333rem * 75 = 10rpx
}

:deep(.ownerUser .module-title-line .title) {
  width: 150rpx !important; // 2rem * 75 = 150rpx
}

.line-engineer-tell {
  color: #007aff; // 使用主题色
}

.templateList {
  color: #007aff; // 使用主题色
  line-height: 48rpx; // 0.64rem * 75 = 48rpx
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
