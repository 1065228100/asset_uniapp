<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '编辑出入库台账',
  },
}
</route>
<template>
  <view
    class="device-entry-container bg-[#F5F7FB] h-full"
    :style="{
      marginTop: safeAreaInsets?.top + 50 + 'px',
      height: `calc(100vh - ${safeAreaInsets?.top + 50}px)`,
    }"
  >
    <!--  -->
    <!-- 顶部导航栏 -->
    <uv-navbar title="编辑出入库台账" @leftClick="goBack"></uv-navbar>

    <!-- 内容区域 -->
    <view class="pb-[200rpx] bg-[#F5F7FB] border-1 border-solid border-[#F5F7FB]">
      <uv-form
        labelPosition="top"
        ref="formRef"
        :model="deviceForm"
        :rules="rules"
        :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
      >
        <!-- 设备信息表单 -->
        <Card ref="deviceInfoRef" :defaultExpanded="true">
          <template #title>设备信息</template>
          <template #content>
            <FormInput
              v-model="deviceForm.fixedAssetNum"
              label="资产标签号"
              placeholder="请扫描资产二维码获取"
              prop="fixedAssetNum"
              disabled
              :maxlength="50"
              textMode
            ></FormInput>

            <FormInput
              v-model="deviceForm.deviceSn"
              label="设备编号"
              placeholder="请输入设备编号"
              prop="deviceSn"
              isRequired
              clearable
            ></FormInput>

            <FormInput
              v-model="deviceForm.deviceName"
              label="设备名称"
              placeholder="请输入设备名称"
              prop="deviceName"
              isRequired
              clearable
            ></FormInput>

            <FormInput
              v-model="deviceForm.specification"
              label="型号规格"
              placeholder="请输入型号规格"
              prop="specification"
              isRequired
              clearable
            ></FormInput>

            <Select
              label="制造商"
              v-model="deviceForm.manufacturerId"
              :options="manufacturerOptions"
              placeholder="请选择制造商"
              prop="manufacturerId"
              isRequired
            ></Select>

            <Select
              label="设备类型"
              v-model="deviceForm.productId"
              :options="deviceTypeOptions"
              placeholder="请选择设备类型"
              prop="productId"
              @change="handleDeviceTypeChange"
              isRequired
            ></Select>

            <FormInput
              v-model="deviceForm.shelfLifeYear"
              label="保质期"
              placeholder="请输入保质期"
              type="number"
              prop="shelfLifeYear"
              clearable
              disabled
            ></FormInput>

            <FormInput
              v-model="deviceForm.scrapLifeYear"
              label="报废年限"
              placeholder="请输入报废年限"
              type="number"
              prop="scrapLifeYear"
              clearable
              disabled
            ></FormInput>
          </template>
        </Card>

        <!-- 安装信息表单 -->
        <Card ref="installInfoRef" :defaultExpanded="true">
          <template #title>安装信息</template>
          <template #content>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.installationArea"
              label="安装区域"
              prop="installationArea"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.installationLocation"
              label="安装位置"
              prop="installationLocation"
              clearable
            ></FormInput>
            <DatePicker
              :modelValue="deviceForm?.deviceInstallationInfo?.installationTime"
              label="安装时间"
              placeholder="请选择安装时间"
              prop="installationTime"
              mode="date"
              format="yyyy-MM-dd"
              clearable
            ></DatePicker>
            <!-- <FormInput
              v-model="deviceForm.deviceInstallationInfo.installationTime"
              label="安装时间"
              prop="installationTime"
              clearable
            ></FormInput> -->
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.installationEngineer"
              label="安装工程商"
              prop="installationEngineer"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.installer"
              label="安装人员"
              prop="installer"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.acceptancePersonnel"
              label="验收人员"
              prop="acceptancePersonnel"
              clearable
            ></FormInput>
          </template>
        </Card>

        <!-- 联网信息表单 -->
        <Card ref="networkInfoRef" :defaultExpanded="true">
          <template #title>联网信息</template>
          <template #content>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.ip"
              label="IP"
              prop="ip"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.mac"
              label="MAC"
              prop="mac"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.channel"
              label="通道"
              prop="channel"
              clearable
            ></FormInput>
            <FormInput
              v-model="deviceForm.deviceInstallationInfo.networkType"
              label="入网方式"
              prop="networkType"
              clearable
            ></FormInput>
          </template>
        </Card>

        <!-- 所有者信息表单 -->
        <Card ref="ownerInfoRef" :defaultExpanded="true">
          <template #title>所有者信息</template>
          <template #content>
            <Select
              label="客户商"
              v-model="deviceForm.customerTenantId"
              :options="customerOptions"
              placeholder="请选择客户商"
              prop="customerTenantId"
              @change="handleCustomerChange"
              disabled
            ></Select>
            <!-- isRequired -->

            <OrgPicker
              ref="orderOrgPickerRef"
              label="下单机构"
              :data="orderOrgOptions"
              v-model="deviceForm.customerOrderOrgId"
              :id="deviceForm.customerOrderOrgId"
              placeholder="请选择下单机构"
              @change="onOrderOrgChange"
              prop="customerOrderOrgId"
              disabled
            />
            <!-- isRequired -->

            <OrgPicker
              ref="ownerOrgPickerRef"
              label="所属机构"
              :data="ownerOrgOptions"
              v-model="deviceForm.customerOrgId"
              :id="deviceForm.customerOrgId"
              placeholder="请选择所属机构"
              @change="onBelongOrgChange"
              prop="customerOrgId"
              disabled
            />
            <!-- isRequired -->

            <FormInput
              v-model="deviceForm.customerContact"
              label="联系人员"
              placeholder="请输入联系人员"
              prop="customerContact"
            ></FormInput>
            <!-- isRequired -->
          </template>
        </Card>
      </uv-form>
    </view>

    <!-- 底部提交按钮 -->
    <view
      v-if="deviceForm.fixedAssetNum"
      class="submit-button-container fixed left-0 right-0 px-[32rpx] py-[24rpx] bg-gradient-to-t from-[rgba(245,247,250,0.95)] to-[rgba(245,247,250,0.7)] backdrop-blur-sm shadow-lg z-10"
      :style="{
        paddingBottom: (safeAreaInsets?.bottom || 0) + 40 + 'rpx',
        bottom: 0,
      }"
    >
      <uv-button
        block
        shape="circle"
        type="primary"
        @click="submitForm"
        :loading="submitLoading"
        customStyle="box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);"
      >
        提交
      </uv-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { entryTypeOptions as entryTypeOptionsList, warehouseTypeOptions } from '@/utils/dataDict'
