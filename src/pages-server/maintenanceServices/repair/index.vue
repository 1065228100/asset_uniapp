<route lang="json5">
{
  style: {
    navigationBarTitleText: '报修',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="repair">
    <uv-form
      ref="formRef"
      :model="params"
      :rules="rules"
      labelPosition="left"
      :labelStyle="{ fontSize: '28rpx', color: '#333', padding: 0 }"
      @submit="onSubmit"
    >
      <view class="cardBox">
        <!-- 机构信息 -->
        <view class="content">
          <view class="content-title">机构信息</view>

          <!-- 报修机构选择器 -->
          <FormOrgPicker
            ref="FormOrgPicker"
            v-model="params.customerId"
            :id="params.customerId"
            label="报修机构"
            prop="customerId"
            :isRequired="true"
            :disabled="disabled"
            placeholder="请选择报修机构"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="changeOrg"
          />

          <FormInput
            v-model="params.contact"
            label="报修人"
            prop="contact"
            :isRequired="true"
            :disabled="disabled"
            :maxlength="20"
            placeholder="请输入报修人"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.contactTel"
            label="报修电话"
            prop="contactTel"
            :isRequired="true"
            :disabled="disabled"
            :maxlength="20"
            placeholder="请输入报修电话"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 工作地址 -->
          <AreaPicker
            ref="areaPickerRef"
            v-model="params.area"
            label="工作地址"
            prop="area"
            :isRequired="true"
            :disabled="disabled"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onAreaChange"
          />

          <AmapPicker
            ref="amapPickerRef"
            v-model="params.address"
            label=""
            prop="address"
            :disabled="disabled"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
            :areaCode="getAreaCodeFromAreaValue(params.area)"
            :areaList="getAreaListFromAreaValue(params.area)"
            @change="onMapChange"
          />
        </view>

        <!-- 报修信息 -->
        <view class="content">
          <view class="content-title">报修信息</view>

          <FormSelect
            v-model="params.sceneId"
            label="服务场景"
            prop="sceneId"
            :isRequired="true"
            :disabled="disabled"
            :options="serviceSceneList"
            placeholder="请选择服务场景"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="chanserviceScene"
          />

          <FormSelect
            v-model="params.deviceNameId"
            label="设备类型"
            prop="deviceNameId"
            :isRequired="true"
            :disabled="disabled"
            :options="deviceTypeList"
            placeholder="请选择设备类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="deviceChange"
          />

          <FormSelect
            v-model="params.faultTypeId"
            label="故障类型"
            prop="faultTypeId"
            :isRequired="true"
            :disabled="disabled"
            :options="faultTypeList"
            placeholder="请选择故障类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.deviceAliasName"
            label="设备名称"
            prop="deviceAliasName"
            :disabled="disabled"
            placeholder="请输入设备名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormTextarea
            v-model="params.description"
            label="故障描述"
            prop="description"
            :disabled="disabled"
            labelPosition="top"
            :maxlength="120"
            placeholder="请输入故障描述"
            :border="'none'"
            :borderBottom="true"
            inputAlign="left"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 故障图片上传 -->
          <ImageUpload
            v-model="params.faultImgList"
            label="故障图片"
            :disabled="disabled"
            labelPosition="top"
            :maxCount="9"
            :borderBottom="true"
            yPadding="20rpx"
          />

          <!-- 优先级 -->
          <uv-form-item
            label="优先级"
            prop="priorityLevel"
            :required="true"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-radio-group v-model="params.priorityLevel" :disabled="disabled" placement="row">
              <uv-radio
                v-for="item in OrderPriorityLevelList"
                :key="item.key"
                :name="item.key"
                :label="item.label"
                size="18"
              />
            </uv-radio-group>
          </uv-form-item>

          <!-- 预约上门时间 -->
          <DatePicker
            v-model="params.visitTime"
            label="预约上门时间"
            prop="visitTime"
            :isRequired="true"
            :disabled="disabled"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            mode="datetime"
            format="yyyy-MM-dd hh:mm"
            placeholder="请选择预约上门时间"
          />

          <FormSelect
            v-model="params.tenantId"
            label="所属服务商"
            prop="tenantId"
            :isRequired="true"
            :disabled="disabled"
            :options="serviceProviderList"
            placeholder="请选择服务商"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
            @change="changeServiceProvider"
          />
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-btn fcc" v-if="orderStatus === 'REJECTED'">
        <uv-button
          type="primary"
          size="normal"
          @click="onSubmit"
          round
          :customStyle="{
            width: '600rpx',
            borderRadius: '50rpx',
          }"
        >
          重新提交
        </uv-button>
      </view>

      <view class="bottom-btn fcc" v-else-if="orderStatus === 'READY_CONFIRM'">
        <uv-button
          v-if="`${params.source}` === '0'"
          type="primary"
          size="normal"
          @click="goReturn"
          round
          :customStyle="{
            borderRadius: '50rpx',
            width: '300rpx',
            marginRight: '20rpx',
          }"
        >
          驳回
        </uv-button>
        <uv-button
          type="primary"
          size="normal"
          @click="onSubmit"
          round
          :customStyle="{
            borderRadius: '50rpx',
            width: '300rpx',
            marginLeft: '20rpx',
          }"
        >
          通过
        </uv-button>
      </view>

      <view class="bottom-btn fcc" v-else>
        <uv-button
          type="primary"
          size="normal"
          @click="onSubmit"
          round
          :customStyle="{
            borderRadius: '50rpx',
            width: '600rpx',
          }"
        >
          提交
        </uv-button>
      </view>
    </uv-form>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { OrderPriorityLevelList } from '@/utils/enums'

