<route lang="json5">
{
  style: {
    navigationBarTitleText: '施工登记',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="complete-form">
    <uv-form ref="formRef" :model="params" :rules="rules" @submit="handleClick">
      <view class="content-wrapper">
        <!-- 工程项目选择 -->
        <view class="content-card" style="background-color: #dff0ff">
          <view class="detail-title">工程项目选择</view>

          <!-- 工程名称选择器 -->
          <FormSelect
            :value="params.projectId"
            label="工程名称"
            placeholder="请选择工程名称"
            :options="projectList"
            :isRequired="true"
            prop="projectId"
            @change="taskChange"
            labelPosition="left"
            :border="'none'"
            :borderBottom="true"
            labelWidth="90"
            :customStyle="{ backgroundColor: '#dff0ff' }"
          />

          <!-- 工程信息展示 -->
          <view class="project_content">
            <ItemLine label="工程名称" :content="projectInfo.name" />
            <ItemLine label="工程类型" :content="projectInfo.projectTypeName" />
            <ItemLine label="客户网点" :content="projectInfo.customerName" />
            <PhoneItemLine
              label="联系人"
              :content="projectInfo.contact"
              :phone="projectInfo.contactTel"
            />
            <LocationItemLine
              label="工作地址"
              :content="projectInfo.contactAddress"
              :locationTitle="projectInfo.customerName"
            />
          </view>
        </view>

        <!-- 完工信息 -->
        <view class="content-card">
          <view class="detail-title">完工信息</view>

          <!-- 工程阶段选择器 -->
          <FormSelect
            :value="params.stageId"
            label="工程阶段"
            placeholder="请选择工程阶段"
            :options="stageTypeList"
            :isRequired="true"
            prop="stageId"
            @change="handleStageChange"
            labelPosition="left"
            :border="'none'"
            :borderBottom="true"
            labelWidth="90"
            :readonly="stageTypeList.length === 0"
          />

          <!-- 工程事项选择器 -->
          <FormSelect
            :value="params.taskTypeId"
            label="工程事项"
            placeholder="请选择工程事项"
            :options="matterTypeList"
            :isRequired="true"
            prop="taskTypeId"
            @change="handleTaskTypeChange"
            labelPosition="left"
            :border="'none'"
            :borderBottom="true"
            labelWidth="90"
            :readonly="matterTypeList.length === 0"
          />

          <!-- 上门时间 -->
          <DatePicker
            v-model="params.visitTime"
            label="上门时间"
            prop="visitTime"
            :isRequired="true"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            mode="datetime"
            format="yyyy-MM-dd hh:mm"
            placeholder="请选择上门时间"
          />

          <!-- 处理说明 -->
          <FormTextarea
            v-model="params.finishDescription"
            label="处理说明"
            placeholder="请输入处理说明"
            :maxlength="120"
            :isRequired="true"
            labelPosition="top"
            :border="'none'"
            :borderBottom="true"
            :autoHeight="true"
            :count="true"
            prop="finishDescription"
            yPadding="30rpx"
          />

          <!-- 完工前图片 -->
          <FormBatchUploadFile
            v-model="params.beforeFileUrls"
            label="完工前"
            :maxCount="9"
            labelPosition="top"
            yPadding="30rpx"
            :borderBottom="true"
          />

          <!-- 完工后图片 -->
          <FormBatchUploadFile
            v-model="params.afterFileUrls"
            label="完工后"
            :maxCount="9"
            :isRequired="true"
            labelPosition="top"
            prop="afterFileUrls"
            yPadding="30rpx"
            :borderBottom="true"
          />

          <!-- 凭证图片 -->
          <FormBatchUploadFile
            v-model="params.voucherFileUrls"
            label="凭证图片"
            :maxCount="9"
            labelPosition="top"
            yPadding="30rpx"
          />
        </view>

        <!-- 添加器材信息 -->
        <AddEquipments
          ref="addEquipmentsRef"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig"
        />

        <!-- 参与信息 -->
        <AddParticipation
          ref="addParticipationRef"
          :orderDetail="orderDetail"
          :orderNo="orderNo"
          :moduleConfig="orderDetail.moduleConfig"
          :status="status"
        />

        <!-- 添加交通绩效信息 -->
        <TrafficPerformance
          v-if="trafficPerformanceOrderDetail.moduleConfig?.includes('SUBSIDY')"
          ref="trafficPerformanceRef"
          :orderDetail="trafficPerformanceOrderDetail"
          :signRecordList="signRecordList"
        />
      </view>
    </uv-form>

    <!-- 底部按钮 -->
    <BottomBtn class="bottom-btn" :isShowBack="true" label="签到并登记" @click="handleClick" />
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import { geocodeRegeo } from '@/service/app/map.js'

// 导入组件
import FormSelect from '@/components/form/select.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import DatePicker from '@/components/form/datePicker.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import AddEquipments from '@/pages-order/components/addEquipments/index.vue'
import AddParticipation from '@/pages-order/components/addParticipation.vue'
import TrafficPerformance from '@/pages-order/components/trafficPerformance.vue'

defineOptions({
  name: 'ConstructionRegistration',
})

// 接口定义
interface ProjectInfo {
  id?: string
  name?: string
  projectTypeName?: string
  customerName?: string
  contact?: string
  contactTel?: string
  contactAddress?: string
  orderNo?: string
  [key: string]: any
}

interface StageType {
  stageId: string
  stageName: string
  key?: string
  label?: string
  value?: string
}

interface MatterType {
  taskTypeId: string
  taskTypeName: string
  key?: string
  label?: string
  value?: string
}

interface OrderDetail {
  orderNo?: string
  moduleConfig?: string[]
  [key: string]: any
}

// 响应式数据
const formRef = ref()
const addEquipmentsRef = ref()
const addParticipationRef = ref()
const trafficPerformanceRef = ref()

const orderDetail = ref<OrderDetail>({})
const projectList = ref<ProjectInfo[]>([])
const stageTypeList = ref<StageType[]>([])
const matterTypeList = ref<MatterType[]>([])
const projectInfo = ref<ProjectInfo>({})
const moduleConfig = ref<string[]>([])
const subsidyInfoList = ref<any[]>([])

// 防止重复调用的标志位
const isGettingSubsidyInfo = ref(false)
const isPageReady = ref(false)

const params = reactive({
  orderNo: '',
  projectId: '',
  finishDescription: '',
  beforeFileUrls: [] as any[],
  afterFileUrls: [] as any[],
  voucherFileUrls: [] as any[],
  stageId: '',
  taskTypeId: '',
  visitTime: '' as string | number,
  performance: {} as any,
  settledNeed: undefined as any,
  engineerIds: [] as any[],
  engineerUserNos: [] as any[],
  finishInfo: undefined as any,
})

const rules = reactive({
  projectId: [{ required: true, message: '' }],
  stageId: [{ required: true, message: '' }],
  taskTypeId: [{ required: true, message: '' }],
  visitTime: [{ required: true, message: '' }],
  finishDescription: [{ required: true, message: '' }],
  afterFileUrls: [{ required: true, message: '请上传完工后图片' }],
  engineerUserNos: [{ required: true, message: '' }],
})

// 路由参数
const orderNoParam = ref('')
const status = ref('constructionRegistration')

// 计算属性 - orderNo从projectInfo中获取
const orderNo = computed(() => projectInfo.value.orderNo || orderNoParam.value)

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 是否拥有器材模块权限
const hasEquipments = computed(() => {
  return moduleConfig.value && moduleConfig.value.includes('EQUIPMENT')
})

// 是否拥有信息化器材模块权限
const hasInformatization = computed(() => {
  return moduleConfig.value && moduleConfig.value.includes('INFORMATIZATION')
})

const signRecordList = computed(() => subsidyInfoList.value)

const trafficPerformanceOrderDetail = computed(() => orderDetail.value)

// 生命周期
onLoad((options) => {
  // 在 onLoad 中获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const pageOptions = (currentPage as any)?.options || options || {}

  orderNoParam.value = pageOptions.orderNo || ''
  status.value = pageOptions.status || 'constructionRegistration'
  params.orderNo = orderNoParam.value
})

onMounted(async () => {
  await providerConfigModuleInfo()
  await getProjectList()
  await providerEmployeeParent()
  setvisitTime()

  // 标记页面已准备就绪
  isPageReady.value = true
})

// 方法
// 设置访问时间默认推后3h
const setvisitTime = () => {
  const d = new Date()
  const time = d.getTime() + 3 * 60 * 60 * 1000 // 3 hours in milliseconds
  params.visitTime = time
}

// 获取工程师列表
const providerEmployeeParent = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpGet(`/drsp_elf/provider/employee/parent/${userInfo.orgId}`, {
      id: userInfo.orgId,
    })
    const result = data.result || []
    result.forEach((v: any) => {
      v.id = v.userNo
      v.key = v.userNo
      v.label = v.name
      v.disabled = v.id === userInfo.userId
    })
    if (addParticipationRef.value) {
      addParticipationRef.value.allEngineers = result
      initAddParticipation()
    }
  } catch (error) {
    console.error('获取工程师列表失败:', error)
  }
}

