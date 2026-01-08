<!-- 维修信息 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '32rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    v-if="finishInfo"
  >
    <DetailCardTitle title="维修信息">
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
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
        }"
      >
        签到信息{{ orderDetail.signRecordList?.filter((v) => v.signType).length || 0 }}/{{
          orderDetail.signRecordList?.length || 0
        }}
      </uv-button>
    </DetailCardTitle>

    <!--  待验收, 待审核显示  -->
    <template v-if="['READY_ACCEPTANCE', 'READY_APPROVE', 'FINISH'].includes(orderDetail.status)">
      <ItemLine label="设备类型" :content="orderDetail.deviceName" />
      <ItemLine label="故障类型" :content="orderDetail.faultType" />
      <ItemLine label="设备名称" :content="orderDetail.deviceAliasName" />
    </template>
    <template v-if="finishInfo.voucherImg && finishInfo.voucherImg.length">
      <ItemLine label="故障处理" :content="orderDetail.handleDescription" />
      <!-- <ItemLine label="收费类型" :content="orderDetail.settledNeedDesc" /> -->
      <ImageItemLine :isUrls="false" label="修前图片" :imgs="finishInfo.repairBeforeImg" />
      <ImageItemLine :isUrls="false" label="修后图片" :imgs="finishInfo.repairAfterImg" />
      <ImageItemLine :isUrls="false" label="凭证" :imgs="finishInfo.voucherImg" />
      <ItemLine
        label="器材清单"
        :labelPosition="equipmentsList.length ? 'top' : 'left'"
        :isSlot="true"
      >
        <Equipmentstable :equipmentsList="equipmentsList" />
      </ItemLine>
      <DeviceListCard :deviceInfos="orderDetail.deviceInfos || []"></DeviceListCard>
      <ItemLine label="完工时间" :content="orderDetail.finishTime" />
    </template>
    <view class="line"></view>
    <template v-if="orderDetail.ownerUserName">
      <ItemLine label="服务站点" labelWidth="150rpx" :content="orderDetail.providerName" />
      <PhoneItemLine
        label="站点负责人"
        labelWidth="150rpx"
        :content="orderDetail.ownerUserName"
        :phone="orderDetail.ownerUserTel"
      />
      <PhoneItemLine
        label="工程师"
        labelWidth="150rpx"
        :content="engineers"
        :phone="engineerPhone"
      />
    </template>

    <SignInfoDialog
      ref="signInfoDialog"
      title="签到信息"
      :eventList="orderDetail.signRecordList || []"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import DeviceListCard from '@/pages-order/repairOrder/components/addDevice/deviceListCard.vue'
import Equipmentstable from '@/businessCom/order/equipmentstable.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'

defineOptions({
  name: 'FinishInfoCom',
})

interface FinishInfo {
  voucherImg?: any[]
  repairBeforeImg?: any[]
  repairAfterImg?: any[]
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
}

interface OrderDetail {
  settledNeedDesc?: string
  status: string
  deviceName?: string
  faultType?: string
  deviceAliasName?: string
  handleDescription?: string
  finishTime?: string
  ownerUserName?: string
  providerName?: string
  ownerUserTel?: string
  engineerList?: Engineer[]
  auxiliaryEquipments?: Equipment[]
  equipmentContents?: Equipment[]
  otherSettleEquipments?: Equipment[]
  providerId?: string
  orderNo?: string
  deviceInfos?: any[]
  signRecordList?: any[]
}

const props = defineProps<{
  finishInfo: FinishInfo
  orderDetail: OrderDetail
}>()

// 响应式数据
const showPerformance = ref(false) // 是否展示绩效信息
const signInfoDialog = ref()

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
  auxiliaryEquipments.forEach((v) => {
    v.cooperateDataFlag ? (v.type = '协同库存') : (v.type = '我的库存')
  })
  equipmentContents.forEach((v) => (v.type = '信息化'))
  otherSettleEquipments.forEach((v) => (v.type = '其他结算'))

  return [...auxiliaryEquipments, ...equipmentContents, ...otherSettleEquipments]
})

// 方法
// 请求是否展示器材和绩效权限
const getConfigmoduleList = async () => {
  try {
    const { providerId } = props.orderDetail
    if (!providerId) return

    const { data } = await httpGet('/drsp_elf/provider/config/module/list', { providerId })
    showPerformance.value = data.result.includes('PERFORMANCE')
  } catch (error) {
    console.error('获取配置模块列表失败:', error)
  }
}

// 去绩效查看页面
const goPerformancePage = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  const orderNo = options.orderNo || props.orderDetail.orderNo || ''

  uni.navigateTo({
    url: `/pages-order/repairOrder/performance?orderNo=${orderNo}`,
  })
}

// 查看签到信息
const openSignDialog = () => {
  if (signInfoDialog.value) {
    signInfoDialog.value.openDialog()
  }
}

// 生命周期
onMounted(() => {
  getConfigmoduleList()
})
</script>
<style lang="scss" scoped>
.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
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
