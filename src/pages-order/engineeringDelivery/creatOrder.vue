<!-- 工程交付-创建工单 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '创建工单',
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
        <!-- 服务站点 -->
        <view class="content">
          <view class="content-title">服务站点</view>

          <!-- 配合从工程项目详情进入的新建工单 -->
          <FormInput
            v-show="projectId"
            v-model="popupProvider.name"
            label="服务站点"
            :isRequired="true"
            :readonly="true"
            placeholder="--"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 服务站点选择 -->
          <FormOrgPicker
            v-show="!projectId"
            ref="FormPickerProvider"
            v-model="params.providerId"
            :id="params.providerId"
            label="服务站点"
            prop="providerId"
            :isRequired="true"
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

          <FormInput
            v-model="params.ownerUserName"
            label="站点负责人"
            :isRequired="false"
            :readonly="true"
            placeholder="--"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
          />
        </view>

        <!-- 工程信息 -->
        <view class="content">
          <view class="content-title">工程信息</view>

          <!-- 配合从工程项目详情进入的新建工单 -->
          <FormInput
            v-show="projectId"
            v-model="params.projectName"
            label="工程名称"
            :isRequired="true"
            :readonly="true"
            placeholder="--"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 工程名称选择 -->
          <FormSelect
            v-show="!projectId"
            v-model="params.projectId"
            label="工程名称"
            prop="projectId"
            :isRequired="true"
            :options="projectList"
            placeholder="请选择工程名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onProjectChange"
          />

          <FormInput
            v-model="params.projectTypeName"
            label="工程类型"
            :isRequired="false"
            :readonly="true"
            placeholder="--"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.projectOwnerUserNames"
            label="工程负责人"
            :isRequired="false"
            :readonly="true"
            placeholder="--"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
          />
        </view>

        <!-- 工单信息 -->
        <view class="content">
          <view class="content-title">工单信息</view>

          <!-- 工程阶段 -->
          <FormSelect
            v-model="params.stageId"
            label="工程阶段"
            prop="stageId"
            :isRequired="true"
            :options="stageTypeList"
            placeholder="请选择工程阶段"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onStageChange"
          />

          <!-- 工程事项 -->
          <FormSelect
            v-model="params.taskTypeId"
            label="工程事项"
            prop="taskTypeId"
            :isRequired="true"
            :options="matterTypeList"
            placeholder="请选择工程事项"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 预约上门时间 -->
          <DatePicker
            v-model="params.visitTime"
            label="预约上门时间"
            prop="visitTime"
            :isRequired="true"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            mode="datetime"
            format="yyyy-MM-dd hh:mm"
            placeholder="请选择预约上门时间"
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
            <uv-radio-group v-model="params.priorityLevel" placement="row">
              <uv-radio
                v-for="item in OrderPriorityLevelList"
                :key="item.key"
                :name="item.key"
                :label="item.label"
                size="18"
              />
            </uv-radio-group>
          </uv-form-item>

          <!-- 描述 -->
          <FormTextarea
            v-model="params.description"
            label="描述"
            prop="description"
            labelPosition="top"
            :maxlength="120"
            placeholder="请输入相关描述"
            :border="'none'"
            :borderBottom="true"
            inputAlign="left"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 图片 -->
          <ImageUpload
            v-model="params.imgList"
            label="图片"
            labelPosition="top"
            :maxCount="9"
            :borderBottom="true"
            yPadding="20rpx"
          />
        </view>

        <!-- 网点信息 -->
        <view class="content">
          <view class="content-title">网点信息</view>

          <FormInput
            v-model="params.customerName"
            label="网点名称"
            :isRequired="true"
            :readonly="true"
            placeholder="请选择网点名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.contact"
            label="联系人"
            prop="contact"
            :isRequired="true"
            :maxlength="20"
            placeholder="请输入联系人"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.contactTel"
            label="联系人电话"
            prop="contactTel"
            :isRequired="true"
            :maxlength="20"
            placeholder="请输入联系人电话"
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
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
            :areaCode="getAreaCodeFromAreaValue(params.area)"
            :areaList="getAreaListFromAreaValue(params.area)"
            :stationInfo="getStationInfo()"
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
import { onLoad } from '@dcloudio/uni-app'
import { timeFormat } from '@/utils/index'

// 导入组件 - 根据任务要求，import路径引入错误不用修复
import FormInput from '@/components/form/formInput.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormSelect from '@/components/form/select.vue'
import DatePicker from '@/components/form/datePicker.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import AreaPicker from '@/components/form/areaPicker.vue'
import AmapPicker from '@/components/form/amapPicker.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 优先级列表
const OrderPriorityLevelList = [
  { key: 'NORMAL', label: '一般' },
  { key: 'HIGH', label: '重要' },
  { key: 'URGENT', label: '紧急' },
]

