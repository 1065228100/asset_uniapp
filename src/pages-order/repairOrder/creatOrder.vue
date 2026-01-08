<!-- 报修工单创建页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '创建报修工单',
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
        <!-- 网点信息 -->
        <view class="content">
          <view class="content-title">网点信息</view>

          <!-- 报修网点 -->
          <FormOrgPicker
            ref="FormOrgPickerRef"
            v-model="params.customerId"
            :id="params.customerId"
            label="报修网点"
            prop="customerId"
            :isRequired="true"
            :data="treeData"
            :defaultExpand="!!params.customerId"
            disabledFiled="disable"
            defaultTitle="报修网点"
            placeholder="请输入网点名称模糊查询"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="changeOrg"
          />

          <!-- 报修人 -->
          <FormInput
            v-model="params.contact"
            label="报修人"
            prop="contact"
            :isRequired="true"
            :maxlength="20"
            placeholder="请输入报修人"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 报修电话 -->
          <FormInput
            v-model="params.contactTel"
            label="报修电话"
            prop="contactTel"
            :isRequired="true"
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

        <!-- 工单信息 -->
        <view class="content">
          <view class="content-title">工单信息</view>

          <!-- 服务场景 -->
          <FormSelect
            v-model="params.sceneId"
            label="服务场景"
            prop="sceneId"
            :isRequired="true"
            :options="serviceSceneList"
            placeholder="请选择服务场景"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="chanServiceScene"
          />

          <!-- 设备类型 -->
          <FormSelect
            v-model="params.deviceTypeId"
            label="设备类型"
            prop="deviceTypeId"
            :isRequired="true"
            :options="deviceTypeList"
            placeholder="请选择设备类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="deviceChange"
          />

          <!-- 故障类型 -->
          <FormSelect
            v-model="params.faultTypeId"
            label="故障类型"
            prop="faultTypeId"
            :isRequired="true"
            :options="faultTypeList"
            placeholder="请选择故障类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 设备名称 -->
          <FormInput
            v-model="params.deviceAliasName"
            label="设备名称"
            prop="deviceAliasName"
            :isRequired="false"
            :maxlength="50"
            placeholder="请输入设备名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 故障描述 -->
          <FormTextarea
            v-model="params.description"
            label="故障描述"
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

          <!-- 故障图片 -->
          <ImageUpload
            v-model="params.faultImgList"
            label="故障图片"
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

          <!-- 预约上门时间 -->
          <DatePicker
            v-model="params.visitTime"
            label="预约上门时间"
            prop="visitTime"
            :isRequired="false"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            mode="datetime"
            format="yyyy-MM-dd hh:mm"
            placeholder="请选择预约上门时间"
          />
        </view>

        <!-- 站点信息 -->
        <view class="content">
          <view class="content-title">站点信息</view>

          <!-- 服务站点 -->
          <FormOrgPicker
            ref="formPickerProvider"
            v-model="params.providerId"
            :id="params.providerId"
            label="服务站点"
            prop="providerId"
            :isRequired="true"
            :data="orgTree"
            :defaultExpand="!!params.providerId"
            disabledFiled="disable"
            defaultTitle="选择服务商"
            placeholder="请输入网点名称模糊查询"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="getPopupProvider"
          />

          <!-- 站点负责人 -->
          <FormInput
            v-model="params.adminName"
            label="站点负责人"
            prop="adminName"
            :isRequired="true"
            :maxlength="20"
            placeholder="请输入站点负责人"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
          />
        </view>
        <!-- 新增添加绩效预览 -->
        <PerformanceInfo
          orderType="1"
          ref="performanceInfoRef"
          :hasPerformance="hasPerformance"
          :hasQuantitativePerformance="hasQuantitativePerformance"
          @changePerformanceContents="changePerformanceContents"
          @changeQuantitativePerformanceContents="changeQuantitativePerformanceContents"
        />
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
import PerformanceInfo from '@/pages-order/repairOrder/components/PerformanceInfo.vue'
// 导入组件 - 根据任务要求，import路径引入错误不用修复
import FormInput from '@/components/form/formInput.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormSelect from '@/components/form/select.vue'
import DatePicker from '@/components/form/datePicker.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import AreaPicker from '@/components/form/areaPicker.vue'
import AmapPicker from '@/components/form/amapPicker.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import { httpGet, httpPost } from '@/utils/http'
import { OrderPriorityLevelList } from '@/utils/enums'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'