// 导入组件
import FormInput from '@/components/form/formInput.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormSelect from '@/components/form/select.vue'
import DatePicker from '@/components/form/datePicker.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import AreaPicker from '@/components/form/areaPicker.vue'
import AmapPicker from '@/components/form/amapPicker.vue'
import { useUserStore } from '@/store/user'

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 表单引用
const formRef = ref()
const formOrgPickerRef = ref()
const areaPickerRef = ref()
const amapPickerRef = ref()

// 路由参数（在生命周期钩子中获取）
const orderNo = ref('')
const disabled = ref(false)
const orderStatus = ref('')

// 响应式数据
const deviceTypeList = ref([])
const faultTypeList = ref([])
const serviceProviderList = ref([])
const serviceSceneList = ref([])
const hasOrderDetail = ref(false)
const isLoadingOrderDetail = ref(false) // 标记是否正在加载工单详情
// 表单参数
const params = reactive({
  deviceNameId: '',
  faultTypeId: '',
  description: '',
  deviceAliasName: '', // 设备名称
  priorityLevel: 'NORMAL',
  faultImgList: [],
  contact: '',
  contactTel: '',
  detailAddress: '',
  visitTime: '',
  tenantId: '',
  sceneId: '',
  customerId: '',
  customerName: '',
  areaId: '',
  cityId: '',
  provinceId: '',
  orgId: '',
  pointInfo: {},
  address: '',
  source: '',
  area: [], // 区域选择值 [provinceId, cityId, areaId]
  areaName: '', // 区域名称
  areaObj: {} as any,
})

const minDate = ref(new Date())

// 表单验证规则
const rules = reactive({
  customerId: [{ required: true, message: '请选择报修机构' }],
  sceneId: [{ required: true, message: '请选择服务场景' }],
  deviceNameId: [{ required: true, message: '请选择设备类型' }],
  faultTypeId: [{ required: true, message: '请选择故障类型' }],
  priorityLevel: [{ required: true, message: '请选择优先级' }],
  contact: [{ required: true, message: '请输入报修人' }],
  areaId: [{ required: true, message: '请选择工作地址' }],
  contactTel: [
    { required: true, message: '请输入报修电话' },
    {
      pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/,
      message: '报修电话格式不正确',
    },
  ],
  detailAddress: [{ required: true, message: '请输入详细地址' }],
  tenantId: [{ required: true, message: '请选择服务商' }],
})

