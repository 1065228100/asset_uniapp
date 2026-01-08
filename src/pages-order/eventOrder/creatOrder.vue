<!-- 备件-首页 -->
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
        <!-- 事项信息 -->
        <view class="content">
          <view class="content-title">事项信息</view>

          <!-- 事项名称 -->
          <FormInput
            v-model="params.name"
            label="事项名称"
            prop="name"
            :isRequired="true"
            :maxlength="20"
            placeholder="请输入事项名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 事项类型 -->
          <FormSelect
            v-model="params.typeId"
            label="事项类型"
            prop="typeId"
            :isRequired="true"
            :options="matterTypeList"
            placeholder="请选择事项类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onTypeChange"
          />

          <!-- 计划时间 -->
          <DateRange
            v-model="params.timeRange"
            label="计划时间"
            prop="timeRange"
            :isRequired="true"
            placeholder="请选择计划时间"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onDateRangeChange"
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

          <!-- 事项描述 -->
          <FormTextarea
            v-model="params.description"
            label="事项描述"
            labelPosition="top"
            :maxlength="200"
            placeholder="请输入事项描述"
            :border="'none'"
            :borderBottom="true"
            inputAlign="left"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 事项图片 -->
          <ImageUpload
            v-model="params.faultImgList"
            label="事项图片"
            labelPosition="top"
            :maxCount="9"
            :borderBottom="true"
            yPadding="20rpx"
          />

          <!-- 是否客户事项 -->
          <uv-form-item
            label="是否客户事项"
            prop="ischoose"
            :required="true"
            labelPosition="left"
            labelWidth="90"
            :borderBottom="true"
          >
            <uv-radio-group v-model="params.ischoose" placement="row">
              <uv-radio :name="true" label="是" size="18" />
              <uv-radio :name="false" label="否" size="18" />
            </uv-radio-group>
          </uv-form-item>

          <!-- 非客户事项时显示地址选择 -->
          <template v-if="!params.ischoose">
            <AreaPicker
              ref="areaPickerRef"
              v-model="params.area"
              label="事项地址"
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
              :borderBottom="true"
              :areaCode="getAreaCodeFromAreaValue(params.area)"
              :areaList="getAreaListFromAreaValue(params.area)"
              :stationInfo="params.popupProvider"
              @change="onMapChange"
            />
          </template>
        </view>

        <!-- 网点信息 -->
        <view class="content" v-if="params.ischoose">
          <view class="content-title">网点信息</view>

          <!-- 服务网点 -->
          <FormOrgPicker
            ref="formOrgPickerRef"
            v-model="params.customerId"
            label="服务网点"
            prop="customerId"
            :isRequired="true"
            :data="OrgTreeData"
            :defaultExpand="!!params.customerId"
            disabledFiled="disable"
            defaultTitle="服务网点"
            placeholder="请选择服务网点"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="getPopupCustomer"
          />

          <FormInput
            v-model="params.contact"
            label="联系人"
            prop="contact"
            :isRequired="true"
            :maxlength="30"
            placeholder="请输入联系人"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="params.contactTel"
            label="联系电话"
            prop="contactTel"
            :isRequired="true"
            :maxlength="30"
            placeholder="请输入联系电话"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 客户地址选择 -->
          <AreaPicker
            ref="customerAreaPickerRef"
            v-model="params.customerArea"
            label="事项地址"
            prop="customerArea"
            :isRequired="true"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="onCustomerAreaChange"
          />

          <AmapPicker
            ref="customerAmapPickerRef"
            v-model="params.address"
            label=""
            prop="address"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
            :areaCode="getAreaCodeFromAreaValue(params.customerArea)"
            :areaList="getAreaListFromAreaValue(params.customerArea)"
            :stationInfo="getCustomerStationInfo()"
            @change="onCustomerMapChange"
          />
        </view>

        <!-- 服务站点 -->
        <view class="content">
          <view class="content-title">服务站点</view>

          <!-- 服务站点选择 -->
          <FormOrgPicker
            ref="formPickerProvider"
            v-model="params.providerId"
            :id="params.providerId"
            label="服务站点"
            prop="providerId"
            :isRequired="true"
            :defaultExpand="!!params.providerId"
            disabledFiled="disable"
            defaultTitle="服务站点"
            placeholder="请输入服务站点模糊查询"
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
import FormInput from '@/components/form/formInput.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormSelect from '@/components/form/select.vue'
import DateRange from '@/components/form/dateRange.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import AreaPicker from '@/components/form/areaPicker.vue'
import AmapPicker from '@/components/form/amapPicker.vue'
import FormOrgPicker from '@/components/form/orgPicker/index.vue'
import { httpGet, httpPost } from '@/utils/http'
import { OrderPriorityLevelList } from '@/utils/enums'
import { useUserStore } from '@/store/user'