// 响应式数据
const formRef = ref()
const FormPickerProvider = ref()
const areaPickerRef = ref()
const amapPickerRef = ref()
const submitting = ref(false)

// 表单参数
const params = reactive({
  providerId: '', // 服务站id
  projectId: '', // 工程id
  customerId: '',
  visitTime: '',
  priorityLevel: 'NORMAL',
  imgList: [],
  pointInfo: {},
  contact: '',
  contactTel: '',
  description: '',
  stageId: '',
  taskTypeId: '',
  projectName: '',
  projectTypeName: '',
  projectOwnerUserNames: '',
  customerName: '',
  ownerUserName: '',
  ownerUserTel: '',
  address: '', // 详细地址
  area: [], // 区域选择值 [provinceId, cityId, areaId]
  areaName: '', // 区域名称
  areaObj: {} as any,
  provinceId: '',
  cityId: '',
  areaId: '',
})

// 其他数据
const projectList = ref([]) // 工程列表
const popupProvider = ref({}) // 机构内信息
const matterTypeList = ref([]) // 事项单列表
const stageTypeList = ref([]) // 工单阶段列表
const isFirstLoad = ref(false) // 是否首次加载

// 计算属性
const projectId = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.projectId
})

// 表单验证规则
const rules = reactive({
  providerId: [{ required: true, message: '' }],
  projectId: [{ required: true, message: '' }],
  stageId: [{ required: true, message: '' }],
  taskTypeId: [{ required: true, message: '' }],
  visitTime: [{ required: true, message: '' }],
  priorityLevel: [{ required: true, message: '' }],
  customerName: [{ required: true, message: '' }],
  contact: [
    { required: true, message: '' },
    {
      pattern: /.{2,}/,
      message: '联系人必须在2-30个字符之间',
      trigger: 'blur',
    },
  ],
  contactTel: [
    { required: true, message: '' },
    {
      pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/,
      message: '联系人电话格式不正确',
      trigger: 'blur',
    },
  ],
  area: [{ required: true, message: '' }],
  address: [{ required: true, message: '' }],
  // description: [{ required: true, message: '' }],
})

// 获取路由参数
const getCurrentPageOptions = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  return (currentPage as any)?.options || {}
}

// 1.1 切换事件 - 服务站切换事件
const getPopupProvider = (e: any) => {
  popupProvider.value = e
  params.providerId = e.id
  params.ownerUserName = e.adminName
  params.ownerUserTel = e.adminContactTel
  projectList.value = []
  getProjectList()
}

// 设置访问时间默认推后3h
const setvisitTime = () => {
  const d = new Date()
  const time = d.getTime() + 3 * 60 * 60 * 1000 // 3 hours in milliseconds
  params.visitTime = time
}

// 获取工程阶段列表
const getStageTypeList = async () => {
  params.stageId = ''
  params.taskTypeId = ''
  stageTypeList.value = []
  matterTypeList.value = []

  try {
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/list', {
      projectId: params.projectId,
    })
    const stageTypeListData = data || []
    stageTypeListData.forEach((v: any) => {
      v.key = v.stageId
      v.label = v.stageName
      v.value = v.stageId
    })
    stageTypeList.value = stageTypeListData
  } catch (error) {
    console.error('获取工程阶段列表失败:', error)
  }
}

// 工程阶段变化事件处理
const onStageChange = (e: any) => {
  console.log('工程阶段变化:', e)
  const stageId = e.value
  if (stageId) {
    getMatterTypeList(stageId)
  }
}

// 获取工程事项列表
const getMatterTypeList = async (stageId: string) => {
  console.log('获取事项列表参数:', params)
  params.taskTypeId = ''

  try {
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/task/list', {
      stageId,
      projectId: params.projectId,
    })
    const matterTypeListData = data || []
    matterTypeListData.forEach((v: any) => {
      v.key = v.taskTypeId
      v.label = v.taskTypeName
      v.value = v.taskTypeId
    })
    matterTypeList.value = matterTypeListData
  } catch (error) {
    console.error('获取工程事项列表失败:', error)
  }
}