// 获取模块配置信息
const providerConfigModuleInfo = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpGet('/drsp_elf/provider/config/module/list', {
      providerId: userInfo.orgId,
    })
    moduleConfig.value = data.result || []
    orderDetail.value.moduleConfig = moduleConfig.value

    if (addEquipmentsRef.value) {
      addEquipmentsRef.value.initParams({ moduleConfig: moduleConfig.value })
    }
  } catch (error) {
    console.error('获取模块配置失败:', error)
  }
}

// 防止重复调用的标志
const isTaskChanging = ref(false)

// 工程项目变化事件
const taskChange = (e: any) => {
  console.log(
    'taskChange called with:',
    e,
    'type:',
    typeof e,
    'isTaskChanging:',
    isTaskChanging.value,
  )

  // 防止重复调用
  if (isTaskChanging.value) {
    console.log('taskChange 正在执行中，跳过重复调用')
    return
  }

  // 转换为字符串并处理
  const projectId = e && typeof e === 'object' ? e.value || '' : e || ''
  const projectIdStr = String(projectId).trim()
  console.log('projectIdStr:', projectIdStr, 'params.projectId:', params.projectId)

  // 如果是空值，不处理
  if (!projectIdStr || projectIdStr === '') {
    console.log('taskChange 参数无效，跳过处理')
    // 清空相关数据
    stageTypeList.value = []
    matterTypeList.value = []
    params.stageId = ''
    params.taskTypeId = ''
    params.projectId = '' // 同步更新 params.projectId
    return
  }

  // 如果新值与旧值相同，不处理
  if (projectIdStr === params.projectId) {
    console.log('taskChange 新值与旧值相同，跳过处理')
    return
  }

  isTaskChanging.value = true

  try {
    if (Array.isArray(projectList.value)) {
      const project = projectList.value.find((v) => v.id === projectIdStr)
      if (project) {
        projectInfo.value = project
        orderNoParam.value = project.orderNo || ''
        console.log('找到项目信息:', project.name)
      } else {
        console.log('未找到对应的项目信息')
        projectInfo.value = {}
        orderNoParam.value = ''
      }
    }

    // 清空阶段和事项选择
    params.stageId = ''
    params.taskTypeId = ''

    // 手动更新 params.projectId
    params.projectId = projectIdStr

    // 获取阶段列表
    getStageTypeList()

    // 只有在页面准备就绪且有有效的项目信息时才获取补贴信息
    if (isPageReady.value && projectInfo.value.orderNo) {
      getSubsidyInfoWithLocation() // 获取补贴信息
    }
  } finally {
    // 延迟重置标志，避免立即重复调用
    setTimeout(() => {
      isTaskChanging.value = false
    }, 100)
  }
}