// 响应式数据
const formRef = ref()
const formPickerProvider = ref()
const formOrgPickerRef = ref()
const areaPickerRef = ref()
const customerAreaPickerRef = ref()
const amapPickerRef = ref()
const customerAmapPickerRef = ref()
const submitting = ref(false)
const border = ref('none') // 组件边框样式
// const dateRangeValue = ref({
//   startDate: dayjs().format('YYYY-MM-DD'),
//   endDate: dayjs().format('YYYY-MM-DD'),
// })

// 表单参数
const params = reactive({
  timeRange: {
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().format('YYYY-MM-DD'),
  },
  name: '',
  typeId: '',
  priorityLevel: 'NORMAL',
  description: '',
  faultImgList: [],
  ischoose: false,
  providerId: '', // 服务站id
  customerId: '',
  contact: '',
  contactTel: '',
  ownerUserName: '',
  ownerUserTel: '',
  pointInfo: {}, // 经纬度
  address: {}, // 地图选择的地址信息对象
  areaName: '',
  provinceId: '',
  cityId: '',
  areaId: '',
  startTime: dayjs().format('YYYY-MM-DD'),
  endTime: dayjs().format('YYYY-MM-DD'),
  imgList: [],
  detailAddress: '', // 详细地址
  popupProvider: {}, // 选中的服务商信息
  maintainPlanId: '', // 任务id
  sCustomerId: '', // 客户id
  area: [], // 区域选择值
  customerArea: [], // 客户区域选择值
})

// 表单验证规则
const rules = reactive({
  name: [
    {
      required: true,
      message: '事项名称应在2-30个字符之间',
      validator: (rule: any, value: string) => {
        if (!value || value.length < 2 || value.length > 30) {
          return false
        }
        return true
      },
    },
  ],
  typeId: [{ required: true, message: '请选择事项类型' }],
  priorityLevel: [{ required: true, message: '请选择优先级' }],
  timeRange: [{ required: true, message: '请选择计划时间' }],
  ischoose: [{ required: true, message: '请选择是否客户事项' }],
  customerId: [{ required: true, message: '请选择服务网点' }],
  contact: [
    {
      required: true,
      message: '联系人应在2-30个字符之间',
      validator: (rule: any, value: string) => {
        if (!value || value.length < 2 || value.length > 30) {
          return false
        }
        return true
      },
    },
  ],
  contactTel: [
    {
      required: true,
      message: '请输入有效的座机号码或手机号码',
      validator: (rule: any, value: string) => {
        const telReg = /^(\(\d{3,4}\)|\d{3,4}-|\s)?\d{7,14}$/
        const mobileReg =
          /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/
        return telReg.test(value) || mobileReg.test(value)
      },
    },
  ],
  area: [{ required: true, message: '请完整选择事项地址' }],
  customerArea: [{ required: true, message: '请完整选择事项地址' }],
  providerId: [{ required: true, message: '请选择服务站点' }],
})

