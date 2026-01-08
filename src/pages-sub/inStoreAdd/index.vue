<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '新增入库',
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
    <uv-navbar title="新增入库" @leftClick="goBack"></uv-navbar>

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
              placeholder="请扫描资产二维码获取"
              prop="fixedAssetNum"
              isRequired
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
            <view class="mb-[20rpx]" v-if="!isAssetNumBindDevice">
              <!-- 相机按钮 -->
              <view
                class="camera-button flex items-center justify-center bg-blue-50 p-[20rpx] rounded-[16rpx] cursor-pointer transition-all"
                @click="navigateToCamera"
              >
                <uv-icon name="camera-fill" color="#2979ff" size="40"></uv-icon>
                <text class="ml-[12rpx] text-[26rpx] text-blue-500">扫描录入</text>
              </view>
            </view>

            <FormInput
              v-model="deviceForm.deviceSn"
              label="设备编号"
              placeholder="请输入设备编号"
              prop="deviceSn"
              isRequired
              clearable
              :disabled="isAssetNumBindDevice"
            ></FormInput>

            <FormInput
              v-model="deviceForm.deviceName"
              label="设备名称"
              placeholder="请输入设备名称"
              prop="deviceName"
              isRequired
              clearable
              :disabled="isAssetNumBindDevice"
            ></FormInput>

            <FormInput
              v-model="deviceForm.specification"
              label="型号规格"
              placeholder="请输入型号规格"
              prop="specification"
              isRequired
              clearable
              :disabled="isAssetNumBindDevice"
            ></FormInput>

            <Select
              label="制造商"
              v-model="deviceForm.manufacturerId"
              :options="manufacturerOptions"
              placeholder="请选择制造商"
              prop="manufacturerId"
              isRequired
              :disabled="isAssetNumBindDevice"
            ></Select>

            <Select
              label="设备类型"
              v-model="deviceForm.productId"
              :options="deviceTypeOptions"
              placeholder="请选择设备类型"
              prop="productId"
              @change="handleDeviceTypeChange"
              isRequired
              :disabled="isAssetNumBindDevice"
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

            <ImageUpload
              v-model="deviceForm.deviceFileList"
              label="图片"
              prop="deviceFileList"
              :disabled="true"
              tips="扫描录入时自动识别添加"
            ></ImageUpload>
            <!-- isRequired -->
          </template>
        </Card>

        <!-- 入库信息表单 -->
        <Card ref="entryInfoRef" :defaultExpanded="true" v-show="deviceForm.fixedAssetNum">
          <template #title>入库信息</template>
          <template #content>
            <FormInput
              v-model="deviceForm.warehouseTypeName"
              label="所在库房"
              placeholder="当前所在库房"
              prop="warehouseTypeName"
              disabled
            ></FormInput>

            <Select
              label="入库类型"
              v-model="deviceForm.deviceInType"
              :options="entryTypeOptions"
              placeholder="请选择入库类型"
              prop="deviceInType"
              @change="handleDeviceInTypeChange"
              isRequired
              :disabled="deviceInTypeDisabled"
            ></Select>

            <Select
              label="入库库房"
              v-model="deviceForm.warehouse"
              :options="warehouseOptions"
              placeholder="请选择入库库房"
              prop="warehouse"
              disabled
              isRequired
            ></Select>

            <Checkbox
              label="是否暂存到个人库"
              v-model="deviceForm.isTemporaryStorage"
              :options="[
                { label: '暂存到个人库', value: 'personal', disabled: isAssetNumBindDevice },
              ]"
              placement="column"
              @change="onTemporaryStorageChange"
            ></Checkbox>

            <FormInput
              v-model="deviceForm.inWarehouseName"
              label="入库人姓名"
              disabled
              prop="inWarehouseName"
            ></FormInput>

            <FormInput
              v-model="deviceForm.inWarehouseOrgName"
              label="入库人单位"
              disabled
              prop="inWarehouseOrgName"
            ></FormInput>

            <FormInput
              v-model="deviceForm.inWarehouseContactTel"
              label="联系电话"
              disabled
              prop="inWarehouseContactTel"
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
              isRequired
              @change="handleCustomerChange"
              :disabled="isAssetNumBindDevice"
            ></Select>

            <OrgPicker
              ref="orderOrgPickerRef"
              label="下单机构"
              :data="orderOrgOptions"
              placeholder="请选择下单机构"
              @change="onOrderOrgChange"
              v-model="deviceForm.customerOrderOrgId"
              :id="deviceForm.customerOrderOrgId"
              prop="customerOrderOrgId"
              isRequired
              :disabled="isAssetNumBindDevice"
            />

            <OrgPicker
              ref="ownerOrgPickerRef"
              label="所属机构"
              :data="ownerOrgOptions"
              placeholder="请选择所属机构"
              @change="onBelongOrgChange"
              v-model="deviceForm.customerOrgId"
              :id="deviceForm.customerOrgId"
              prop="customerOrgId"
              :disabled="isAssetNumBindDevice"
            />

            <FormInput
              v-model="deviceForm.customerContact"
              label="联系人员"
              placeholder="请输入联系人员"
              prop="customerContact"
              clearable
              :disabled="isAssetNumBindDevice"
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
    <DeviceScanModal
      ref="scanModalRef"
      @confirm="handleScanModalConfirm"
      @use-result="handleScanModalUseResult"
      @identify-image="handleIdentifyImage"
    />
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
  getDeviceDetailByNum,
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
// 引入扫描组件
import DeviceScanModal from '@/businessCom/store/deviceScanModal.vue'
import cloneDeep from 'lodash/cloneDeep'
import { isEmpty } from '@/utils/validate'
// 添加ImageUpload组件导入
import ImageUpload from '@/components/form/imageUpload.vue'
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
const scanPanelRef = ref(null)
const deviceInfoRef = ref(null)
const entryInfoRef = ref(null)
const ownerInfoRef = ref(null)
const delivererInfoRef = ref(null)
// 扫描模态框引用
const scanModalRef = ref(null)