// 1.2 获取事项工程列表
const getProjectList = async () => {
  try {
    const { data } = await httpPost('/drsp_elf/engineering/project/list', {
      providerId: params.providerId,
      status: 'UNDER_CONSTRUCTION',
      includeChildAll: !!projectId.value,
    })

    params.projectTypeName = ''
    params.projectOwnerUserNames = ''
    params.stageId = ''
    params.taskTypeId = ''
    params.customerName = ''
    params.contact = ''
    params.contactTel = ''
    params.area = []
    params.areaName = ''
    params.address = ''
    params.pointInfo = {}

    const projectListData = data.result || []
    projectListData.forEach((v: any) => {
      v.label = v.name
      v.key = v.id
      v.value = v.id
    })
    projectList.value = projectListData

    // projectId存在值，代表从工程项目详情进入的新建工单
    if (projectId.value) {
      taskChange(projectId.value)
    }
  } catch (error) {
    console.error('获取工程列表失败:', error)
  }
}

// 工程项目变化事件处理
const onProjectChange = (e: any) => {
  console.log('工程项目变化:', e)
  const projectId = e.value
  if (projectId) {
    taskChange(projectId)
  }
}

// 1.2 切换事件 - 工程项目改变时
const taskChange = async (e: any) => {
  params.projectId = e
  const item = projectList.value.find((i: any) => i.key === e)
  console.log('item', item)

  if (!item) return

  const {
    projectTypeName,
    name,
    projectTypeId,
    projectOwnerUserNames,
    customerId,
    customerName,
    contact,
    contactTel,
  } = item

  try {
    const { data } = await httpGet('/drsp_elf/customer/info', { id: item.customerId })

    // 省市区赋值
    const areaName = data.address.split('$')
    areaName.pop()
    params.areaName = areaName.join('-')

    Object.assign(params, {
      projectName: name,
      projectTypeName,
      projectTypeId,
      projectOwnerUserNames,
      customerId,
      customerName,
      contact,
      contactTel,
      area: [data?.province, data?.city, data?.area],
    })

    if (data.pointInfo) {
      const pointInfo = JSON.parse(data.pointInfo)
      params.pointInfo = pointInfo
      params.address = pointInfo.fullAddress
    }

    getStageTypeList()
  } catch (error) {
    console.error('获取客户信息失败:', error)
  }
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

// 获取站点信息
const getStationInfo = () => {
  return {
    pointInfo: params.pointInfo,
    name: '工作地址',
  }
}

// 提交表单
const onSubmit = async () => {
  if (submitting.value) return

  console.log('提交表单', params)

  try {
    // 表单验证
    await formRef.value?.validate()

    if (!params.address) {
      uni.showToast({
        title: '工作地址未填写',
        icon: 'none',
      })
      return
    }

    submitting.value = true
    uni.showLoading({
      title: '信息提交中',
    })

    const imgList = params.imgList.map((item: any) => ({
      url: item.url,
    }))

    const submitParams = { ...params, imgList } as any
    submitParams.provinceId = params.areaObj?.provinceId || params.provinceId
    submitParams.cityId = params.areaObj?.cityId || params.cityId
    submitParams.areaId = params.areaObj?.areaId || params.areaId
    submitParams.contactAddress = params.address
    submitParams.address = params?.address?.address || params?.address || ''
    delete submitParams.areaObj
    delete submitParams.projectName
    console.log('提交参数:', submitParams)
    const res = await httpPost('/drsp_elf/engineering/order/create', submitParams)

    if (res.code === 0) {
      uni.hideLoading()
      uni.showToast({
        title: '工程单提交成功',
        icon: 'success',
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.hideLoading()
      uni.showToast({
        title: res.message || '提交失败',
        icon: 'none',
      })
    }
  } catch (error: any) {
    console.error('提交失败:', error)
    uni.hideLoading()
    uni.showToast({
      title: error.message || '提交失败',
      icon: 'none',
    })
  } finally {
    submitting.value = false
  }
}

// 日期选择器格式化函数
const formatter = (type: string, val: string) => {
  if (type === 'year') return val + '年'
  if (type === 'month') return val + '月'
  if (type === 'day') return val + '日'
  if (type === 'hour') return val + '时'
  if (type === 'minute') return val + '分'
  return val
}

// 生命周期
onMounted(() => {
  // 设置默认访问时间
  setvisitTime()

  // 在组件挂载后获取用户信息并设置默认服务站点
  const userStore = useUserStore()
  const storeUserInfo = userStore.userInfo

  if (storeUserInfo.orgId) {
    popupProvider.value = {
      id: storeUserInfo.orgId,
      name: storeUserInfo.orgName,
    }
    params.providerId = storeUserInfo.orgId
    getProjectList()
  }
})

onLoad(() => {
  // 获取路由参数
  const options = getCurrentPageOptions()
  console.log('路由参数:', options)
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

.form-item-placeholder {
  padding: 30rpx 32rpx;
  border-bottom: 1rpx solid #eee;
  color: #999;
  font-size: 28rpx;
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