// 导入新封装的API请求函数
import {
  getCustomerList,
  getCustomerBranchList,
  getManufacturerList,
  getProductList,
  getDeviceDetailById,
  // getWarehouseList,
} from '@/service/app/store'
// 导入封装的工具方法
import { scanCode, findNodeByField } from '@/utils/index'
// 引入卡片组件
import Card from '@/components/card/index.vue'
// 引入表单组件
import FormInput from '@/components/form/formInput.vue'
import Select from '@/components/form/select.vue'
import Checkbox from '@/components/form/checkbox.vue'
import OrgPicker from '@/components/form/orgPicker/index.vue'
import DatePicker from '@/components/form/datePicker.vue'
// 引入扫描组件
// import DeviceScanModal from './components/deviceScanModal.vue'
import cloneDeep from 'lodash/cloneDeep'
// 使用uni.navigateBack替代router

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

console.log('storeUserInfo', getUserInfo())

// 获取屏幕安全区域尺寸
const { safeAreaInsets } = uni.getWindowInfo()

const formRef = ref(null) // 表单引用
const orderOrgPickerRef = ref(null) // 下单机构选择器引用
const ownerOrgPickerRef = ref(null) // 所属机构选择器引用

// 卡片引用
// const scanPanelRef = ref(null)
const deviceInfoRef = ref(null)
const entryInfoRef = ref(null)
const ownerInfoRef = ref(null)
// const delivererInfoRef = ref(null)
// 扫描模态框引用
const scanModalRef = ref(null)