// 其他数据
const matterTypeList = ref([])
const OrgTreeData = ref([])
const matterTypeLoaded = ref(false) // 事项类型是否已加载
const clientStations = ref([]) // 服务网点树
const serviceNetworkName = ref('')
const plantTime = ref(`${dayjs().format('YYYY-MM-DD')}~${dayjs().format('YYYY-MM-DD')}`)
const areaName = ref('')
const propsShow = ref(false) // 定位弹窗
const addressValue = ref([]) // 地址信息列表
const inspectionTaskList = ref([]) // 巡检任务列表
const orgTree = ref([]) // 服务商列表
const popupProvider = ref({}) // 机构内信息
const popupCustomer = ref('') // 弹窗内暂选的客户信息

// 计算属性
const areaInfo = computed(() => {
  if (addressValue.value && addressValue.value.length === 3) {
    return addressValue.value[1]
  }
  return null
})

// 获取路由参数
const getCurrentPageOptions = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  return (currentPage as any)?.options || {}
}

// 事项类型变化
const onTypeChange = (value: any) => {
  console.log('事项类型变化:', value)

  // 如果数据还未加载完成，不处理change事件
  if (!matterTypeLoaded.value) {
    console.log('事项类型数据未加载完成，忽略change事件')
    return
  }

  // 防止空值或无效值的重复触发
  const newTypeId = value?.value || value || ''
  if (newTypeId === params.typeId) {
    return
  }

  // 防止空字符串的无意义触发
  if (!newTypeId && !params.typeId) {
    return
  }

  params.typeId = newTypeId
}

// 日期范围变化
const onDateRangeChange = (value: any) => {
  console.log('日期范围变化:', value)
  if (value && value.startDate && value.endDate) {
    chooseTime(value.startDate, value.endDate)
  }
}