// 响应式数据
const formRef = ref()
const FormOrgPickerRef = ref()
const formPickerProvider = ref()
const areaPickerRef = ref()
const amapPickerRef = ref()
const submitting = ref(false)
const performanceInfoRef = ref()

// 其他数据
const deviceTypeList = ref([])
const faultTypeList = ref([])
const serviceSceneList = ref([])
const treeData = ref([])
const orgTree = ref([])
const orgObj = ref({})
const providerId = ref('')
// 模块配置列表
const configList = ref([])
const performanceContents = ref([]) // 工作内容
const quantitativePerformanceContents = ref([]) // 量化绩效内容

// 表单参数
const params = reactive({
  areaId: '',
  customerId: '',
  deviceTypeId: '',
  faultTypeId: '',
  description: '',
  deviceAliasName: '', // 设备名称
  priorityLevel: 'NORMAL',
  faultImgList: [],
  contact: '',
  contactTel: '',
  detailAddress: '',
  visitTime: '' as string | number,
  tenantId: '',
  popupProvider: {}, // 服务商信息
  adminName: '', // 服务站负责人
  providerId: '', // 服务站id
  sceneId: '', // 服务场景id
  sceneName: '', // 服务场景名称
  ownerUserName: '', // 站点负责人姓名
  ownerUserTel: '', // 站点负责人电话
  pointInfo: {}, // 经纬度
  address: {}, // 地图选择的地址信息对象
  areaName: '',
  provinceId: '',
  cityId: '',
  area: [], // 区域选择值

  // 新增绩效预览
  performanceContents: [], // 工作内容
  quantitativePerformanceContents: [], // 量化绩效内容
})

// 表单验证规则
const rules = reactive({
  customerId: [{ required: true, message: '请选择报修网点' }],
  sceneId: [{ required: true, message: '请选择服务场景' }],
  deviceTypeId: [{ required: true, message: '请选择设备类型' }],
  faultTypeId: [{ required: true, message: '请选择故障类型' }],
  priorityLevel: [{ required: true, message: '请选择优先级' }],
  contact: [{ required: true, message: '请输入报修人' }],
  areaId: [{ required: true, message: '请选择工作地址' }],
  providerId: [{ required: true, message: '请选择服务站点' }],
  adminName: [{ required: true, message: '请输入站点负责人' }],
  contactTel: [
    { required: true, message: '请输入报修电话' },
    {
      pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/,
      message: '报修电话格式不正确',
      trigger: 'blur',
    },
  ],
})