const deviceForm = reactive({
  // 客户联系信息
  customerContact: '', // 所属机构联系人
  // 客户订单信息
  customerOrderOrgId: '', // 下单机构ID
  customerOrgId: '', // 所属机构ID
  customerTenantId: '', // 客户租户ID
  // 设备基础信息
  deviceName: '', // 设备名称
  deviceSn: '', // 设备编号
  deviceInType: '', // 入库类型
  // 其他设备属性
  fixedAssetNum: '', // 固定资产标签号
  isTemporaryStorage: [], // 是否临时存储(复选框用，默认不选中)
  manufacturerId: '', // 制造商ID
  productId: '',
  specification: '', // 型号规格
  // 表单中其他需要的字段(非接口字段)
  warehouse: '', // 入库库房
  warehouseType: '', // 当前所在库房
  warehouseTypeName: '', // 当前所在库房名称
  inWarehouseName: '', // 入库人姓名
  inWarehouseOrgName: '', // 入库人单位
  inWarehouseContactTel: '', // 入库人电话
  shelfLifeYear: '', // 保质期
  scrapLifeYear: '', // 报废年限
  deviceId: '', // 设备ID
  // 安装信息
  deviceInstallationInfo: {
    acceptancePersonnel: '', // 验收人员
    channel: '', // 通道
    deviceId: '', // 设备ID
    installationArea: '', // 安装区域
    installationEngineer: '', // 安装工程商
    installationLocation: '', // 安装位置
    installationTime: '', // 安装时间
    installer: '', // 安装人员
    ip: '', // IP地址
    mac: '', // MAC地址
    networkType: '', // 入网方式
  },
  deviceInstallation: {},
})

// 表单验证规则
const rules = reactive({
  fixedAssetNum: [{ required: true, message: '请输入资产标签号', trigger: ['blur', 'change'] }],
  deviceSn: [{ required: true, message: '请输入设备编号', trigger: ['blur', 'change'] }],
  deviceName: [{ required: true, message: '请输入设备名称', trigger: ['blur', 'change'] }],
  specification: [{ required: true, message: '请输入型号规格', trigger: ['blur', 'change'] }],
  manufacturerId: [{ required: true, message: '请选择制造商', trigger: ['blur', 'change'] }],
  productId: [{ required: true, message: '请选择设备类型', trigger: ['blur', 'change'] }],
  deviceInType: [{ required: true, message: '请选择入库类型', trigger: ['blur', 'change'] }],
  // warehouse: [{ required: true, message: '请选择入库库房', trigger: ['blur', 'change'] }],
  // customerTenantId: [{ required: true, message: '请选择客户商', trigger: ['blur', 'change'] }],
  // customerOrderOrgId: [{ required: true, message: '请选择下单机构', trigger: ['blur', 'change'] }],
  // customerOrgId: [{ required: true, message: '请选择所属机构', trigger: ['blur', 'change'] }],
})

const submitLoading = ref(false) // 提交按钮loading

// 选择器状态
const showEntryTypePicker = ref(false)
const showWarehousePicker = ref(false)

// 选择器选项
const newEntryTypeOptionsList = cloneDeep(entryTypeOptionsList)
newEntryTypeOptionsList.filter((item) => item.value !== 'STASH_IN')
const entryTypeOptions = ref(newEntryTypeOptionsList) // 入库类型

const warehouseOptions = ref(warehouseTypeOptions)

const orderOrgOptions = ref([]) // 下单机构
const ownerOrgOptions = ref([]) // 所属机构