// 获取工程阶段列表
const getStageTypeList = async () => {
  try {
    // 检查 projectId 是否有效
    if (!params.projectId || params.projectId.trim() === '') {
      console.log('projectId为空，跳过获取工程阶段列表')
      stageTypeList.value = []
      return
    }

    console.log('获取工程阶段列表，projectId:', params.projectId)
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/list', {
      projectId: params.projectId,
    })
    const stageTypeListTemp = data || []
    stageTypeListTemp.forEach((v: any) => {
      v.key = v.stageId
      v.label = v.stageName
      v.value = v.stageId
    })
    stageTypeList.value = stageTypeListTemp
    console.log('工程阶段列表获取成功，数量:', stageTypeListTemp.length)
  } catch (error) {
    console.error('获取工程阶段列表失败:', error)
    stageTypeList.value = []
  }
}

// 工程阶段变化事件处理
const handleStageChange = (e: any) => {
  console.log('handleStageChange called with:', e, 'type:', typeof e)

  // 转换为字符串并处理
  const stageId = e && typeof e === 'object' ? e.value || '' : e || ''
  const stageIdStr = String(stageId).trim()

  console.log('工程阶段变化，stageId:', stageIdStr, 'params.stageId:', params.stageId)

  // 如果新值与旧值相同，不处理
  if (stageIdStr === params.stageId) {
    console.log('handleStageChange 新值与旧值相同，跳过处理')
    return
  }

  // 清空工程事项选择
  params.taskTypeId = ''

  // 手动更新 params.stageId
  params.stageId = stageIdStr

  // 只有当 stageId 有值时才获取事项列表
  if (stageIdStr && stageIdStr !== '') {
    getMatterTypeList(stageIdStr)
  } else {
    // 如果 stageId 为空，清空事项列表
    matterTypeList.value = []
    console.log('stageId为空，清空工程事项列表')
  }
}

