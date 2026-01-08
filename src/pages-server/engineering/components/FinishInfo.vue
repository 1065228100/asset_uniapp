<!-- 维修信息 -->
<template>
  <view class="contentCard" v-if="finishInfo">
    <view class="fbc">
      <view class="detail-title">完工信息</view>
    </view>
    <ItemLine label="工程阶段" :content="orderDetail.stageName"></ItemLine>
    <ItemLine label="阶段事项" :content="orderDetail.taskTypeName"></ItemLine>
    <ItemLine label="处理说明" :content="orderDetail.finishDescription"></ItemLine>
    <ImageItemLine label="完工前" :imgs="finishInfo.beforeFileUrls"></ImageItemLine>
    <ImageItemLine label="完工后" :imgs="finishInfo.afterFileUrls"></ImageItemLine>
    <ImageItemLine label="凭证" :imgs="finishInfo.voucherFileUrls"></ImageItemLine>
    <!-- <ItemLine
      label="器材清单"
      :labelPosition="equipmentsList.length ? 'top' : 'left'"
      :isSlot="true"
    >
      <Equipmentstable :equipmentsList="equipmentsList"></Equipmentstable>
    </ItemLine> -->
    <ItemLine label="完工时间" :content="orderDetail.finishTimeDesc"></ItemLine>
    <view class="line"></view>
    <template v-if="orderDetail.ownerUserName">
      <ItemLine label="服务商" labelWidth="150rpx" :content="orderDetail.providerName"></ItemLine>
      <PhoneItemLine
        label="负责人"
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
import { httpGet } from '@/utils/http'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import Equipmentstable from '@/businessCom/order/equipmentstable.vue'

defineOptions({
  name: 'FinishInfoCom',
})

interface FinishInfo {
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
  stageName?: string
  taskTypeName?: string
  finishDescription?: string
  finishTimeDesc?: string
  ownerUserName?: string
  providerName?: string
  ownerUserTel?: string
  engineerList?: Engineer[]
  auxiliaryEquipments?: Equipment[]
  equipmentContents?: Equipment[]
  otherSettleEquipments?: Equipment[]
  providerId?: string
  orderNo?: string
}

const props = defineProps<{
  finishInfo: FinishInfo
  orderDetail: OrderDetail
}>()

// 响应式数据
const showPerformance = ref(false) // 是否展示绩效信息
const showEquipments = ref(false) // 是否展示库存器材信息

// 计算属性
const engineers = computed(() => {
  const { engineerList } = props.orderDetail
  const _bool = engineerList && engineerList.length
  return _bool ? engineerList.map((v) => v.name).join('、') : ''
})

const engineerPhone = computed(() => {
  const { engineerList } = props.orderDetail
  return engineerList && engineerList.length ? engineerList[0].phone : '-'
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

// 去巡检清单
const goInspectMenu = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  const orderNo = options.orderNo || props.orderDetail.orderNo || ''
  uni.navigateTo({
    url: `/pages-server/engineering/inspectMenu?orderNo=${orderNo}`,
  })
}

// 请求是否展示器材和绩效权限
const getConfigmoduleList = async () => {
  try {
    const { providerId } = props.orderDetail
    if (!providerId) return

    const { data } = await httpGet('/drsp_elf/provider/config/module/list', { providerId })
    showPerformance.value = data.result.includes('PERFORMANCE')
    showEquipments.value = data.result.includes('EQUIPMENT')
  } catch (error) {
    console.error('获取配置模块列表失败:', error)
  }
}

// 生命周期
onMounted(() => {
  getConfigmoduleList()
})
</script>
<style lang="scss" scoped>
.contentCard {
  margin-top: 32rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;
  margin-left: 24rpx;
  margin-right: 24rpx;
}

.imgList {
  display: flex;
  flex-wrap: wrap;

  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    margin: 0 10rpx 10rpx 0;
    border-radius: 10rpx;
  }
}

.detail-title {
  font-family: PingFangSC-Bold;
  position: relative;
  padding-left: 20rpx;
  font-size: 32rpx;
  color: #000000;
  line-height: 60rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10rpx;
    background-color: #1770ff;
    width: 8rpx;
    height: 40rpx;
    border-radius: 2px;
  }
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
}

.line-engineer-tell {
  color: #1770ff;
}

.templateList {
  color: #1770ff;
  cursor: pointer;
  line-height: 48rpx;
}
</style>