// 计算属性
const tenantId = computed(() => {
  const userInfo = getUserInfo()
  return userInfo.tenantId
})
// 方法定义
// 改变服务商
const changeServiceProvider = (e: any) => {
  // 服务商变更逻辑
}

// 地址变化事件
const onAreaChange = (value: any, allInfo: any) => {
  Object.assign(params, {
    areaName: allInfo?.branchAddress || '',
    provinceId: allInfo?.province,
    cityId: allInfo?.city,
    areaId: allInfo?.area,
  })
  console.log('地址变化:', value, allInfo, params)
}

// 地图变化事件
const onMapChange = (value: any) => {
  console.log('地图变化:', value)
  if (value && value.location) {
    // 将新页面的location格式转换为旧页面的pointInfo格式
    params.pointInfo = {
      fullAddress: value.address || value.name || '',
      location: {
        lng: value.location.longitude,
        lat: value.location.latitude,
      },
    }
    params.address = value.address || value.name || ''
  }
}

// 从区域值获取区域编码
const getAreaCodeFromAreaValue = (areaValue: any[]) => {
  if (areaValue && areaValue.length >= 3) {
    // 返回区县级别的编码
    return areaValue[2]
  }
  return ''
}

// 从区域值获取区域列表
const getAreaListFromAreaValue = (areaValue: any[]) => {
  console.log('getAreaListFromAreaValue', params, areaValue)
  return params?.areaName || ''
}

const chanserviceScene = (e: any) => {
  getDeviceTypeList()
  if (orderStatus.value) return getServiceProviderList()
  getServiceProviderList(params.sceneId, true) // 服务商
}

// 网点切换
const changeOrg = (e: any) => {
  params.tenantId = ''
  params.customerName = e.name
  params.customerId = e.id
  params.areaId = e.area
  params.cityId = e.city
  params.provinceId = e.province
  params.orgId = e.orgId
  params.pointInfo = e.pointInfo
  // 更改为拿去当前用户的姓名和电话
  const userInfo = getUserInfo()
  params.contact = userInfo.name
  params.contactTel = userInfo.contactTel
  params.address = e.address ? e.address.replace(/\$/g, '') : ''
  params.detailAddress = e.address ? e.address.replace(/\$/g, '') : ''

  if (!hasOrderDetail.value) {
    params.sceneId = ''
    deviceTypeList.value = []
    faultTypeList.value = []
    params.deviceNameId = ''
    params.faultTypeId = ''
    getServiceSceneList() // 获取服务场景
  }
  hasOrderDetail.value = false
}

// 获取客户信息
const getOrgDetailWithId = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpGet('/drsp_operation/org/detail_with_id', {
      orgId: userInfo.orgId,
    })

    params.areaId = data.countyId
    params.cityId = data.cityId
    params.provinceId = data.provinceId
    params.pointInfo = data.location
    params.contact = userInfo.name
    params.contactTel = userInfo.contactTel
    params.detailAddress = data.fullAddress ? data.fullAddress.replace(/\$/g, '') : ''

    // 设置 AreaPicker 需要的数组格式 - 延时设置确保组件已渲染
    if (data.provinceId && data.cityId && data.countyId) {
      setTimeout(() => {
        params.area = [Number(data.provinceId), Number(data.cityId), Number(data.countyId)]
      }, 100)
    }
  } catch (error) {
    console.error('获取客户信息失败:', error)
  }
}
// 获取服务商信息
const getServiceProviderList = async (orgId?: string, change?: boolean) => {
  try {
    if (change) params.tenantId = ''

    const { data } = await httpGet('/drsp_elf/external_service_provider/list', {
      orgId: params.customerId,
      sceneId: params.sceneId,
    })

    if (data && data.length) {
      data.forEach((v: any) => {
        v.value = v.providerTenantId || v.id
        v.label = v.name
      })
      serviceProviderList.value = data || []

      if (serviceProviderList.value.length === 1) {
        params.tenantId = data[0].value
      }
    }
  } catch (error) {
    console.error('获取服务商信息失败:', error)
  }
}
// 获取设备类型列表
const getDeviceTypeList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: params.sceneId,
      type: 1, // 查询类型，【1-设备类型，2-故障类型】
    })

    deviceTypeList.value = data.map((item: any) => ({
      value: item.id,
      label: item.name,
    }))
  } catch (error) {
    console.error('获取设备类型失败:', error)
  }
}