// 工程事项变化事件处理
const handleTaskTypeChange = (e: any) => {
  console.log('handleTaskTypeChange called with:', e, 'type:', typeof e)

  // 转换为字符串并处理
  const taskTypeId = e && typeof e === 'object' ? e.value || '' : e || ''
  const taskTypeIdStr = String(taskTypeId).trim()

  console.log('工程事项变化，taskTypeId:', taskTypeIdStr, 'params.taskTypeId:', params.taskTypeId)

  // 如果新值与旧值相同，不处理
  if (taskTypeIdStr === params.taskTypeId) {
    console.log('handleTaskTypeChange 新值与旧值相同，跳过处理')
    return
  }

  // 手动更新 params.taskTypeId
  params.taskTypeId = taskTypeIdStr
}

// 获取工程事项列表
const getMatterTypeList = async (stageId?: string, taskTypeId?: string) => {
  try {
    // 检查 stageId 和 projectId 是否有效
    const currentStageId = stageId || params.stageId
    const currentProjectId = params.projectId

    if (!currentStageId || currentStageId.trim() === '') {
      console.log('stageId为空，跳过获取工程事项列表')
      matterTypeList.value = []
      params.taskTypeId = ''
      return
    }

    if (!currentProjectId || currentProjectId.trim() === '') {
      console.log('projectId为空，跳过获取工程事项列表')
      matterTypeList.value = []
      params.taskTypeId = ''
      return
    }

    console.log('获取工程事项列表，stageId:', currentStageId, 'projectId:', currentProjectId)
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/task/list', {
      stageId: currentStageId,
      projectId: currentProjectId,
    })
    const matterTypeListTemp = data || []
    matterTypeListTemp.forEach((v: any) => {
      v.key = v.taskTypeId
      v.label = v.taskTypeName
      v.value = v.taskTypeId
    })
    params.taskTypeId = taskTypeId || ''
    matterTypeList.value = matterTypeListTemp
    console.log('工程事项列表获取成功，数量:', matterTypeListTemp.length)
  } catch (error) {
    console.error('获取工程事项列表失败:', error)
    matterTypeList.value = []
    params.taskTypeId = ''
  }
}

// 获取工程列表
const getProjectList = async () => {
  try {
    const userInfo = getUserInfo()
    const { data } = await httpPost('/drsp_elf/engineering/project/list', {
      providerId: userInfo.orgId,
      status: 'UNDER_CONSTRUCTION',
      includeChildAll: false,
    })

    const projectListTemp = data.result || []
    projectListTemp.forEach((v: any) => {
      v.label = v.name
      v.key = v.id
      v.value = v.id
    })
    projectList.value = projectListTemp
  } catch (error) {
    console.error('获取工程列表失败:', error)
  }
}