// const isAssetNumBindDevice = ref(false) // 资产标签号是否绑定设备
// const deviceInTypeDisabled = ref(false) // 入库类型是否禁用
// 制造商选项
const manufacturerOptions = ref([])

// 设备类型选项
const deviceTypeOptions = ref([])

// 客户商选项
const customerOptions = ref([])

// 扫描模态框相关状态
// const scanModalVisible = ref(false)

// 设备类型选择变更处理函数
const handleDeviceTypeChange = (e) => {
  console.log('handleDeviceTypeChange-e', e)
  deviceForm.shelfLifeYear = e?.selectedObj?.shelfLifeYear || ''
  deviceForm.scrapLifeYear = e?.selectedObj?.scrapLifeYear || ''
}

// 入库类型选择变更处理函数
// const handleDeviceInTypeChange = (e) => {
//   console.log('handleDeviceInTypeChange-e', e)
//   // 从 e.value 中提取前半部分（以 "_" 分割）
//   if (e && e.value) {
//     const parts = e.value.split('_')
//     if (parts.length > 0) {
//       // 个人暂存入库 不用同步库房类型
//       if (parts[0] === 'STASH') {
//         deviceForm.warehouse = ''
//       }

//       // 归还入库 默认入库库房为 旧设备库
//       if (parts[0] === 'RETURN') {
//         deviceForm.warehouse = 'OLD'
//       } else {
//         // 获取第一部分并赋值给 deviceForm.warehouse
//         deviceForm.warehouse = parts[0]
//       }
//     }
//   }
// }

// 获取客户商列表函数
const fetchCustomerList = async () => {
  try {
    const response = await getCustomerList({ data: {} })
    const { data } = response
    customerOptions.value = data.result.map((item) => ({
      label: item.name,
      value: item.customerTenantId,
    }))
  } catch (error) {
    console.error('获取客户商列表失败：', error)
    uni.showToast({
      title: '获取客户商列表失败',
      icon: 'none',
    })
  }
}

// 获取制造商列表函数
const fetchManufacturerList = async () => {
  try {
    const response = await getManufacturerList({ data: {} })
    const { data } = response
    manufacturerOptions.value = data.map((item) => ({
      label: item.manufacturerName,
      value: item.manufacturerId,
    }))
    console.log('获取制造商列表成功：', manufacturerOptions.value)
  } catch (error) {
    console.error('获取制造商列表失败：', error)
    uni.showToast({
      title: '获取制造商列表失败',
      icon: 'none',
    })
  }
}

// 获取产品列表函数
const fetchProductList = async () => {
  try {
    const response = await getProductList({ data: {} })
    const { data } = response
    deviceTypeOptions.value = data.map((item) => ({
      label: item.productName,
      value: item.productId,
      ...item,
    }))
    console.log('获取产品列表成功：', deviceTypeOptions.value)
  } catch (error) {
    console.error('获取产品列表失败：', error)
    uni.showToast({
      title: '获取产品列表失败',
      icon: 'none',
    })
  }
}

// 获取库房列表函数
// const fetchWarehouseList = async () => {
//   try {
//     // 使用getWarehouseList方法获取库房数据
//     const res = await getWarehouseList({})

//     if (res.code === 0 && Array.isArray(res.data)) {
//       // 将接口返回的数据转换为选择器需要的格式
//       const warehouses = res.data.map((item) => ({
//         label: item.warehouseName || '',
//         value: item.id || '',
//       }))
//       // 确保默认选项在列表中
//       warehouseOptions.value = warehouses
//       console.log('获取库房列表成功：', warehouseOptions.value)
//     }
//   } catch (error) {
//     console.error('获取库房列表失败', error)
//   }
// }