const customerId = ref(null)
const customerName = ref(null)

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
  deviceFileList: [], // 设备图片列表
})

// 表单验证规则
const rules = reactive({
  fixedAssetNum: [{ required: true, message: '请输入资产标签号', trigger: ['blur', 'change'] }],
  deviceSn: [{ required: true, message: '请输入设备编号', trigger: ['blur', 'change'] }],
  deviceName: [{ required: true, message: '请输入设备名称', trigger: ['blur', 'change'] }],
  specification: [{ required: true, message: '请输入型号规格', trigger: ['blur', 'change'] }],
  manufacturerId: [{ required: true, message: '请选择制造商', trigger: ['blur', 'change'] }],
  productId: [{ required: true, message: '请选择设备类型', trigger: ['blur', 'change'] }],
  // deviceFileList: [
  //   {
  //     required: true,
  //     message: '请上传图片',
  //     validator: (rule, value, callback) => {
  //       console.log('验证deviceFileList:', value)
  //       if (Array.isArray(value) && value.length > 0) {
  //         callback()
  //       } else {
  //         callback(new Error('请上传图片'))
  //       }
  //     },
  //   },
  // ],
  deviceInType: [{ required: true, message: '请选择入库类型', trigger: ['blur', 'change'] }],
  // warehouse: [{ required: true, message: '请选择入库库房', trigger: ['blur', 'change'] }],
  customerTenantId: [{ required: true, message: '请选择客户商', trigger: ['blur', 'change'] }],
  customerOrderOrgId: [{ required: true, message: '请选择下单机构', trigger: ['blur', 'change'] }],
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

const isAssetNumBindDevice = ref(false) // 资产标签号是否绑定设备
const deviceInTypeDisabled = ref(false) // 入库类型是否禁用
// 制造商选项
const manufacturerOptions = ref([])

// 设备类型选项
const deviceTypeOptions = ref([])

// 客户商选项
const customerOptions = ref([])

// 扫描模态框相关状态
// const scanModalVisible = ref(false)

// 处理扫描弹窗识别图像事件
const handleIdentifyImage = (resData) => {
  console.log('handleIdentifyImage-resData', resData, deviceForm.deviceFileList)
  // 创建一个新数组，确保触发响应式更新
  const newImages = [...deviceForm.deviceFileList]

  // 查找是否已存在 fileType 为 'MARK_IMG' 的图片
  const markImgIndex = newImages.findIndex((item) => item.fileType === 'MARK_IMG')

  if (markImgIndex !== -1) {
    // 如果存在，则替换该图片
    newImages[markImgIndex] = {
      ...resData,
      fileType: 'MARK_IMG',
    }
  } else {
    // 如果不存在，则新增图片
    newImages.push({
      ...resData,
      fileType: 'MARK_IMG',
    })
  }

  deviceForm.deviceFileList = newImages
  console.log('handleIdentifyImage-newImages', deviceForm.deviceFileList)
}
// 设备类型选择变更处理函数
const handleDeviceTypeChange = (e) => {
  console.log('handleDeviceTypeChange-e', e)
  deviceForm.shelfLifeYear = e?.selectedObj?.shelfLifeYear || ''
  deviceForm.scrapLifeYear = e?.selectedObj?.scrapLifeYear || ''
}

// 入库类型选择变更处理函数
const handleDeviceInTypeChange = (e) => {
  console.log('handleDeviceInTypeChange-e', e)
  // 从 e.value 中提取前半部分（以 "_" 分割）
  if (e && e.value) {
    const parts = e.value.split('_')
    if (parts.length > 0) {
      // 个人暂存入库 不用同步库房类型
      if (parts[0] === 'STASH') {
        deviceForm.warehouse = ''
        return
      }

      // 归还入库 默认入库库房为 旧设备库
      if (parts[0] === 'RETURN') {
        deviceForm.warehouse = 'OLD'
      } else {
        // 获取第一部分并赋值给 deviceForm.warehouse
        deviceForm.warehouse = parts[0]
      }
    }
  }
}

// 获取客户商列表函数
const fetchCustomerList = async () => {
  try {
    const response = await getCustomerList({ data: { name: customerName.value } })
    const { data } = response
    customerOptions.value = data.result.map((item) => ({
      label: item.name,
      value: item.customerTenantId,
    }))
    setTimeout(() => {
      deviceForm.customerTenantId = data?.result?.[0]?.customerTenantId || ''
    }, 500)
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
    const response = await getCustomerBranchList({ customerTenantId, customerId: customerId.value })
    const { data } = response
    // 更新机构列表数据
    orderOrgOptions.value = data.result || []
    setTimeout(() => {
      deviceForm.customerOrderOrgId = data?.result?.[0]?.orgId || data?.result?.[0]?.id || ''
    }, 500)
    // deviceForm.customerOrderOrgId = data?.result?.[0]?.orgId || data?.result?.[0]?.id || ''
    console.log('获取机构网点列表成功：', orderOrgOptions.value, deviceForm.customerOrderOrgId)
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

// 选择器确认处理
const onEntryTypeConfirm = (e) => {
  deviceForm.deviceInType = e.value[0]
  showEntryTypePicker.value = false
}

const onWarehouseConfirm = (e) => {
  deviceForm.warehouse = e.value[0]
  showWarehousePicker.value = false
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 获取客户商ID
const getCustomerId = async () => {
  await httpGet('/drsp_elf/bank/tenant/key_info', {
    key: 'default_pilot_customer_id',
  })
    .then((response) => {
      customerId.value = response.data || ''
      // 根据接口出参定义检查code值
      // if (response && response.code === 0) {
      //   uni.showToast({
      //     title: '入库成功',
      //     icon: 'success',
      //   })
      //   // resetForm()
      //   setTimeout(() => {
      //     uni.navigateBack()
      //   }, 1500)
      // } else {
      //   uni.showToast({
      //     title: response.msg || '入库失败',
      //     icon: 'none',
      //   })
      // }
    })
    .catch((error) => {
      // uni.showToast({
      //   title: '入库失败，请稍后再试',
      //   icon: 'none',
      // })
    })
    .finally(() => {
      // submitLoading.value = false
    })
}

// 获取客户商名称
const getCustomerName = async () => {
  await httpGet('/drsp_elf/bank/tenant/key_info', {
    key: 'default_pilot_customer_tenant_name',
  })
    .then((response) => {
      customerName.value = response.data || ''
      // 根据接口出参定义检查code值
      // if (response && response.code === 0) {
      //   uni.showToast({
      //     title: '入库成功',
      //     icon: 'success',
      //   })
      //   // resetForm()
      //   setTimeout(() => {
      //     uni.navigateBack()
      //   }, 1500)
      // } else {
      //   uni.showToast({
      //     title: response.msg || '入库失败',
      //     icon: 'none',
      //   })
      // }
    })
    .catch((error) => {
      // uni.showToast({
      //   title: '入库失败，请稍后再试',
      //   icon: 'none',
      // })
    })
    .finally(() => {
      // submitLoading.value = false
    })
}

// 表单提交
const submitForm = () => {
  if (!entryTypeOptions.value || entryTypeOptions.value.length === 0) {
    uni.showToast({
      title: '该资产目前状态无法进行入库操作！',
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

  console.log('submitForm-deviceForm', deviceForm)

  // 使用Promise风格验证表单
  formRef.value
    .validate()
    .then((res) => {
      console.log('submitForm-res', res)
      // 准备提交的表单数据
      const requestData = cloneDeep(deviceForm)

      // 处理复选框值为数字
      requestData.isTemporaryStorage = deviceForm.isTemporaryStorage.includes('personal') ? 1 : 0

      submitLoading.value = true
      // 没有填所属机构，就默认和下单机构保持一致
      if (isEmpty(requestData.customerOrgId)) {
        requestData.customerOrgId = requestData.customerOrderOrgId
      }

      // 图片数据处理
      if (requestData.deviceFileList && requestData.deviceFileList.length > 0) {
        requestData.deviceFileList = requestData.deviceFileList.map((item) => {
          return {
            fileId: item.fileId,
            fileType: item.fileType,
            url: item.url,
          }
        })
      }

      console.log('requestData', requestData)
      // 调用设备入库接口
      httpPost('/drsp_asset/device/in', requestData)
        .then((response) => {
          console.log('设备入库响应：', response)
          // 根据接口出参定义检查code值
          if (response && response.code === 0) {
            uni.showToast({
              title: '入库成功',
              icon: 'success',
            })
            // resetForm()
            setTimeout(() => {
              uni.navigateBack()
            }, 1500)
          } else {
            uni.showToast({
              title: response.msg || '入库失败',
              icon: 'none',
            })
          }
        })
        .catch((error) => {
          console.error('设备入库失败：', error)
          uni.showToast({
            title: '入库失败，请稍后再试',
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
const openScanModal = () => {
  if (scanModalRef.value) {
    scanModalRef.value.startScanning()
    // scanModalVisible.value = true
  }
}

// 获取设备详情
const getDeviceDetail = async (deviceNum) => {
  const res = await getDeviceDetailByNum({ fixedAssetNum: deviceNum })
  console.log('设备详情：', res)
  if (res && res.code === 0) {
    const { data } = res
    // 如果固定资产标签号 未绑定 设备
    // if (!data.deviceId) {
    if (!data) {
      isAssetNumBindDevice.value = false
      // 入库类型, 可操作新购入库、旧件入库和维修入库
      const noDeviceEntryTypeOptionsList = cloneDeep(entryTypeOptionsList)
      entryTypeOptions.value = noDeviceEntryTypeOptionsList.filter((item) =>
        ['NEW_IN', 'OLD_IN', 'REPAIR_IN'].includes(item.value),
      )
      console.log('entryTypeOptions', entryTypeOptions.value)
      // 是否入库个人暂存库，默认勾选
      deviceForm.isTemporaryStorage = ['personal']
      // 如果固定资产标签号 绑定了 设备
    } else {
      // 将接口返回的数据赋值给表单
      Object.keys(deviceForm).forEach((key) => {
        deviceForm[key] = res.data[key]
      })
      // 除了 所在库房/入库类型/入库库房 其他字段都不可编辑
      isAssetNumBindDevice.value = true
      const bindDeviceEntryTypeOptions = []
      // 如果 不在个人暂存库，入库类型 可以选 "个人暂存入库"; 否则 入库类型 不可选 "个人暂存入库"
      if (!data.engineerInfo) {
        bindDeviceEntryTypeOptions.push({ label: '个人暂存入库', value: 'STASH_IN' })
        deviceForm.isTemporaryStorage = []
      } else {
        deviceForm.isTemporaryStorage = ['personal']
      }
      // 根据 所在库房 判断 可操作入库类型
      switch (data.warehouseType) {
        case 'OLD': // 旧设备库
          bindDeviceEntryTypeOptions.push({ label: '维修入库', value: 'REPAIR_IN' })
          break
        case 'REPAIR': // 待修库
          bindDeviceEntryTypeOptions.push({ label: '归还入库', value: 'RETURN_IN' })
          break
        // case 'INVENTORY': // 排查库
        //   bindDeviceEntryTypeOptions.push({ label: '排查入库', value: 'CHECK_IN' })
        // break
        default:
          break
      }
      // 使用getUserInfo中的数据
      const userInfo = getUserInfo()
      if (userInfo) {
        deviceForm.inWarehouseName = userInfo.realName || ''
        deviceForm.inWarehouseOrgName = userInfo.orgName || ''
        deviceForm.inWarehouseContactTel = userInfo.contactTel || userInfo.phone || ''
      }
      entryTypeOptions.value = bindDeviceEntryTypeOptions // 绑定设备入库类型
      if (!entryTypeOptions.value || entryTypeOptions.value.length === 0) {
        uni.showToast({
          title: '该资产目前状态无法进行入库操作！',
          duration: 3000,
          icon: 'none',
        })
      }
      // 设置设备图片列表
      deviceForm.deviceFileList = data.deviceFileList || []
    }

    // await handleCustomerChange({ value: deviceForm.customerTenantId }) // 客户商选择变更处理函数
    // 下单机构+所属机构 模拟选中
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
        deviceForm.fixedAssetNum = deviceNum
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
      // const deviceNum = 'E281D061200064349976E45D'
      // deviceForm.fixedAssetNum = deviceNum
      // getDeviceDetail(deviceNum)
      // 关闭加载提示
      uni.hideLoading()
      console.log('扫描结束')
    },
  })
}

// 处理扫描弹窗确认事件
const handleScanModalConfirm = (results) => {
  // 将所有识别结果应用到表单
  results.forEach((result) => {
    if (result.key && !isEmpty(result.value)) {
      deviceForm[result.key] = result.value
    }
  })
}

// 处理扫描弹窗单个结果使用事件
const handleScanModalUseResult = (result) => {
  if (result.key && !isEmpty(result.value)) {
    deviceForm[result.key] = result.value
  }
}

// 下单机构选择变更处理函数
const onOrderOrgChange = (e, isFromUser = false) => {
  console.log('onOrderOrgChange-e', e, isFromUser)
  ownerOrgOptions.value = e ? [e] : [] // 所属机构
  deviceForm.customerOrderOrgId = e.orgId || e.id
  if (isFromUser) {
    deviceForm.customerOrgId = ''
  }
}

// 所属机构选择变更处理函数
const onBelongOrgChange = (e) => {
  console.log('onBelongOrgChange-e', e)
  deviceForm.customerOrgId = e.orgId || e.id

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

// 跳转到相机页面
const navigateToCamera = (source = 'camera') => {
  // 直接使用扫描模态框组件的方法
  if (scanModalRef.value) {
    scanModalRef.value.startScanning()
  }
}

// 数据初始化
onLoad(async () => {
  await getCustomerName() // 获取客户商名称
  await getCustomerId() // 获取客户商ID
  fetchCustomerList() // 获取客户商列表
  fetchManufacturerList() // 获取制造商列表
  fetchProductList() // 获取产品列表
  // fetchWarehouseList() // 获取库房列表

  // 使用getUserInfo中的数据
  const userInfo2 = getUserInfo()
  if (userInfo2) {
    deviceForm.inWarehouseName = userInfo2.realName || ''
    deviceForm.inWarehouseOrgName = userInfo2.orgName || ''
    deviceForm.inWarehouseContactTel = userInfo2.contactTel || userInfo2.phone || ''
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
