<!-- 巡检工单创建页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '创建巡检工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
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
        <!-- 站点信息 -->
        <view class="content">
          <view class="content-title">站点信息</view>

          <!-- 服务站点 -->
          <FormOrgPicker
            ref="FormPickerProvider"
            v-model="params.providerId"
            :id="params.providerId"
            label="服务站点"
            prop="providerId"
            :isRequired="true"
            :data="orgTree"
            :defaultExpand="!!params.providerId"
            disabledFiled="disable"
            defaultTitle="服务站点"
            placeholder="请选择服务站点"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="getPopupProvider"
          />

          <!-- 站点负责人 -->
          <uv-form-item
            label="站点负责人"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-input
              v-model="params.ownerUserName"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>
        </view>

        <!-- 任务信息 -->
        <view class="content">
          <view class="content-title">任务信息</view>

          <!-- 任务名称 -->
          <FormSelect
            v-model="params.maintainPlanId"
            label="任务名称"
            prop="maintainPlanId"
            :isRequired="true"
            :options="inspectionTaskList"
            placeholder="请选择任务名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="taskChange"
          />

          <!-- 巡检周期 -->
          <uv-form-item label="巡检周期" labelPosition="left" labelWidth="90" :borderBottom="true">
            <uv-input
              v-model="params.cycle"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 巡检起止日期 -->
          <uv-form-item
            label="巡检起止日期"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-input
              v-model="params.planTime"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>
        </view>

        <!-- 项目信息 -->
        <view class="content">
          <view class="content-title">项目信息</view>

          <!-- 项目名称 -->
          <uv-form-item label="项目名称" labelPosition="left" labelWidth="90" :borderBottom="true">
            <uv-input
              v-model="params.maintainName"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 客户商 -->
          <uv-form-item label="客户商" labelPosition="left" labelWidth="90" :borderBottom="true">
            <uv-input
              v-model="params.customerTenantName"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 合同方 -->
          <uv-form-item label="合同方" labelPosition="left" labelWidth="90" :borderBottom="true">
            <uv-input
              v-model="params.customerName"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>
        </view>

        <!-- 网点信息 -->
        <view class="content">
          <view class="content-title">网点信息</view>

          <!-- 网点名称 -->
          <FormOrgPicker
            ref="FormOrgPicker"
            v-model="params.sCustomerId"
            :id="params.sCustomerId"
            label="网点名称"
            prop="sCustomerId"
            :isRequired="true"
            :data="OrgTreeData"
            :defaultExpand="!!params.sCustomerId"
            disabledFiled="disable"
            defaultTitle="报修网点"
            placeholder="请输入网点名称模糊查询"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="changeOrg"
          />

          <!-- 负责人 -->
          <uv-form-item label="负责人" labelPosition="left" labelWidth="90" :borderBottom="true">
            <uv-input
              v-model="params.contact"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 负责人电话 -->
          <uv-form-item
            label="负责人电话"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-input
              v-model="params.contactTel"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 动态属性显示 -->
          <uv-form-item
            v-for="(item, index) in params.properties"
            :key="index"
            :label="item.propertiesName"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-input
              v-model="item.propertiesValue"
              readonly
              placeholder="--"
              :border="'none'"
              fontSize="28rpx"
              :customStyle="{ backgroundColor: '#f8fafc', borderRadius: '8rpx' }"
            />
          </uv-form-item>

          <!-- 网点地址 -->
          <AreaPicker
            ref="areaPickerRef"
            v-model="params.area"
            label="网点地址"
            prop="areaId"
            :isRequired="true"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="areaChange"
          />

          <AmapPicker
            ref="amapPickerRef"
            v-model="params.address"
            label=""
            prop="address"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            :areaCode="getAreaCodeFromAreaValue(params.area)"
            :areaList="getAreaListFromAreaValue(params.area)"
            @change="onMapChange"
          />
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-btn fcc">
        <uv-button
          type="primary"
          size="normal"
          @click="onSubmit"
          :loading="submitting"
          round
          :customStyle="{
            borderRadius: '50rpx',
            width: 'calc(100% - 60rpx)',
          }"
        >
          提交
        </uv-button>
      </view>
    </uv-form>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, watch, computed } from 'vue'
import dayjs from 'dayjs'

// 导入组件 - 根据任务要求，import路径引入错误不用修复
import FormSelect from '@/components/form/select.vue'
import AreaPicker from '@/components/form/areaPicker.vue'
import AmapPicker from '@/components/form/amapPicker.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'

// 响应式数据
const formRef = ref()
const FormOrgPickerRef = ref()
const formPickerProvider = ref()
const areaPickerRef = ref()
const amapPickerRef = ref()
const submitting = ref(false)

// 其他数据
const inspectionTaskList = ref([]) // 巡检任务列表
const orgTree = ref([]) // 服务商列表
const OrgTreeData = ref([]) // 网点机构树