// 获取机构网点列表函数
const fetchBranchList = async (customerTenantId) => {
  if (!customerTenantId) {
    console.warn('获取机构网点列表失败：客户商ID为空')
    return
  }

  try {
    const response = await getCustomerBranchList({ customerTenantId })
    const { data } = response
    // 更新机构列表数据
    orderOrgOptions.value = data.result || []
    console.log('获取机构网点列表成功：', orderOrgOptions.value)
  } catch (error) {
    console.error('获取机构网点列表失败：', error)
    uni.showToast({
      title: '获取机构网点列表失败',
      icon: 'none',
    })
  }
}

// 客户商选择变更处理函数
const handleCustomerChange = async (data, isFromUser = false) => {
  console.log('客户商选择变更：', data)
  // 只有当不是从API加载数据时，才清空已选择的机构
  if (isFromUser) {
    deviceForm.customerOrderOrgId = ''
    deviceForm.customerOrgId = ''
  }

  // 获取新的机构网点列表
  if (data.value) {
    deviceForm.customerTenantId = data.value
    await fetchBranchList(data.value)
  } else {
    // 清空机构网点列表
    orderOrgOptions.value = []
    ownerOrgOptions.value = []
  }
}

// // 选择器确认处理
// const onEntryTypeConfirm = (e) => {
//   deviceForm.deviceInType = e.value[0]
//   showEntryTypePicker.value = false
// }

// const onWarehouseConfirm = (e) => {
//   deviceForm.warehouse = e.value[0]
//   showWarehousePicker.value = false
// }

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 表单提交
const submitForm = () => {
  // 使用内置表单验证
  if (!formRef.value) {
    uni.showToast({
      title: '表单不存在',
      icon: 'none',
    })
    return
  }

  console.log('submitForm-deviceForm', deviceForm)

  // 使用Promise风格验证表单
  formRef.value
    .validate()
    .then((res) => {
      console.log('submitForm-res', res)
      // 准备提交的表单数据
      const requestData = cloneDeep(deviceForm)

      submitLoading.value = true
      requestData.deviceInstallation = requestData.deviceInstallationInfo
      delete requestData.deviceInstallationInfo
      console.log('requestData', requestData)
      // 调用设备入库接口
      httpPost('/drsp_asset/device/modify', requestData)
        .then((response) => {
          console.log('设备入库响应：', response)
          // 根据接口出参定义检查code值
          if (response && response.code === 0) {
            uni.showToast({
              title: '提交成功',
              icon: 'success',
            })
            // resetForm()
            setTimeout(() => {
              uni.navigateBack()
            }, 1500)
          } else {
            uni.showToast({
              title: response.msg || '提交失败',
              icon: 'none',
            })
          }
        })
        .catch(() => {
          uni.showToast({
            title: '提交失败，请稍后再试',
            icon: 'none',
          })
        })
        .finally(() => {
          submitLoading.value = false
        })
    })
    .catch((errors) => {
      // 校验失败
      console.error('表单校验错误:', errors)
      uni.showToast({
        title: '请完善表单信息',
        icon: 'none',
      })
    })
}