// 根据设备类型选择获取故障类型列表
const getFaultTypeList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: params.sceneId,
      pid: params.deviceNameId,
      type: 2, // 查询类型，【1-设备类型，2-故障类型】
    })

    faultTypeList.value = data.map((item: any) => ({
      value: item.id,
      label: item.name,
    }))
  } catch (error) {
    console.error('获取故障类型失败:', error)
  }
}
// 获取服务场景
const getServiceSceneList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/serviceScene/list', {
      orgId: params.customerId,
    })

    serviceSceneList.value = data.map((item: any) => ({
      value: item.id,
      label: item.sceneName,
    }))

    if (orderStatus.value === '') {
      deviceTypeList.value = []
      faultTypeList.value = []
      params.deviceNameId = ''
      params.faultTypeId = ''
    }

    // 找到通用场景并选择
    const ind = serviceSceneList.value.findIndex((v: any) => v.value === '10000')
    if (ind !== -1 && orderStatus.value === '') {
      params.sceneId = serviceSceneList.value[ind].value
      chanserviceScene(serviceSceneList.value[ind])
    }
  } catch (error) {
    console.error('获取服务场景失败:', error)
  }
}

// 设备类型更改事件
const deviceChange = (e: any) => {
  // 如果正在加载工单详情，不清空故障类型ID
  if (!isLoadingOrderDetail.value) {
    params.faultTypeId = ''
  }
  getFaultTypeList()
}

// 提交表单
const onSubmit = async () => {
  try {
    uni.showLoading({ title: '报修提交中' })

    // 处理图片列表
    const imgList = params.faultImgList.map((item: any) => item.url)

    const submitParams = { ...params }
    submitParams.detailAddress = submitParams.address
    submitParams.visitTime = timeFormat(submitParams.visitTime)
    submitParams.faultImgList = imgList || []
    let res = null
    if (orderStatus.value === 'REJECTED') {
      res = await httpPost('/drsp_elf/repair/order/resubmit', submitParams)
    } else if (orderStatus.value === 'READY_CONFIRM') {
      res = await httpPost('/drsp_elf/repair/order/confirm', submitParams)
    } else {
      res = await httpPost('/drsp_elf/customer/order/repair/create', submitParams)
    }
    console.log('res', res)
    uni.hideLoading()
    if (res && res.code === 0) {
      uni.showToast({ title: '提交成功', icon: 'success' })

      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({ title: res.message || '提交失败', icon: 'none' })
    }
  } catch (error) {
    uni.hideLoading()
    console.error('提交失败:', error)
  }
}

// 去驳回页面
const goReturn = () => {
  uni.navigateTo({
    url: `/pages-server/maintenanceServices/order/action/rejectOrder?orderNo=${orderNo.value}`,
  })
}

// 设置访问时间默认推后3h
const setVisitTime = () => {
  const d = new Date()
  const time = d.getTime() + 3 * 60 * 60 * 1000 // 3 hours in milliseconds
  params.visitTime = time as any
}

