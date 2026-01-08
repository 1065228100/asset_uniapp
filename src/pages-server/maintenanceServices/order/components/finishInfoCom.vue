<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    v-if="finishInfo"
  >
    <view class="title fbc">
      <view class="detail-title">
        维修信息
        <uv-button
          size="mini"
          v-if="orderDetail.settledNeedDesc"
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
    </view>
    <ItemLine label="设备类型" :content="orderDetail.originalDeviceTypeName" />
    <ItemLine label="故障类型" :content="orderDetail.faultType" />
    <ItemLine label="故障处理" :content="orderDetail.handleDescription" />
    <ImageItemLine label="修前图片" :imgs="repairBeforeImgs"></ImageItemLine>
    <ImageItemLine label="修后图片" :imgs="repairAfterImgs"></ImageItemLine>
    <ImageItemLine label="凭证" :imgs="voucherImgs"></ImageItemLine>
    <ItemLine
      label="器材清单"
      :labelPosition="equipmentsList.length ? 'top' : 'left'"
      :isSlot="true"
      class="equipments-list"
    >
      <Equipmentstable
        :customerQueryFlag="customerQueryFlag"
        :equipmentsList="equipmentsList"
        :isShowSync="false"
      />
    </ItemLine>
    <ItemLine label="完工时间" :content="orderDetail.finishTime"></ItemLine>
    <view class="line"></view>

    <ItemLine label="服务商" :content="orderDetail.tenantName" />
    <ItemLine label="服务站点" :content="orderDetail.providerName" />
    <ItemLine label="工程师" :isSlot="true">
      <view class="cont">
        <text v-if="engineers">{{ engineers }}</text>
        <text v-else>-</text>
      </view>
    </ItemLine>
    <template v-if="orderDetail.ownerName">
      <PhoneItemLine
        label="站点负责人"
        labelWidth="150rpx"
        :content="orderDetail.ownerName"
        :phone="orderDetail.ownerTel"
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
  name: 'FinishInfoCom',
})

interface FinishInfo {
  repairBeforeImg?: Array<{ url: string }>
  repairAfterImg?: Array<{ url: string }>
  voucherImg?: Array<{ url: string }>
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
  cooperateDataFlag?: boolean
  settled?: boolean
}

interface OrderDetail {
  settledNeedDesc?: string
  originalDeviceTypeName?: string
  faultType?: string
  handleDescription?: string
  finishTime?: string
  tenantName?: string
  providerName?: string
  ownerName?: string
  ownerTel?: string
  engineerList?: Engineer[]
  auxiliaryEquipments?: Equipment[]
  equipmentContents?: Equipment[]
  otherSettleEquipments?: Equipment[]
}

const props = defineProps<{
  finishInfo: FinishInfo
  orderDetail: OrderDetail
  customerQueryFlag?: boolean
}>()

// 计算属性 - 图片数组转换
const repairBeforeImgs = computed(() => {
  return props.finishInfo?.repairBeforeImg?.map((item) => item.url) || []
})

const repairAfterImgs = computed(() => {
  return props.finishInfo?.repairAfterImg?.map((item) => item.url) || []
})

const voucherImgs = computed(() => {
  return props.finishInfo?.voucherImg?.map((item) => item.url) || []
})

// 计算属性 - 工程师信息
const engineers = computed(() => {
  const { engineerList } = props.orderDetail
  const _bool = engineerList && engineerList.length
  return _bool ? engineerList.map((v) => v.name).join('、') : ''
})

// 计算属性 - 库存器材（需要结算）+信息化器材（需要结算）+结算器材列表
const equipmentsList = computed(() => {
  const auxiliaryEquipments = props.orderDetail.auxiliaryEquipments || []
  const equipmentContents = props.orderDetail.equipmentContents || []
  const otherSettleEquipments = props.orderDetail.otherSettleEquipments || []

  equipmentContents.forEach((v) => (v.name = v.name || v.equipmentName))
  auxiliaryEquipments.forEach((v) =>
    v.cooperateDataFlag ? (v.type = '协同库存') : (v.type = '我的库存'),
  )
  equipmentContents.forEach((v) => (v.type = '信息化'))
  otherSettleEquipments.forEach((v) => (v.type = '结算'))

  const _auxiliaryEquipments = auxiliaryEquipments.filter((v) => v.settled)
  const _equipmentContents = equipmentContents.filter((v) => v.settled)
  const _otherSettleEquipments = otherSettleEquipments.filter((v) => v.settled)

  return [..._auxiliaryEquipments, ..._equipmentContents, ..._otherSettleEquipments]
})
</script>
<style lang="scss" scoped>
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
  display: flex;
  align-items: center;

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

.equipments-list {
  :deep(.item-line .container) {
    width: 100%;
  }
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