// 表单参数
const params = reactive({
  providerId: '', // 服务站id
  maintainPlanId: '', // 任务id
  sCustomerId: '', // 网点id
  ownerUserName: '', // 站点负责人姓名
  ownerUserTel: '', // 站点负责人电话
  cycle: '', // 巡检周期
  planTime: '', // 巡检起止日期
  maintainName: '', // 项目名称
  customerTenantName: '', // 客户商
  customerName: '', // 合同方
  contact: '', // 负责人
  contactTel: '', // 负责人电话
  properties: [], // 动态属性
  areaId: '', // 区域id
  provinceId: '', // 省份id
  cityId: '', // 城市id
  areaName: '', // 区域名称
  detailAddress: '', // 详细地址
  pointInfo: {}, // 经纬度
  address: {}, // 地图选择的地址信息对象
  area: [], // 区域选择值
  tenantId: '',
  deviceTypeId: '',
  sceneId: '',
})

// 表单验证规则
const rules = reactive({
  sCustomerId: [{ required: true, message: '请选择网点名称' }],
  providerId: [{ required: true, message: '请选择服务站点' }],
  maintainPlanId: [{ required: true, message: '请选择任务名称' }],
  areaId: [{ required: true, message: '请选择网点地址' }],
})

// 计算属性
const userInfo = computed(() => {
  const userStore = useUserStore()
  return userStore.userInfo
})

// 获取路由参数
const getCurrentPageOptions = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  return (currentPage as any)?.options || {}
}

// 地址变化
const areaChange = (value: any, allInfo: any) => {
  Object.assign(params, {
    areaName: allInfo?.branchAddress || '',
    provinceId: allInfo?.province,
    cityId: allInfo?.city,
    areaId: allInfo?.area,
  })
  console.log('地址变化:', value, allInfo, params)
}

// 地图变化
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
    params.detailAddress = value.address || value.name || ''
  }
}

// 服务站点切换事件
const getPopupProvider = (e: any) => {
  console.log('选择服务站点:', e)
  // 如果选择的是同一个服务站，不做处理
  if (e.id === params.providerId) return false

  // 重置相关数据
  params.maintainPlanId = ''
  params.sCustomerId = ''
  params.providerId = e.id
  params.ownerUserName = e.adminName || ''
  params.ownerUserTel = e.adminContactTel || ''

  // 清空任务列表和网点数据
  inspectionTaskList.value = []
  OrgTreeData.value = []

  // 清空网点选择器显示
  if (FormOrgPicker.value) {
    FormOrgPicker.value.showLabel = ''
  }

  // 清空地址信息
  if (areaPickerRef.value) {
    params.area = []
    params.address = {}
  }

  // 获取巡检任务列表
  getInspectionTaskList()
}

// 获取巡检任务列表
const getInspectionTaskList = async () => {
  try {
    const res = await httpPost('/drsp_elf/maintain/plan/list', {
      providerId: params.providerId,
      includeChildAll: false,
      status: 1,
    })
    if (res.code === 0) {
      const taskList = res.data?.result || []
      inspectionTaskList.value = taskList.map((v: any) => ({
        value: v.id,
        label: v.taskName,
        ...v,
      }))
    }
  } catch (error) {
    console.error('获取巡检任务列表失败:', error)
  }
}

// 任务切换事件
const taskChange = (taskId: string) => {
  // 清空地址信息
  if (areaPickerRef.value) {
    params.area = []
    params.address = {}
  }

  const selectedTask = inspectionTaskList.value.find((item: any) => item.value === taskId)
  if (selectedTask) {
    // 保留必要的字段，清空其他字段
    const { providerId, ownerUserName, ownerUserTel, maintainPlanId } = params
    Object.assign(params, {
      providerId,
      ownerUserName,
      ownerUserTel,
      maintainPlanId,
      sCustomerId: '',
      ...selectedTask,
    })

    // 设置巡检起止日期
    params.planTime = `${timeFormat(selectedTask.startTime, 'YYYY-MM-DD')}-${timeFormat(
      selectedTask.endTime,
      'YYYY-MM-DD',
    )}`

    // 获取网点树数据
    getOrgTreeData(selectedTask.id)
  }
}

// 获取服务商树数据
const getProviderChildTree = async () => {
  try {
    const res = await httpGet('/drsp_elf/provider/child_tree')
    if (res.code === 0) {
      orgTree.value = res.data?.result || []
    }
  } catch (error) {
    console.error('获取服务商树数据失败:', error)
  }
}

// 获取网点树数据
const getOrgTreeData = async (maintainPlanId: string) => {
  try {
    const res = await httpGet('/drsp_elf/maintain/plan/customer/tree', { maintainPlanId })
    if (res.code === 0) {
      OrgTreeData.value = handleTreeData(res.data?.result || [])
    }
  } catch (error) {
    console.error('获取网点树数据失败:', error)
  }
}