// 计算属性
const userInfo = computed(() => {
  const userStore = useUserStore()
  return userStore.userInfo
})
// 计算属性 是否量化绩效
const hasQuantitativePerformance = computed(() => {
  return configList.value.includes('QUANTITATIVE_PERFORMANCE')
})
//  是否包含绩效
const hasPerformance = computed(() => {
  return configList.value.includes('PERFORMANCE')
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
  // console.log('地址变化:', value, allInfo, params)
}

// 地图变化
const onMapChange = (value: any) => {
  // console.log('地图变化:', value)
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

// 网点切换
const changeOrg = (e: any) => {
  params.tenantId = ''
  params.customerId = e.id
  params.areaId = e.area
  params.cityId = e.city
  params.provinceId = e.province
  params.contact = e.contact
  params.contactTel = e.contactTel
  params.detailAddress = e.address ? e.address.replace(/\$/g, '') : ''
  params.deviceTypeId = ''
  params.sceneId = ''
  // 地图
  setMap(e.address, e) // 传递完整的 e 对象作为 foundNode 参数
  getServiceProviderList(e.id)

  params.providerId = e.providerId // 选中网点关联站点信息和站点负责人
  providerConfigModuleInfo(e.providerId)
  if (performanceInfoRef && performanceInfoRef.value) {
    performanceInfoRef.value.cleatPerformance()
  }
  console.log('清空绩效内容')
}

// 时间格式化工具函数
const formatter = (type: string, val: string) => {
  if (type === 'year') return val + '年'
  if (type === 'month') return val + '月'
  if (type === 'day') return val + '日'
  if (type === 'hour') return val + '时'
  if (type === 'minute') return val + '分'
  return val
}

// 获取服务商信息
const getPopupProvider = (e: any) => {
  // console.log('选择服务商:', e)
  providerId.value = e.id
  params.popupProvider = e
  params.providerId = e.id
  params.adminName = e.adminName
  params.ownerUserName = e.adminName || ''
  params.ownerUserTel = e.adminContactTel || ''
  // 获取模块配置信息
  //  清空绩效内容

  if (performanceInfoRef && performanceInfoRef.value) {
    performanceInfoRef.value.cleatPerformance()
  }
  console.log('清空绩效内容')
  providerConfigModuleInfo(e.id)
}
// 获取模块配置信息
const providerConfigModuleInfo = async (providerId: string) => {
  try {
    if (!providerId) return

    const {
      data: { result },
    } = await httpGet('/drsp_elf/provider/config/module/list', {
      providerId: providerId,
    })
    // provider/config/module/list
    configList.value = result
  } catch (error) {
    console.error('获取模块配置失败:', error)
  }
}
// 获取树数据
const getTreeData = async () => {
  try {
    const res = await httpGet('/drsp_elf/customer/ext/tree', { includeChildAll: true })
    if (res.code === 0) {
      treeData.value = res.data?.result || []
    }
  } catch (error) {
    console.error('获取机构树数据失败:', error)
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

// 获取服务商信息
const getServiceProviderList = async (orgId: string) => {
  try {
    const res = await httpPost('/drsp_elf/serviceScene/list/by/provider', {
      orgId: orgId || userInfo.value.orgId,
    })
    if (res.code === 0 && res.data && res.data.length) {
      serviceSceneList.value = res.data.map((v: any) => ({
        value: v.id,
        label: v.sceneName,
      }))
      params.deviceTypeId = ''
      params.faultTypeId = ''
      deviceTypeList.value = []
      faultTypeList.value = []
      // 找到label=通用，并选择通用
      const ind = serviceSceneList.value.findIndex((v: any) => v.value === '10000')
      if (ind !== -1) {
        params.sceneId = serviceSceneList.value[ind].value
        chanServiceScene()
      }
    }
  } catch (error) {
    console.error('获取服务商信息失败:', error)
  }
}

// 选择服务场景请求设备下拉列表
const chanServiceScene = () => {
  params.deviceTypeId = ''
  params.faultTypeId = ''
  deviceTypeList.value = []
  faultTypeList.value = []
  getDeviceTypeList()
}

// 获取设备类型列表
const getDeviceTypeList = async () => {
  try {
    const res = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: params.sceneId,
      type: 1, //查询类型，【1-设备类型，2-故障类型】
    })
    if (res.code === 0) {
      deviceTypeList.value = res.data.map((item: any) => ({
        value: item.id,
        label: item.name,
      }))
    }
  } catch (error) {
    console.error('获取设备类型失败:', error)
  }
}

// 根据设备类型选择获取故障类型列表
const getFaultTypeList = async () => {
  try {
    const res = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: params.sceneId,
      pid: params.deviceTypeId,
      type: 2, //查询类型，【1-设备类型，2-故障类型】
    })
    if (res.code === 0) {
      faultTypeList.value = res.data.map((item: any) => ({
        value: item.id,
        label: item.name,
      }))
    }
  } catch (error) {
    console.error('获取故障类型失败:', error)
  }
}