// 获取设备详情
const getDeviceDetail = async (deviceId) => {
  uni.showLoading({
    title: '数据加载中',
  })
  const res = await getDeviceDetailById({ deviceId })
  console.log('设备详情：', res)

  if (res && res.code === 0) {
    const { data } = res
    if (data) {
      // 将接口返回的数据赋值给表单
      Object.keys(deviceForm).forEach((key) => {
        if (key === 'deviceInstallationInfo') {
          Object.keys(deviceForm[key]).forEach((subkey) => {
            deviceForm[key][subkey] = res?.data?.[key]?.[subkey]
          })
        } else {
          deviceForm[key] = res?.data?.[key]
        }
      })

      // 使用storeUserInfo中的数据
      // if (storeUserInfo.value) {
      //   deviceForm.inWarehouseName = storeUserInfo.value.realName || ''
      //   deviceForm.inWarehouseOrgName = storeUserInfo.value.orgName || ''
      //   deviceForm.inWarehouseContactTel =
      //     storeUserInfo.value.contactTel || storeUserInfo.value.phone || ''
      // }
      // if (!data.engineerInfo) {
      //   deviceForm.isTemporaryStorage = []
      // } else {
      //   deviceForm.isTemporaryStorage = ['personal']
      // }

      // await handleCustomerChange({ value: deviceForm.customerTenantId }) // 客户商选择变更处理函数
      // // 下单机构+所属机构 模拟选中
      // if (orderOrgOptions.value && orderOrgOptions.value.length > 0) {
      //   const targetOrgInfo = findNodeByField(
      //     orderOrgOptions?.value,
      //     'orgId',
      //     data.customerOrderOrgId,
      //   )
      //   if (targetOrgInfo) {
      //     orderOrgPickerRef.value.simulateOrgItemClick(targetOrgInfo)
      //     orderOrgPickerRef.value.simulateOnConfirmClick()
      //   }
      //   const targetOrgInfo1 = findNodeByField(ownerOrgOptions?.value, 'orgId', data.customerOrgId)
      //   if (targetOrgInfo1) {
      //     ownerOrgPickerRef.value.simulateOrgItemClick(targetOrgInfo1)
      //     ownerOrgPickerRef.value.simulateOnConfirmClick()
      //   }
      // }
    }
  } else {
    // 处理接口失败情况
    uni.showToast({
      title: res?.msg || '获取设备信息失败',
      icon: 'none',
      duration: 2000,
    })
  }
  uni.hideLoading()
}

// 处理扫描弹窗单个结果使用事件
const handleScanModalUseResult = (result) => {
  if (result.field && deviceForm[result.field] !== undefined) {
    deviceForm[result.field] = result.value
  }
}

// 下单机构选择变更处理函数
const onOrderOrgChange = (e, isFromUser = false) => {
  console.log('onOrderOrgChange-e', e, isFromUser)
  ownerOrgOptions.value = e ? [e] : [] // 所属机构
  deviceForm.customerOrderOrgId = e.orgId
  if (isFromUser) {
    deviceForm.customerOrgId = ''
  }
}

// 所属机构选择变更处理函数
const onBelongOrgChange = (e) => {
  console.log('onBelongOrgChange-e', e)
  deviceForm.customerOrgId = e.orgId

  // 如果联系人信息存在，则设置到customerContact
  // if (e.contactPerson) {
  //   deviceForm.customerContact = e.contactPerson
  // }

  // 如果联系电话存在，则设置到customerContactTel
  // if (e.contactTel) {
  //   deviceForm.customerContactTel = e.contactTel
  // }
}

// 暂存到个人库变更处理函数
const onTemporaryStorageChange = (data) => {
  console.log('暂存到个人库变更：', data)
  // 如果需要，可以在这里添加其他逻辑处理
}

// 数据初始化
onLoad((options) => {
  console.log('onLoad-options', options)
  fetchCustomerList() // 获取客户商列表
  fetchManufacturerList() // 获取制造商列表
  fetchProductList() // 获取产品列表
  // fetchWarehouseList() // 获取库房列表

  // 使用storeUserInfo中的数据
  // if (storeUserInfo.value) {
  //   deviceForm.inWarehouseName = storeUserInfo.value.realName || ''
  //   deviceForm.inWarehouseOrgName = storeUserInfo.value.orgName || ''
  //   deviceForm.inWarehouseContactTel =
  //     storeUserInfo.value.contactTel || storeUserInfo.value.phone || ''
  // }

  if (options.id) {
    getDeviceDetail(options.id)
  }
})
</script>

<style>
/* 扫描动画 */
@keyframes scan-animation {
  0% {
    top: 0;
  }
  50% {
    top: 100%;
  }
  100% {
    top: 0;
  }
}

.scanning-animation {
  animation: scan-animation 2s ease-in-out infinite;
}
/* 悬浮按钮样式 */
.submit-button-container {
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}
</style>