// 处理树数据，设置禁用状态
const handleTreeData = (tree: any[]) => {
  tree.forEach((v: any) => {
    if (v.syncStatus === false || v.published === true) {
      v.disabled = true
    }
    if (v.children && v.children.length) {
      handleTreeData(v.children)
    }
  })
  return tree
}

// 网点切换事件
const changeOrg = async (e: any) => {
  console.log('网点切换:', e)
  params.tenantId = ''
  params.customerName = e.name
  params.sCustomerId = e.id
  params.areaId = e.area
  params.cityId = e.city
  params.provinceId = e.province
  params.contact = e.contact
  params.contactTel = e.contactTel
  params.pointInfo = e.pointInfo

  if (e.pointInfo) {
    params.detailAddress = e.address ? e.address.replace(/\$/g, '') : ''
  }

  params.deviceTypeId = ''
  params.sceneId = ''

  // 设置地图
  setMap(e.address)

  // 获取机构配置信息
  try {
    const res = await httpGet('/drsp_operation/org/config/info/list', { orgId: e.id })
    if (res.code === 0) {
      params.properties = res.data || []
    }
  } catch (error) {
    console.error('获取机构配置信息失败:', error)
  }
}

// 地图选择器设置
const setMap = (address: string) => {
  const areaName = address ? address.split('$') : []
  areaName.pop() // 移除最后一个空元素

  setTimeout(() => {
    // 设置区域选择器
    if (areaPickerRef.value && areaName.length > 0) {
      // 这里需要根据实际的区域选择器API来设置
      // areaPickerRef.value.areaPopOnConfirm(areaName)
    }

    // 设置详细地址
    params.address = {
      address: params.detailAddress,
    }
  }, 500)
}

// 从区域值获取区域编码
const getAreaCodeFromAreaValue = (areaValue: any[]) => {
  if (areaValue && areaValue.length >= 3) {
    // 返回区县级别的编码
    return areaValue[2]
  }
  return ''
}

// 从区域值获取区域列表（模拟原页面的areaList格式）
const getAreaListFromAreaValue = (areaValue: any[]) => {
  console.log('getAreaListFromAreaValue', params, areaValue)
  return params?.areaName || ''
}

// 提交表单
const onSubmit = async () => {
  if (submitting.value) return

  console.log('提交表单', params)

  try {
    // 表单验证
    await formRef.value?.validate()

    // 检查必填项
    if (!params.sCustomerId) {
      uni.showToast({
        title: '网点信息为空',
        icon: 'none',
      })
      return
    }

    submitting.value = true

    const submitParams = {
      ...params,
      customerIds: [params.sCustomerId],
      address: params?.address?.address || params?.address || '',
    }

    console.log('submitParams', submitParams)

    const res = await httpPost('/drsp_elf/inspect/order/create', submitParams)

    if (res.code === 0) {
      uni.showToast({
        title: '巡检单提交成功',
        icon: 'success',
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: res.message || '提交失败',
        icon: 'none',
      })
    }
  } catch (error: any) {
    console.error('提交失败:', error)
    uni.showToast({
      title: error.message || '提交失败',
      icon: 'none',
    })
  } finally {
    submitting.value = false
  }
}

// 生命周期
onMounted(() => {
  // 获取服务商树数据
  getProviderChildTree()

  // 获取路由参数
  const options = getCurrentPageOptions()
  console.log('路由参数:', options)

  // 设置默认用户信息
  if (userInfo.value.orgId) {
    // 可以在这里设置默认的服务站点信息
    console.log('用户信息:', userInfo.value)
  }
})
</script>

<style lang="scss" scoped>
.repair {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding-top: 20rpx;
  padding-bottom: 200rpx;

  :deep(.uv-form) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

.cardBox {
  padding: 0;
  margin: 0;
  padding: 20rpx 32rpx 40rpx;
  flex: 1;
  overflow-y: auto;
  background-color: transparent;
  border-radius: 20rpx;
}

.content {
  background-color: #fff;
  margin-bottom: 40rpx;
  border-radius: 20rpx;
  overflow: hidden;
}

.content-title {
  font-size: 32rpx;
  font-family: PingFangSC-Bold;
  position: relative;
  padding: 40rpx 32rpx 20rpx;
  padding-left: 52rpx;
  font-weight: bold;

  &::before {
    content: '';
    position: absolute;
    left: 32rpx;
    top: 46rpx;
    width: 4rpx;
    height: 32rpx;
    background-color: #007aff;
  }
}

.bottom-btn {
  width: 100%;
  background-color: #fff;
  height: 144rpx;
  padding: 30rpx;
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 10;
}

.time-picker-container {
  background-color: #fff;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  padding: 20rpx 0;
}

.time-picker-header {
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #eee;
  font-size: 32rpx;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

// 深度选择器样式
:deep(.uv-form-item__label) {
  color: #666;
  font-size: 28rpx;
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
  padding: 0rpx 32rpx 0 40rpx;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}
</style>
