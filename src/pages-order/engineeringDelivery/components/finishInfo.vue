<!-- 维修信息 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    v-if="finishInfo"
  >
    <view class="title fbc">
      <view class="detail-title">
        完工信息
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
      <uv-button
        v-if="['READY_APPROVE', 'FINISH'].includes(orderDetail.status)"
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
    </view>
    <ItemLine label="工程阶段" :content="orderDetail.stageName"></ItemLine>
    <ItemLine label="阶段事项" :content="orderDetail.taskTypeName"></ItemLine>
    <ItemLine label="处理说明" :content="orderDetail.finishDescription"></ItemLine>
    <ImageItemLine label="完工前" :imgs="finishInfo.beforeFileUrls"></ImageItemLine>
    <ImageItemLine label="完工后" :imgs="finishInfo.afterFileUrls"></ImageItemLine>
    <ImageItemLine label="凭证" :imgs="finishInfo.voucherFileUrls"></ImageItemLine>
    <ItemLine
      label="器材清单"
      :labelPosition="equipmentsList.length ? 'top' : 'left'"
      :isSlot="true"
    >
      <Equipmentstable :equipmentsList="equipmentsList"></Equipmentstable>
    </ItemLine>
    <ItemLine label="完工时间" :content="orderDetail.finishTimeDesc"></ItemLine>
    <view class="line"></view>
    <template v-if="orderDetail.ownerUserName">
      <ItemLine label="服务站点" labelWidth="150rpx" :content="orderDetail.providerName"></ItemLine>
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
import { useUserStore } from '@/store/user'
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

// 方法
const goPerformancePage = () => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/performance?orderNo=${getOrderNo()}`,
  })
}

const goInspectMenu = () => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/inspectMenu?orderNo=${getOrderNo()}`,
  })
}

// 获取路由参数中的orderNo
const getOrderNo = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.orderNo || ''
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

.templateList {
  color: #1770ff;
  cursor: pointer;
  line-height: 48rpx;
}

.check-btn {
  font-size: 24rpx;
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
