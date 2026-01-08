<template>
  <view class="onKeyRepair">
    <view v-if="hasPermission" class="repair fcc" @click="openrepairDialog">
      <view>
        <text>一键</text>
        <text>报修</text>
      </view>
    </view>

    <uv-modal
      ref="repairModal"
      :title="repairParams.customerId ? '一键报修' : ''"
      :showCancelButton="!!repairParams.customerId"
      confirmColor="#1989fa"
      cancelColor="#ccc"
      :confirmText="repairParams.customerId ? '确认报修' : '去绑定'"
      @confirm="repairHandle"
    >
      <view class="repairPage" v-if="repairParams.customerId">
        <ItemLine label="服务场景" labelWidth="200rpx" content="通用" />
        <ItemLine label="设备类型" labelWidth="200rpx" content="其它" />
        <ItemLine label="故障类型" labelWidth="200rpx" content="其它问题" />
        <ItemLine label="优先级" labelWidth="200rpx" content="一般" />
        <ItemLine
          label="预约上门时间"
          labelWidth="200rpx"
          :content="timeFormat(repairParams.visitTime)"
        />
        <ItemLine label="报修机构" labelWidth="200rpx" :content="repairParams.customerName" />
        <ItemLine label="报修人" labelWidth="200rpx" :content="repairParams.contact" />
        <ItemLine
          label="报修电话"
          labelWidth="200rpx"
          :content="asteriskMiddleFour(repairParams.contactTel)"
        />
        <ItemLine
          label="报修地址"
          labelWidth="200rpx"
          :content="repairParams.detailAddress ? repairParams.detailAddress.replace(/\$/g, '') : ''"
        />
        <ItemLine label="所属服务商" labelWidth="200rpx" :content="repairParams.tenantName" />
      </view>
    </uv-modal>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import ItemLine from '@/components/itemLine'

// 定义组件名称
defineOptions({
  name: 'OnKeyRepair',
})

// 定义事件
const emit = defineEmits<{
  success: []
}>()

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const repairModal = ref()
const hasPermission = ref(true) // 这里需要根据实际权限逻辑调整

const repairParams = reactive({
  sceneId: '10000',
  deviceTypeId: '1500',
  faultTypeId: '1501',
  priorityLevel: 'NORMAL',
  visitTime: new Date(),
  tenantId: '',
  customerId: '',
  customerName: '',
  contact: '',
  contactTel: '',
  detailAddress: '',
  tenantName: '',
  areaId: '',
  cityId: '',
  provinceId: '',
})

// 工具函数
const asteriskMiddleFour = (num: string) => {
  if (!num) return ''
  const str = num.toString()
  const newStr = str.slice(0, 4) + '****' + str.slice(8)
  return newStr
}

// 获取客户信息
const getOrgDetailWithId = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpGet('/drsp_operation/org/detail_with_id', {
      orgId: userInfo.orgId,
    })

    repairParams.areaId = data.countyId
    repairParams.cityId = data.cityId
    repairParams.provinceId = data.provinceId
    repairParams.detailAddress = data.fullAddress
    repairParams.contact = userInfo.name
    repairParams.contactTel = userInfo.contactTel
  } catch (error) {
    console.error('获取客户信息失败:', error)
  }
}

// 获取服务商信息
const getServiceProviderList = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpGet('/drsp_elf/external_service_provider/list', {
      orgId: userInfo.orgId,
    })

    if (data && data.length) {
      repairParams.tenantId = data[0].providerTenantId || data[0].id
      repairParams.tenantName = data[0].name
    }
  } catch (error) {
    console.error('获取服务商信息失败:', error)
  }
}

// 初始化报修参数
const initRepairParams = () => {
  getServiceProviderList()
  getOrgDetailWithId()
  const userInfo = getUserInfo()
  repairParams.customerName = userInfo.orgName
  repairParams.customerId = userInfo.orgId
}

// 打开一键报修弹窗
const openrepairDialog = () => {
  repairModal.value.open()
  const date = new Date()
  const addThreeHours = new Date(date.getTime() + 3 * 60 * 60 * 1000)
  repairParams.visitTime = addThreeHours
}

// 一键报修确定
const repairHandle = async () => {
  if (!repairParams.customerId) {
    uni.navigateTo({ url: '/pages/mine/changeCustomer' })
    return
  }

  try {
    const params = { ...repairParams }
    params.visitTime = timeFormat(params.visitTime, 'YYYY-MM-DD HH:mm')

    uni.showLoading({ title: '一键报修中' })
    const res = await httpPost('/drsp_elf/customer/order/repair/create', params)

    console.log('res', res)
    uni.hideLoading()
    if (res.code === 0) {
      uni.showToast({ title: '一键报修提交成功', icon: 'success' })
      emit('success')
      repairModal.value.close()
    }

    // 触发成功事件
  } catch (error) {
    uni.hideLoading()
    repairModal.value.close()
    console.error('一键报修失败:', error)
  }
}

// 生命周期
onMounted(() => {
  initRepairParams()
})
</script>
<style lang="scss" scoped>
.repair {
  position: fixed;
  z-index: 10;
  width: 110rpx;
  height: 110rpx;
  bottom: 250rpx;
  right: 30rpx;
  border-radius: 50%;
  background: linear-gradient(163deg, #1f81fd 0%, #0570fa 100%);
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 80, 143, 0.19);
  font-size: 24rpx;
  font-weight: 400;
  color: #ffffff;

  view {
    text-align: center;

    text {
      display: block;
      line-height: 1.2;
    }
  }
}

:deep(.uv-modal__title) {
  color: #333;
}

.repairPage {
  width: 90%;
  margin: 0 auto;
  font-size: 28rpx;
  padding: 30rpx 0;
}

// 样式类名
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