// 获取补贴信息
const getSubsidyInfoWithLocation = async () => {
  try {
    // 检查页面是否准备就绪
    if (!isPageReady.value) {
      console.log('页面未准备就绪，跳过获取补贴信息')
      return
    }

    // 防止重复调用
    if (isGettingSubsidyInfo.value) {
      console.log('正在获取补贴信息中，跳过重复调用')
      return
    }

    // 检查是否有orderNo，没有则不调用
    if (!projectInfo.value.orderNo) {
      console.log('orderNo为空，跳过获取补贴信息')
      return
    }

    isGettingSubsidyInfo.value = true
    uni.showLoading({ title: '获取补贴信息中...' })
    const locationData = await getWxLocation() // 获取微信位置信息

    if (!locationData || Object.keys(locationData).length === 0) {
      uni.hideLoading()
      console.log('位置信息获取失败，跳过获取补贴信息')
      return
    }

    const { latitude, longitude, pointInfo: signAddress } = locationData

    const { data: pointCheckData } = await httpPost('/drsp_elf/order/point/confirm', {
      latitude,
      longitude,
      pointInfo: signAddress,
      orderNo: projectInfo.value.orderNo,
    }) // 签到

    const userInfo = getUserInfo()
    const { data } = await httpPost('/drsp_elf/performance/subsidy/info_with_location', {
      latitude,
      longitude,
      signAddress,
      providerId: userInfo.orgId,
      userId: userInfo.userId,
      signType: pointCheckData.signType,
      subsidyType: 'DISTANCE',
    }) // 获取补贴信息

    const obj = {
      ...data,
      creatorUserInfo: { ...data, name: data.userName },
      creator: data.userId,
      name: data.userName,
    }
    subsidyInfoList.value = [obj]
    orderDetail.value.performance = []

    if (trafficPerformanceRef.value) {
      trafficPerformanceRef.value.params.trafficRecord = data
      trafficPerformanceRef.value.params.engineerId = data.userId
    }
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('获取补贴信息失败:', error)
    // 不要抛出错误，避免影响其他功能
  } finally {
    isGettingSubsidyInfo.value = false
  }
}

// 添加参与人员
const initAddParticipation = () => {
  const userInfo = getUserInfo()
  orderDetail.value.engineerList = [
    {
      id: userInfo.userId,
      name: userInfo.realName,
      phone: userInfo.phone,
    },
  ]
  if (addParticipationRef.value) {
    addParticipationRef.value.init()
  }
}

// 获取用户的经纬度坐标
const getWxLocation = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    // 在UniApp中使用uni.getLocation
    uni.getLocation({
      type: 'gcj02',
      success: async (res) => {
        const latitude = Number(res.latitude) // 纬度，浮点数，范围为90 ~ -90
        const longitude = Number(res.longitude) // 经度，浮点数，范围为180 ~ -180。
        const locationData: any = {}
        locationData.latitude = latitude
        locationData.longitude = longitude

        try {
          // 调用地理编码API获取地址信息
          const geoRes = await geocodeRegeo(`${longitude},${latitude}`)
          if (geoRes && geoRes.regeocode) {
            locationData.pointInfo = geoRes.regeocode.formatted_address
          }
          resolve(locationData)
        } catch (error) {
          console.error('获取地址信息失败:', error)
          resolve(locationData)
        }
      },
      fail: (res) => {
        console.log('位置获取失败:', res)
        uni.showToast({
          title: '很抱歉，您暂未授权定位',
          icon: 'none',
        })
        // 直接resolve空对象，不要reject，避免循环调用
        resolve({})
      },
    })
  })
}

// 打开签到弹窗
const openSignInDialog = (checkResult: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    const message =
      checkResult === 1
        ? '当前未到达客户地址范围内，是否异地签到？'
        : '当前已到达客户地址范围内，是否本地签到?'
    const confirmButtonText = checkResult === 1 ? '异地签到' : '现场签到'

    uni.showModal({
      title: '提示',
      content: message,
      confirmText: confirmButtonText,
      success: (res) => {
        if (res.confirm) {
          resolve()
        } else {
          reject(new Error('用户取消'))
        }
      },
    })
  })
}