// 获取工单详情
const getRepairOrderDetail = async () => {
  if (!orderNo.value) return

  try {
    isLoadingOrderDetail.value = true // 开始加载工单详情
    const { data } = await httpGet('/drsp_elf/repair/order/detail', {
      orderNo: orderNo.value,
    })

    setTimeout(async () => {
      Object.assign(params, data)
      hasOrderDetail.value = true
      console.log('获取工单详情-data:', data)

      // 保存原始的 faultTypeId，防止在后续操作中被清空
      const originalFaultTypeId = data.faultTypeId

      // 服务场景
      if (data.provinceName && data.cityName && data.areaName) {
        // 设置地址信息 - AreaPicker 需要数组格式，延时设置确保组件已渲染
        if (data.provinceId && data.cityId && data.areaId) {
          setTimeout(() => {
            params.area = [Number(data.provinceId), Number(data.cityId), Number(data.areaId)]
          }, 100)
        }
        params.address = data.detailAddress || data.address || ''
      }
      console.log('获取工单详情-params:', params)
      await getServiceSceneList()
      await getDeviceTypeList() // 设备类型
      await getFaultTypeList() // 故障类型
      await getServiceProviderList() // 服务站点

      // 确保 faultTypeId 不被清空
      if (originalFaultTypeId && !params.faultTypeId) {
        params.faultTypeId = originalFaultTypeId
      }

      console.log('获取工单详情-params111:', params)
      isLoadingOrderDetail.value = false // 完成加载工单详情
    }, 1000)
  } catch (error) {
    console.error('获取工单详情失败:', error)
    isLoadingOrderDetail.value = false // 出错时也要重置状态
  }
}

// 生命周期钩子
onLoad((options) => {
  // 在页面加载时获取路由参数
  orderNo.value = options?.orderNo || ''
  disabled.value = `${options?.disabled}` === '1'
  orderStatus.value = options?.orderStatus || ''

  console.log('repair页面路由参数:', {
    orderNo: orderNo.value,
    disabled: disabled.value,
    orderStatus: orderStatus.value,
  })

  // 如果有订单号，获取工单详情
  if (orderNo.value) {
    getRepairOrderDetail()
  }
})

onMounted(async () => {
  const userInfo = getUserInfo()
  if (userInfo.orgId) {
    params.customerName = userInfo.orgName
    params.customerId = userInfo.orgId
    params.orgId = userInfo.orgId

    // 设置默认访问时间
    setVisitTime()

    await getOrgDetailWithId()
    await getServiceSceneList()
  }
})
</script>
<style lang="scss" scoped>
.repair {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  :deep(.uv-form) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

.cardBox {
  padding: 0;
  margin: 0;
  padding: 20rpx 32rpx 40rpx; // 0.2667rem * 75 = 20rpx, 0.4267rem * 75 = 32rpx, 0.5333rem * 75 = 40rpx
  flex: 1;
  overflow-y: auto;
  background-color: transparent;
  border-radius: 20rpx; // 0.2667rem * 75 = 20rpx
}

.content {
  background-color: #fff;
  margin-bottom: 40rpx; // 0.5333rem * 75 = 40rpx
  border-radius: 10rpx; // 0.1333rem * 75 = 10rpx
  overflow: hidden;
}

.content-title {
  font-size: 32rpx; // 0.4267rem * 75 = 32rpx
  font-family: PingFangSC-Bold;
  position: relative;
  padding: 40rpx 32rpx 12rpx; // 0.5333rem * 75 = 40rpx, 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx
  padding-left: 52rpx; // 26px * 2 = 52rpx (假设原来是26px)
  font-weight: bold;

  &::before {
    content: '';
    position: absolute;
    left: 32rpx; // 0.4267rem * 75 = 32rpx
    top: 46rpx;
    width: 4rpx; // 0.0533rem * 75 = 4rpx
    height: 32rpx; // 0.4267rem * 75 = 32rpx
    background-color: #007aff; // 使用主题色
  }
}

.bottom-btn {
  width: 100%;
  background-color: #fff;
  height: 144rpx;
  padding: var(--padding);
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  position: sticky;
  bottom: 0;
  z-index: 10;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

// 深度选择器样式
:deep(.uv-form-item__label) {
  color: #666;
  font-size: 28rpx;
}

:deep(.uv-form-item__body) {
  padding-left: 10rpx 0;
}

:deep(.uv-form-item--required .uv-form-item__label::before) {
  content: '*';
  color: red;
  margin-right: 8rpx;
}

:deep(.uv-input) {
  background-color: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

:deep(.uv-radio-group) {
  display: flex;
  gap: 30rpx;
}

:deep(.uv-radio) {
  margin-right: 0;
}

// 表单项边框样式
:deep(.uv-form-item) {
  // border-bottom: 1rpx solid #ebeef5;
  padding: 0rpx 32rpx 0 40rpx;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}
</style>