// 地址变化
const onAreaChange = (value: any, allInfo: any) => {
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

// 客户地址变化
const onCustomerAreaChange = (value: any, allInfo: any) => {
  Object.assign(params, {
    areaName: allInfo?.branchAddress || '',
    provinceId: allInfo?.province,
    cityId: allInfo?.city,
    areaId: allInfo?.area,
  })
  console.log('客户地址变化:', value, allInfo, params)
}

// 客户地图变化
const onCustomerMapChange = (value: any) => {
  console.log('客户地图变化:', value)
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

// 选择机构通用处理函数
const changeOrg = (e: any) => {
  if (!e.address) return

  const areaName = e.address.split('$')
  areaName.pop()
  params.areaName = areaName.join('-')

  if (e.pointInfo) {
    params.address = {
      address: e.address.split('$').at(-1) || '',
      location: e.pointInfo.location || {},
    }
  }
  params.pointInfo = e.pointInfo || {}
  params.contact = e.contact || ''
  params.contactTel = e.contactTel || ''
  params.provinceId = e.province || ''
  params.cityId = e.city || ''
  params.areaId = e.area || ''
  params.customerId = e.id || ''

  setMap(e.address, e)
}

// 获取客户信息
const getPopupCustomer = (e: any) => {
  console.log('选择客户:', e)

  // 调用通用处理函数
  changeOrg(e)

  // 额外设置客户特有信息
  params.customerId = e.id
  params.pointInfo = e.pointInfo || {}
  params.contact = e.contact || ''
  params.contactTel = e.contactTel || ''

  // 设置服务站点
  if (e.providerId && formPickerProvider.value?.dataList) {
    let foundNode: any
    for (const node of formPickerProvider.value.dataList) {
      foundNode = findNodeInTree(node, e.providerId)
      if (foundNode) break
    }
    if (foundNode) {
      console.log('找到对应服务站点:', foundNode)
      params.providerId = foundNode.id
      params.popupProvider = foundNode
      params.ownerUserName = foundNode.adminName || ''
      params.ownerUserTel = foundNode.adminContactTel || ''
    }
  }

  // 获取权限配置
  getConfigmoduleList()
}

// 获取服务商信息
const getPopupProvider = (e: any) => {
  console.log('选择服务商:', e)
  params.providerId = e.id || ''
  params.ownerUserName = e.adminName || ''
  params.ownerUserTel = e.adminContactTel || ''
  params.popupProvider = e

  // 如果不是客户事项，设置地址信息
  if (!params.ischoose && e.address) {
    const addressParts = e.address.split('$')
    addressParts.pop() // 移除最后一个空元素
    params.areaName = addressParts.join('-')
    params.address = {
      address: e.address.replaceAll('$', ''),
      location: e.pointInfo?.location || {},
    }
    params.pointInfo = e.pointInfo || {}
    params.provinceId = e.province || ''
    params.cityId = e.city || ''
    params.areaId = e.area || ''

    // 设置地图
    if (e.address) {
      setMap(e.address, e)
    }
  }
}

// 获取事项类型列表
const getMatterTypeList = async () => {
  try {
    const res = await httpGet('/drsp_elf/matter/type/list')
    if (res.code === 0) {
      const list = res.data?.result || []
      list.forEach((item: any) => {
        item.value = item.id
        item.label = item.name
      })
      matterTypeList.value = list
      // 数据加载完成后设置状态
      matterTypeLoaded.value = true
    }
  } catch (error) {
    console.error('获取事项类型失败:', error)
    // 即使失败也要设置加载状态，避免一直阻塞
    matterTypeLoaded.value = true
  }
}

// 获取机构树数据
const getTreeData = async () => {
  try {
    // const res = await httpGet('/drsp_elf/provider/my/order/tree', { includeChildAll: true })
    const res = await httpGet('/drsp_elf/customer/ext/tree', { includeChildAll: true })

    if (res.code === 0) {
      OrgTreeData.value = res.data?.result || []
    }
  } catch (error) {
    console.error('获取机构树数据失败:', error)
  }
}

// 获取客户树数据
const getCustomerTree = async (customerId = '') => {
  try {
    const res = await httpGet('/drsp_elf/customer/tree', { customerId })
    if (res.code === 0) {
      // 处理客户树数据
      console.log('客户树数据:', res.data?.result)
    }
  } catch (error) {
    console.error('获取客户树数据失败:', error)
  }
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
  console.log('setMap', address, foundNode)

  // 延时设置，确保组件已经渲染完成
  setTimeout(() => {
    // 直接使用foundNode中的省市区ID
    if (foundNode && foundNode.province && foundNode.city && foundNode.area) {
      const areaIds = [Number(foundNode.province), Number(foundNode.city), Number(foundNode.area)]

      // 根据当前是否为客户事项选择对应的areaPicker
      if (params.ischoose) {
        params.customerArea = areaIds
      } else {
        params.area = areaIds
      }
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

    // 无论是客户事项还是非客户事项，都使用同一个 address 字段
    params.address = mapData
  }, 500)
}

// 请求权限配置
const getConfigmoduleList = async (providerId?: string) => {
  try {
    const id = providerId || params.providerId
    if (!id) return
    const res = await httpGet('/drsp_elf/provider/config/module/list', { providerId: id })
    if (res.code === 0) {
      // 处理权限配置
      console.log('权限配置:', res.data?.result)
    }
  } catch (error) {
    console.error('获取权限配置失败:', error)
  }
}

// 时间格式化工具函数
const timeFormat = (val: any) => {
  return dayjs(val).format('YYYY-MM-DD HH:mm')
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

// 地图相关方法
const openAreaPop = () => {
  // 这里需要根据实际的地区选择组件来实现
  console.log('打开地区选择')
}

const showMap = () => {
  if (!areaName.value) {
    uni.showToast({
      title: '请先选择省市区',
      icon: 'none',
    })
    return
  }
  propsShow.value = true
  nextTick(() => {
    // 设置地图标记信息
    console.log('显示地图，标记信息:', params.pointInfo)
  })
}

const closeMap = () => {
  propsShow.value = false
}

const handlePopupClose = () => {
  propsShow.value = false
}

// 选择时间回调
const chooseTime = (startTime: string, endTime: string) => {
  params.startTime = startTime
  params.endTime = endTime
  plantTime.value = startTime + '~' + endTime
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

// 获取客户站点信息
const getCustomerStationInfo = () => {
  // 如果是客户事项，返回选中的客户信息作为站点信息
  if (params.ischoose && params.customerId) {
    // 这里需要根据实际的客户信息来构造站点信息
    return {
      pointInfo: params.pointInfo,
      name: '客户位置',
    }
  }
  return {}
}

// 提交表单
const onSubmit = async () => {
  if (submitting.value) return

  console.log('提交表单', params)

  try {
    // 表单验证
    await formRef.value?.validate()

    submitting.value = true

    // 处理图片列表
    const imgList = params.faultImgList.map((item: any) => ({
      url: item.url,
      fileName: '',
      contentType: '',
      size: '',
    }))

    const submitParams = {
      ...params,
      imgList,
      address: params?.address?.address,
    }

    // 如果不是客户事项，删除客户相关字段
    if (!params.ischoose) {
      delete (submitParams as any).customerId
      delete (submitParams as any).contact
      delete (submitParams as any).contactTel
    }

    console.log('submitParams', submitParams)

    const res = await httpPost('/drsp_elf/matter/order/create', submitParams)

    if (res.code === 0) {
      uni.showToast({
        title: '提交成功',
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

// 监听是否客户事项的变化
watch(
  () => params.ischoose,
  (newval) => {
    // 清空地址信息
    params.areaId = ''
    params.cityId = ''
    params.provinceId = ''
    params.address = {}
    params.areaName = ''

    if (!newval) {
      // 清空客户信息
      params.contact = ''
      params.contactTel = ''
      params.customerId = ''

      // 如果有选中的服务站点，重新设置地址信息
      if (params.providerId && formPickerProvider.value?.dataList) {
        let foundNode: any
        for (const node of formPickerProvider.value.dataList) {
          foundNode = findNodeInTree(node, params.providerId)
          if (foundNode) break
        }
        if (foundNode && foundNode.address) {
          setMap(foundNode.address, foundNode)
        }
      }
    }
  },
)

// 生命周期
onMounted(() => {
  getMatterTypeList()
  getTreeData()
  getCustomerTree()

  // 获取路由参数
  const options = getCurrentPageOptions()
  console.log('路由参数:', options)

  // 设置默认服务站点 - 这是从旧页面mounted中搬运的重要逻辑
  nextTick(() => {
    const timer = setTimeout(() => {
      // 在组件挂载后获取用户信息
      const userStore = useUserStore()
      const storeUserInfo = userStore.userInfo

      console.log('storeUserInfo.value111', storeUserInfo.orgId)
      if (storeUserInfo.orgId) {
        // 设置默认服务站点信息
        params.popupProvider = {
          id: storeUserInfo.orgId,
          name: storeUserInfo.orgName,
        }
        params.providerId = storeUserInfo.orgId
        console.log('params.popupProvider', params.popupProvider)
        // 在服务站点数据加载完成后查找对应节点
        let retryCount = 0
        const maxRetries = 25 // 最多重试25次（5秒）

        const checkAndSetProvider = () => {
          console.log('checkAndSetProvider', {
            retryCount,
            formPickerProvider: !!formPickerProvider?.value,
            dataList: formPickerProvider.value?.dataList,
            dataListLength: formPickerProvider.value?.dataList?.length,
          })

          if (formPickerProvider.value?.dataList?.length > 0) {
            let foundNode: any
            for (const node of formPickerProvider.value.dataList) {
              foundNode = findNodeInTree(node, storeUserInfo.orgId)
              if (foundNode) break
            }
            console.log('foundNode', foundNode)
            if (foundNode) {
              if (foundNode.address) {
                setMap(foundNode.address, foundNode)
              }
              getPopupProvider(foundNode)
            } else {
              console.log('未找到匹配的服务站点节点，orgId:', storeUserInfo.orgId)
            }
          } else {
            retryCount++
            if (retryCount < maxRetries) {
              // 如果数据还没加载完且未超过最大重试次数，延迟重试
              setTimeout(checkAndSetProvider, 200)
            } else {
              console.log('服务站点数据加载超时，停止重试。最终状态:', {
                formPickerProvider: !!formPickerProvider?.value,
                dataList: formPickerProvider.value?.dataList,
              })
            }
          }
        }

        checkAndSetProvider()
      }
      clearTimeout(timer)
    }, 1000)
  })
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