// 表单提交处理
const handleClick = async () => {
  try {
    let submitParams = { ...params }

    // 处理文件URL字段：如果是数组包裹对象，取对象里的url组成数组
    const processFileUrls = (fileUrls: any) => {
      if (!Array.isArray(fileUrls)) return fileUrls
      if (fileUrls.length === 0) return fileUrls

      // 检查第一个元素是否为对象且包含url属性
      if (typeof fileUrls[0] === 'object' && fileUrls[0] !== null && 'url' in fileUrls[0]) {
        return fileUrls.map((item: any) => item.url)
      }

      // 否则直接返回原数组
      return fileUrls
    }

    // 处理文件URL字段
    submitParams.beforeFileUrls = processFileUrls(submitParams.beforeFileUrls)
    submitParams.afterFileUrls = processFileUrls(submitParams.afterFileUrls)
    submitParams.voucherFileUrls = processFileUrls(submitParams.voucherFileUrls)

    // 使用addEquipments内的方法处理器材列表
    const equipmentsParams = await addEquipmentsRef.value?.handleEquipments()
    submitParams = {
      ...submitParams,
      performance: { ...equipmentsParams },
      settledNeed: equipmentsParams?.settledNeed,
    }

    delete submitParams.engineerIds
    // 增加参与人员
    submitParams.engineerUserNos = addParticipationRef.value?.engineerIds || []
    // 删除一些会影响结果的参数
    delete submitParams.finishInfo
    delete submitParams.finishDescription

    // 施工登记
    if (submitParams.engineerUserNos.length === 0) {
      uni.showToast({
        title: '请选择参与人员',
        icon: 'none',
      })
      return
    }

    // 交通补贴
    const trafficParams = await trafficPerformanceRef?.value?.handleTraffic()

    if (status.value === 'constructionRegistration') {
      const userInfo = getUserInfo()
      await orderReach({
        ...projectInfo.value,
        ...submitParams,
        orderNo: projectInfo.value.orderNo,
        providerId: userInfo.orgId,
        finishDescription: params.finishDescription,
        visitTime: timeFormat(params.visitTime, 'YYYY-MM-DD HH:mm'),
        performance: {
          ...submitParams.performance,
          beforeFileUrls: submitParams.beforeFileUrls,
          afterFileUrls: submitParams.afterFileUrls,
          voucherFileUrls: submitParams.voucherFileUrls,
          ...trafficParams, // 添加交通数据
        },
      })
    }
  } catch (error: any) {
    console.log(error)
    if (error.custom) {
      uni.showToast({
        title: error.msg || '操作失败',
        icon: 'none',
      })
    }
  }
}

// 巡检-待到达-确认到达,到达前，必须先check位置是否在订单范围内
const orderReach = async (submitParams: any) => {
  try {
    uni.showLoading({ title: '确认中...' })
    let reachPointInfo = await getWxLocation()

    // 判断reachPointInfo 是否为空对象 如果是 改为null
    if (Object.keys(reachPointInfo).length === 0) {
      reachPointInfo = {}
    }

    const { data } = await httpPost('/drsp_elf/order/point/confirm', {
      ...reachPointInfo,
      orderNo: submitParams.orderNo,
    })

    submitParams = { ...submitParams, ...data }
    uni.hideLoading()

    await openSignInDialog(data.signType)
    uni.showLoading({ title: '签到中...' })

    const res = await httpPost('/drsp_elf/engineering/order/register', {
      ...submitParams,
      reachPointInfo: reachPointInfo.pointInfo || '',
      latitude: reachPointInfo.latitude || '',
      longitude: reachPointInfo.longitude || '',
    })

    uni.hideLoading()

    if (res.code === 0) {
      uni.showToast({
        title: '签到登记成功',
        icon: 'success',
        duration: 1500,
        success: () => {
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        },
      })
    } else {
      uni.showToast({
        title: res.msg || '签到登记失败',
        icon: 'none',
      })
    }
  } catch (error) {
    uni.hideLoading()
    console.error('签到登记失败:', error)
  }
}
</script>

<style lang="scss" scoped>
.complete-form {
  height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
  overflow: hidden;
}

.content-wrapper {
  background-color: #f5f5f5;
  height: calc(100vh - 160rpx); /* 2.1333rem * 75 = 160rpx */
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;

  .content-card {
    padding: 0;
    margin: 32rpx; /* 0.4267rem * 75 = 32rpx */
    padding: 20rpx 40rpx; /* 0.4rem * 75 = 30rpx */
    margin-bottom: 30rpx; /* 0.4rem * 75 = 30rpx */
    background-color: #ffffff;
    border-radius: 16rpx;
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
    color: #000000;
    padding: 20rpx; /* 0.2667rem * 75 = 20rpx */
    // margin: 0 32rpx; /* 0.4267rem * 75 = 32rpx */

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff; /* $theme color */
      width: 8rpx; /* 0.1067rem * 75 = 8rpx */
      height: 40rpx; /* 0.5333rem * 75 = 40rpx */
      border-radius: 4rpx; /* 0.0533rem * 75 = 4rpx */
    }
  }
}

.project_content {
  //   padding: 75rpx 0rpx; /* 10px * 7.5 = 75rpx, 40px * 7.5 = 300rpx */
  background-color: #dff0ff;
}

// 通用样式类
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

.bottom-btn {
  position: fixed;
  bottom: 0;
}
</style>
