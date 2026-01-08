<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '新增出库',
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
    <uv-navbar title="新增出库" @leftClick="goBack"></uv-navbar>

    <!-- 内容区域 -->
    <view class="pb-[200rpx] bg-[#F5F7FB] border-1 border-solid border-[#F5F7FB]">
      <uv-form
        labelPosition="top"
        ref="formRef"
        :model="deviceForm"
        :rules="rules"
        :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
      >
        <!-- 扫描面板 -->
        <Card ref="scanPanelRef" :defaultExpanded="true">
          <template #title>扫描二维码信息</template>
          <template #content>
            <view
              class="camera-placeholder h-[220rpx] bg-[#F9F9F9] flex flex-col items-center justify-center border-[4rpx] border-dashed border-[#d9d9d9] rounded-[16rpx] cursor-pointer transition-all"
              @click="openScanModal1"
            >
              <view class="i-carbon-qr-code w-[100rpx] h-[100rpx] text-[#888]"></view>
              <text class="text-[#888] text-[32rpx] mt-[16rpx]">扫描资产标签二维码</text>
            </view>
            <FormInput
              v-model="deviceForm.fixedAssetNum"
              label="资产标签号"
              placeholder="请输入资产标签号"
              prop="fixedAssetNum"
              clearable
              disabled
              :maxlength="50"
              textMode
            ></FormInput>
          </template>
        </Card>

        <!-- 设备信息表单 -->
        <Card ref="deviceInfoRef" :defaultExpanded="true" v-show="deviceForm.fixedAssetNum">
          <template #title>设备信息</template>
          <template #content>
            <!-- 拍摄按钮，仅在扫描录入模式下显示 -->
            <!-- <view class="mb-[20rpx]">
              <view
                class="camera-button flex items-center justify-center bg-blue-50 p-[20rpx] rounded-[16rpx] cursor-pointer transition-all"
                @click="openScanModal"
              >
                <uv-icon name="camera-fill" color="#2979ff" size="40"></uv-icon>
                <text class="ml-[12rpx] text-[26rpx] text-blue-500">扫描录入</text>
              </view>
            </view> -->

            <FormInput
              v-model="deviceForm.deviceSn"
              label="设备编号"
              placeholder="请输入设备编号"
              prop="deviceSn"
              clearable
              disabled
            ></FormInput>

            <FormInput
              v-model="deviceForm.deviceName"
              label="设备名称"
              placeholder="请输入设备名称"
              prop="deviceName"
              clearable
              disabled
            ></FormInput>

            <FormInput
              v-model="deviceForm.specification"
              label="型号规格"
              placeholder="请输入型号规格"
              prop="specification"
              clearable
              disabled
            ></FormInput>

            <Select
              label="制造商"
              v-model="deviceForm.manufacturerId"
              :options="manufacturerOptions"
              placeholder="请选择制造商"
              prop="manufacturerId"
              disabled
            ></Select>

            <Select
              label="设备类型"
              v-model="deviceForm.productId"
              :options="deviceTypeOptions"
              placeholder="请选择设备类型"
              prop="productId"
              @change="handleDeviceTypeChange"
              disabled
            ></Select>

            <FormInput
              v-model="deviceForm.shelfLifeYear"
              label="保质期"
              placeholder="请输入保质期"
              type="number"
              prop="shelfLifeYear"
              :disabled="true"
              clearable
            ></FormInput>

            <FormInput
              v-model="deviceForm.scrapLifeYear"
              label="报废年限"
              placeholder="请输入报废年限"
              type="number"
              prop="scrapLifeYear"
              :disabled="true"
              clearable
            ></FormInput>
          </template>
        </Card>

        <!-- 出库信息表单 -->
        <Card ref="entryInfoRef" :defaultExpanded="true" v-show="deviceForm.fixedAssetNum">
          <template #title>出库信息</template>
          <template #content>
            <FormInput
              v-model="deviceForm.warehouseTypeName"
              label="所在库房"
              placeholder="当前所在库房"
              prop="warehouseTypeName"
              disabled
            ></FormInput>

            <Select
              label="出库类型"
              v-model="deviceForm.deviceOutType"
              :options="outTypeOptions"
              placeholder="请选择出库类型"
              prop="deviceOutType"
              @change="handleDeviceOutTypeChange"
              isRequired
            ></Select>

            <Select
              label="出库库房"
              v-model="deviceForm.warehouse"
              :options="warehouseOptions"
              placeholder="请选择出库库房"
              prop="warehouse"
              disabled
            ></Select>

            <Checkbox
              label="是否暂存到个人库"
              v-model="deviceForm.isTemporaryStorage"
              :options="[{ label: '暂存到个人库', value: 'personal', disabled: true }]"
              placement="column"
              @change="onTemporaryStorageChange"
            ></Checkbox>

            <FormInput
              v-model="deviceForm.outWarehouseName"
              label="出库人姓名"
              disabled
              prop="outWarehouseName"
            ></FormInput>

            <FormInput
              v-model="deviceForm.outWarehouseOrgName"
              label="出库人单位"
              disabled
              prop="outWarehouseOrgName"
            ></FormInput>

            <FormInput
              v-model="deviceForm.outWarehouseContactTel"
              label="联系电话"
              disabled
              prop="outWarehouseContactTel"
            ></FormInput>
          </template>
        </Card>

        <!-- 所有者信息表单 -->
        <Card ref="ownerInfoRef" :defaultExpanded="true" v-show="deviceForm.fixedAssetNum">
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

            <OrgPicker
              ref="orderOrgPickerRef"
              label="下单机构"
              v-model="deviceForm.customerOrderOrgId"
              :id="deviceForm.customerOrderOrgId"
              :data="orderOrgOptions"
              placeholder="请选择下单机构"
              @change="onOrderOrgChange"
              prop="customerOrderOrgId"
              disabled
            />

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

            <FormInput
              v-model="deviceForm.customerContact"
              label="联系人员"
              placeholder="请输入联系人员"
              prop="customerContact"
              clearable
              disabled
            ></FormInput>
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

    <!-- 使用封装后的扫描识别弹窗组件 -->
    <!-- <DeviceScanModal
      ref="scanModalRef"
      v-model="scanModalVisible"
      @close="handleScanModalClose"
      @confirm="handleScanModalConfirm"
      @use-result="handleScanModalUseResult"
    /> -->
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
import { outTypeOptions as outTypeOptionsList, warehouseTypeOptions } from '@/utils/dataDict'
import { httpPost } from '@/utils/http'
// 导入新封装的API请求函数
import {
  getCustomerList,
  getCustomerBranchList,
  getManufacturerList,
  getProductList,
  getWarehouseList,
  getDeviceDetailByNum,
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
// 引入扫描组件
// import DeviceScanModal from './components/deviceScanModal.vue'
// import { cloneDeep } from 'lodash'
// 使用uni.navigateBack替代router

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

console.log('storeUserInfo', getUserInfo())

// 获取屏幕安全区域尺寸
const { safeAreaInsets } = uni.getWindowInfo()

// 表单引用
const formRef = ref(null)
const orderOrgPickerRef = ref(null)
const ownerOrgPickerRef = ref(null)

// 卡片引用
const scanPanelRef = ref(null)
const deviceInfoRef = ref(null)
const entryInfoRef = ref(null)
const ownerInfoRef = ref(null)
// const delivererInfoRef = ref(null)
// // 扫描模态框引用
// const scanModalRef = ref(null)

const deviceForm = reactive({
  // 客户联系信息
  customerContact: '', // 所属机构联系人
  // 客户订单信息
  customerOrderOrgId: '', // 下单机构ID
  customerOrgId: '', // 所属机构ID
  customerTenantId: '', // 客户租户ID
  // 设备基础信息
  deviceName: '', // 设备名称
  deviceSn: '',
  deviceOutType: '', // 出库类型
  // 其他设备属性
  fixedAssetNum: '', // 固定资产标签号
  isTemporaryStorage: [], // 是否临时存储(复选框用，默认不选中)
  manufacturerId: '',
  productId: '',
  specification: '', // 型号规格
  // 表单中其他需要的字段(非接口字段)
  warehouse: '', // 出库库房
  warehouseType: '', // 当前所在库房
  warehouseTypeName: '', // 当前所在库房名称
  outWarehouseName: '', // 出库人姓名
  outWarehouseOrgName: '', // 出库人单位
  outWarehouseContactTel: '', // 出库人电话
  shelfLifeYear: '', // 保质期
  scrapLifeYear: '', // 报废年限
  deviceId: '', // 设备ID
})

// 表单验证规则
const rules = reactive({
  // fixedAssetNum: [{ required: true, message: '请输入资产标签号', trigger: ['blur', 'change'] }],
  // deviceSn: [{ required: true, message: '请输入设备编号', trigger: ['blur', 'change'] }],
  // deviceName: [{ required: true, message: '请输入设备名称', trigger: ['blur', 'change'] }],
  // specification: [{ required: true, message: '请输入型号规格', trigger: ['blur', 'change'] }],
  // manufacturerId: [{ required: true, message: '请选择制造商', trigger: ['blur', 'change'] }],
  // productId: [{ required: true, message: '请选择设备类型', trigger: ['blur', 'change'] }],
  deviceOutType: [{ required: true, message: '请选择出库类型', trigger: ['blur', 'change'] }],
  // warehouse: [{ required: true, message: '请选择出库库房', trigger: ['blur', 'change'] }],
  // customerTenantId: [{ required: true, message: '请选择客户商', trigger: ['blur', 'change'] }],
  // customerOrderOrgId: [{ required: true, message: '请选择下单机构', trigger: ['blur', 'change'] }],
  // customerOrgId: [{ required: true, message: '请选择所属机构', trigger: ['blur', 'change'] }],
})

const submitLoading = ref(false) // 提交按钮loading

// 选择器状态
// const showOutTypePicker = ref(false)
// const showWarehousePicker = ref(false)

// 选择器选项
const outTypeOptions = ref(outTypeOptionsList) // 出库类型

const warehouseOptions = ref(warehouseTypeOptions) // 出库库房

const orderOrgOptions = ref([]) // 下单机构
const ownerOrgOptions = ref([]) // 所属机构

const isAssetNumBindDevice = ref(false) // 资产标签号是否绑定设备
// 制造商选项
const manufacturerOptions = ref([])

// 设备类型选项
const deviceTypeOptions = ref([])

// 客户商选项
const customerOptions = ref([])

// 扫描模态框相关状态
// const scanModalVisible = ref(false)

// // 设备类型选择变更处理函数
// const handleDeviceTypeChange = (e) => {
//   console.log('handleDeviceTypeChange-e', e)
//   deviceForm.shelfLifeYear = e?.selectedObj?.shelfLifeYear || ''
//   deviceForm.scrapLifeYear = e?.selectedObj?.scrapLifeYear || ''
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

// 制造商选择变更处理函数
// const handleManufacturerChange = (data) => {
//   console.log('制造商选择变更：', data)
//   // 可以在这里添加其他逻辑处理
// }

// 设备类型选择变更处理函数
const handleDeviceTypeChange = (data) => {
  console.log('设备类型选择变更：', data)
  deviceForm.shelfLifeYear = data?.selectedObj?.shelfLifeYear || ''
  deviceForm.scrapLifeYear = data?.selectedObj?.scrapLifeYear || ''
}

// // 选择器确认处理
// const onOutTypeConfirm = (e) => {
//   deviceForm.deviceOutType = e.value[0]
//   showOutTypePicker.value = false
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
  if (!outTypeOptions.value || outTypeOptions.value.length === 0) {
    uni.showToast({
      title: '该资产目前状态无法进行出库操作！',
      icon: 'none',
    })
    return
  }
  // 使用内置表单验证
  if (!formRef.value) {
    uni.showToast({
      title: '表单不存在',
      icon: 'none',
    })
    return
  }

  // 使用Promise风格验证表单
  formRef.value
    .validate()
    .then(() => {
      // 校验通过
      // 准备提交的表单数据，处理复选框值
      const requestData = { ...deviceForm } as any
      // 转换复选框值为数字
      requestData.isTemporaryStorage = deviceForm.isTemporaryStorage.includes('personal') ? 1 : 0

      submitLoading.value = true

      console.log('提交表单数据：', requestData)

      // 调用设备出库接口
      httpPost('/drsp_asset/device/out', requestData)
        .then((response) => {
          console.log('设备出库响应：', response)
          // 根据接口出参定义检查code值
          if (response && response.code === 0) {
            uni.showToast({
              title: '出库成功',
              icon: 'success',
            })
            setTimeout(() => {
              uni.navigateBack()
            }, 1500)
          } else {
            uni.showToast({
              title: response.msg || '出库失败',
              icon: 'none',
            })
          }
        })
        .catch((error) => {
          console.error('设备出库失败：', error)
          uni.showToast({
            title: '出库失败，请稍后再试',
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

// 打开扫描模态框
// const openScanModal = () => {
//   if (scanModalRef.value) {
//     scanModalRef.value.open()
//     scanModalVisible.value = true
//   }
// }

// 出库类型选择变更处理函数
const handleDeviceOutTypeChange = (e) => {
  console.log('handleDeviceOutTypeChange-e', e)
  // 从 e.value 中提取前半部分（以 "_" 分割）
  if (e && e.value) {
    const parts = e.value.split('_')
    if (parts.length > 0) {
      // 个人暂存出库 不用同步出库库房类型
      if (parts[0] === 'STASH') {
        deviceForm.warehouse = ''
      } else {
        // 获取第一部分并赋值给 deviceForm.warehouse
        deviceForm.warehouse = parts[0]
      }
    }
  }
}

// 获取设备详情
const getDeviceDetail = async (deviceNum) => {
  const res = await getDeviceDetailByNum({ fixedAssetNum: deviceNum })
  console.log('设备详情：', res)
  if (res && res.code === 0) {
    const { data } = res

    // 如果固定资产标签号 未绑定 设备，无法出库
    // if (!data.deviceId) {
    if (!data) {
      isAssetNumBindDevice.value = false
      // 提示 该资产标签未绑定设备，无法出库
      uni.showToast({
        title: '资产标签号未绑定设备，无法出库！',
        icon: 'none',
        duration: 2000,
      })
      return
    } else {
      // 将接口返回的数据赋值给表单
      Object.keys(deviceForm).forEach((key) => {
        deviceForm[key] = res.data[key]
      })
      // 除了 所在库房/入库类型/入库库房 其他字段都不可编辑
      isAssetNumBindDevice.value = true
      const bindDeviceOutTypeOptions = []
      // 如果 不在个人暂存库，入库类型 可以选 "个人暂存入库"; 否则 入库类型 不可选 "个人暂存入库"
      if (!data.engineerInfo) {
        bindDeviceOutTypeOptions.push({ label: '个人暂存出库', value: 'STASH_OUT' })
        deviceForm.isTemporaryStorage = []
      } else {
        deviceForm.isTemporaryStorage = ['personal']
      }
      // 根据 所在库房 判断 可操作入库类型
      switch (data.warehouseType) {
        case 'OLD': // 旧设备库
          bindDeviceOutTypeOptions.push({ label: '维修出库', value: 'REPAIR_OUT' })
          break
        default:
          break
      }

      outTypeOptions.value = bindDeviceOutTypeOptions // 绑定设备出库类型
      if (!outTypeOptions.value || outTypeOptions.value.length === 0) {
        uni.showToast({
          title: '该资产目前状态无法进行出库操作！',
          icon: 'none',
        })
      }
    }
    // 获取当前用户信息
    // 使用getUserInfo中的数据
    const userInfo = getUserInfo()
    if (userInfo) {
      deviceForm.outWarehouseName = userInfo.realName || ''
      deviceForm.outWarehouseOrgName = userInfo.orgName || ''
      deviceForm.outWarehouseContactTel = userInfo.contactTel || userInfo.phone || ''
    }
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
  } else {
    // 处理接口失败情况
    uni.showToast({
      title: res?.msg || '获取设备信息失败',
      icon: 'none',
      duration: 2000,
    })
  }
}

// 打开扫描模态框1
const openScanModal1 = () => {
  scanCode({
    success: (res) => {
      console.log('扫描结果：', res)
      const deviceNum = res.result || ''
      if (deviceNum) {
        // 显示加载状态
        uni.showLoading({
          title: '加载设备信息...',
        })

        // 获取设备详情并填充表单
        getDeviceDetail(deviceNum)
      } else {
        uni.showToast({
          title: '扫描结果为空',
          icon: 'none',
        })
      }
    },
    fail: (err) => {
      console.error('扫描失败：', err)
      // uni.showToast({
      //   title: '扫描失败',
      //   icon: 'none',
      // })
    },
    complete: () => {
      // 关闭加载提示
      uni.hideLoading()
      console.log('扫描结束')
    },
  })
}

// // 处理扫描弹窗关闭事件
// const handleScanModalClose = () => {
//   scanModalVisible.value = false
// }

// // 处理扫描弹窗确认事件
// const handleScanModalConfirm = (results) => {
//   // 将所有识别结果应用到表单
//   results.forEach((result) => {
//     if (result.field && deviceForm[result.field] !== undefined) {
//       deviceForm[result.field] = result.value
//     }
//   })
//   scanModalVisible.value = false
// }

// // 处理扫描弹窗单个结果使用事件
// const handleScanModalUseResult = (result) => {
//   if (result.field && deviceForm[result.field] !== undefined) {
//     deviceForm[result.field] = result.value
//   }
// }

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
}

// 添加isTemporaryStorageOptions和处理函数
// const isTemporaryStorageOptions = ref([{ label: '暂存到个人库', value: 'personal' }])

// 暂存到个人库变更处理函数
const onTemporaryStorageChange = (data) => {
  console.log('暂存到个人库变更：', data)
  // 如果需要，可以在这里添加其他逻辑处理
}

// 数据初始化
onLoad(() => {
  fetchCustomerList() // 获取客户商列表
  fetchManufacturerList() // 获取制造商列表
  fetchProductList() // 获取产品列表
  // fetchWarehouseList() // 获取库房列表

  // 获取设备详情
  // getDeviceDetail(deviceForm.fixedAssetNum)

  // 获取当前用户信息
  // 使用getUserInfo中的数据
  const userInfo2 = getUserInfo()
  if (userInfo2) {
    deviceForm.outWarehouseName = userInfo2.realName || ''
    deviceForm.outWarehouseOrgName = userInfo2.orgName || ''
    deviceForm.outWarehouseContactTel = userInfo2.contactTel || userInfo2.phone || ''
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