// 设备类型更改事件
const deviceChange = () => {
  params.faultTypeId = ''
  getFaultTypeList()
}

// 根据id筛选树中的节点数据
const findNodeInTree = (tree: any, targetId: string): any => {
  if (tree.id === targetId) return tree
  if (Array.isArray(tree.children) && tree.children.length > 0) {
    for (const child of tree.children) {
      const foundNode = findNodeInTree(child, targetId)
      if (foundNode !== undefined) return foundNode
    }
  }
  return undefined
}

// 地图选择器设置
const setMap = (address: string, foundNode?: any) => {
  params.detailAddress = address ? address.replace(/\$/g, '') : ''
  // console.log('setMap', address, foundNode)

  // 延时设置，确保组件已经渲染完成
  setTimeout(() => {
    // 直接使用foundNode中的省市区ID
    if (foundNode && foundNode.province && foundNode.city && foundNode.area) {
      const areaIds = [Number(foundNode.province), Number(foundNode.city), Number(foundNode.area)]
      params.area = areaIds
    }

    // 设置地图组件的地址和经纬度
    const pointInfo = params.pointInfo as any
    const mapData = {
      address: params.detailAddress,
      // 如果有经纬度信息，转换格式并传递
      ...(pointInfo?.location && {
        location: {
          longitude: pointInfo.location.lng,
          latitude: pointInfo.location.lat,
        },
      }),
    }

    params.address = mapData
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
  // console.log('getAreaListFromAreaValue', params, areaValue)
  return params?.areaName || ''
}

// 提交表单
const onSubmit = async () => {
  if (submitting.value) return

  console.log('提交表单', params)

  try {
    // 表单验证
    await formRef.value?.validate()

    submitting.value = true

    const submitParams = { ...params }
    let faultImgList = submitParams.faultImgList.map((item: any) => item.url)
    submitParams.visitTime = timeFormat(submitParams.visitTime)
    submitParams.providerId = providerId.value
    submitParams.ownerUserName = (submitParams.popupProvider as any)?.adminName || ''
    submitParams.ownerUserTel = (submitParams.popupProvider as any)?.adminContactTel || ''
    submitParams.faultImgList = faultImgList || []
    submitParams.address = submitParams?.address?.address || submitParams?.address || ''

    delete (submitParams as any).popupProvider
    const result = serviceSceneList.value.find((item: any) => item.value === params.sceneId)
    submitParams.sceneName = result?.label || ''

    // 添加绩效信息
    if (hasPerformance.value) {
      submitParams.performanceContents = performanceContents.value || []
    }
    if (hasQuantitativePerformance.value) {
      submitParams.quantitativePerformanceContents = quantitativePerformanceContents.value || []
    }
    // console.log('111submitParams', submitParams)
    // return
    const res = await httpPost('/drsp_elf/repair/order/create', submitParams)

    if (res.code === 0) {
      uni.showToast({
        title: '报修提交成功',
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
// 非量化绩效改变
const changePerformanceContents = (result: Array<any>) => {
  performanceContents.value = result // 直接赋值，不访问 .values 属性
  console.log('111非量化绩效改变', performanceContents)
}
// 非量化绩效改变
const changeQuantitativePerformanceContents = (result: Array<any>) => {
  quantitativePerformanceContents.value = result // 直接赋值，不访问 .values 属性
  console.log('111量化绩效改变', quantitativePerformanceContents)
}
// 生命周期
onMounted(() => {
  getTreeData()
  getProviderChildTree()

  // 获取路由参数
  const options = getCurrentPageOptions()
  // console.log('路由参数:', options)

  // 设置默认时间（3小时后）
  const d = new Date()
  d.setTime(d.getTime() + 3 * 60 * 60 * 1000) // 3 hours in milliseconds
  params.visitTime = d.getTime() // 转换为时间戳

  // 获取用户信息并设置默认值
  if (userInfo.value.orgId) {
    getServiceProviderList(userInfo.value.orgId)
    orgObj.value = userInfo.value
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
