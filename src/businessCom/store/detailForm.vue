<template>
  <view>
    <uv-form
      labelPosition="top"
      ref="formRef"
      :model="deviceForm"
      :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
    >
      <!-- 设备信息表单 -->
      <Card ref="deviceInfoRef" :defaultExpanded="true">
        <template #title>设备信息</template>
        <template #content>
          <FormInput
            :modelValue="deviceForm?.fixedAssetNum"
            label="资产标签号"
            prop="fixedAssetNum"
            disabled
            clearable
            :maxlength="50"
            textMode
          ></FormInput>

          <FormInput
            :modelValue="deviceForm?.deviceSn"
            label="设备编号"
            prop="deviceSn"
            disabled
            clearable
          ></FormInput>

          <FormInput
            :modelValue="deviceForm?.deviceName"
            label="设备名称"
            prop="deviceName"
            disabled
            clearable
          ></FormInput>

          <FormInput
            :modelValue="deviceForm?.specification"
            label="型号规格"
            prop="specification"
            disabled
            clearable
          ></FormInput>

          <Select
            label="制造商"
            :modelValue="deviceForm?.manufacturerId"
            :options="manufacturerOptions"
            prop="manufacturerId"
            disabled
          ></Select>

          <Select
            label="设备类型"
            :modelValue="deviceForm?.productId"
            :options="deviceTypeOptions"
            prop="productId"
            disabled
          ></Select>

          <FormInput
            :modelValue="deviceForm?.shelfLifeYear"
            label="保质期"
            type="number"
            prop="shelfLifeYear"
            clearable
            disabled
          ></FormInput>

          <FormInput
            :modelValue="deviceForm?.scrapLifeYear"
            label="报废年限"
            type="number"
            prop="scrapLifeYear"
            clearable
            disabled
          ></FormInput>

          <ImageUpload
            v-if="isImgShow"
            v-model="deviceForm.deviceFileList"
            label="图片"
            prop="deviceFileList"
            disabled
          ></ImageUpload>
        </template>
      </Card>

      <!-- 安装信息表单 -->
      <Card ref="installInfoRef" :defaultExpanded="true">
        <template #title>安装信息</template>
        <template #content>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.installationArea"
            label="安装区域"
            prop="installationArea"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.installationLocation"
            label="安装位置"
            prop="installationLocation"
            clearable
            disabled
          ></FormInput>
          <DatePicker
            :modelValue="deviceForm?.deviceInstallationInfo?.installationTime"
            label="安装时间"
            placeholder="请选择安装时间"
            prop="installationTime"
            mode="date"
            format="yyyy-MM-dd"
            clearable
            disabled
          ></DatePicker>
          <!-- <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.installationTime"
            label="安装时间"
            prop="installationTime"
            clearable
            disabled
          ></FormInput> -->
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.installationEngineer"
            label="安装工程商"
            prop="installationEngineer"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.installer"
            label="安装人员"
            prop="installer"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.acceptancePersonnel"
            label="验收人员"
            prop="acceptancePersonnel"
            clearable
            disabled
          ></FormInput>
        </template>
      </Card>

      <!-- 联网信息表单 -->
      <Card ref="networkInfoRef" :defaultExpanded="true">
        <template #title>联网信息</template>
        <template #content>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.ip"
            label="IP"
            prop="ip"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.mac"
            label="MAC"
            prop="mac"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.channel"
            label="通道"
            prop="channel"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.deviceInstallationInfo?.networkType"
            label="入网方式"
            prop="networkType"
            clearable
            disabled
          ></FormInput>
        </template>
      </Card>
      <!-- 所有者信息表单 -->
      <Card ref="ownerInfoRef" :defaultExpanded="true">
        <template #title>所有者信息</template>
        <template #content>
          <FormInput
            :modelValue="deviceForm?.customerOrderOrgName"
            label="下单机构"
            prop="customerOrderOrgName"
            clearable
            disabled
          ></FormInput>
          <FormInput
            :modelValue="deviceForm?.customerOrgName"
            label="所属机构"
            prop="customerOrgName"
            clearable
            disabled
          ></FormInput>
          <!-- <OrgPicker
              label="下单机构"
              :data="orderOrgOptions"
              v-model="deviceForm.customerOrderOrgId"
              prop="customerOrderOrgId"
              disabled
            />

            <OrgPicker
              label="所属机构"
              :data="ownerOrgOptions"
              v-model="deviceForm.customerOrgId"
              prop="customerOrgId"
              disabled
            /> -->

          <FormInput
            :modelValue="deviceForm?.customerContact"
            label="联系人员"
            prop="customerContact"
            clearable
            disabled
          ></FormInput>
        </template>
      </Card>
      <!-- 操作历史信息 -->
      <Card ref="operationHistoryRef" :defaultExpanded="true">
        <template #title>操作历史</template>
        <template #content>
          <view class="">
            <view v-if="operationHistory && operationHistory.length > 0">
              <view
                v-for="(item, index) in operationHistory"
                :key="index"
                class="flex flex-col items-start pb-[16rpx] mb-[16rpx] border-b border-b-dashed border-b-[#eef2f6] border-b-2 last:border-none"
              >
                <view class="flex items-center justify-between w-full">
                  <view class="w-[400rpx] flex-shrink-0 text-[28rpx] text-[#64748b]">
                    {{ formatDate(item.createTime, 'yyyy-MM-dd hh:mm') }}
                  </view>
                  <view class="text-[28rpx] text-[#64748b]">{{ item.operator }}</view>
                </view>
                <view class="text-[30rpx] font-semibold text-[#1e293b] mb-[8rpx]">
                  {{ item.operationTypeName }}
                </view>
                <view class="text-[28rpx] text-[#64748b]">{{ item.remark }}</view>
              </view>
            </view>
            <!-- 无数据时显示 -->
            <uv-empty v-else mode="history"></uv-empty>
          </view>
        </template>
      </Card>
    </uv-form>
  </view>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
import { formatDate } from '@/utils/index'
// import { entryTypeOptions as entryTypeOptionsList } from '@/utils/dataDict'
// 导入新封装的API请求函数
import {
  getCustomerList,
  //   getCustomerBranchList,
  getManufacturerList,
  getProductList,
  //   getDeviceDetailById,
  //   getWarehouseList,
  getDeviceLogPage,
} from '@/service/app/store'
// 引入卡片组件
import Card from '@/components/card/index.vue'
// 引入表单组件
import FormInput from '@/components/form/formInput.vue'
import Select from '@/components/form/select.vue'
import DatePicker from '@/components/form/datePicker.vue'
import ImageUpload from '@/components/form/imageUpload.vue'



// 表单引用
const formRef = ref(null)

// 卡片引用
const deviceInfoRef = ref(null)
const ownerInfoRef = ref(null)

// 设备详情表单
const props = defineProps({
  deviceForm: {
    type: Object,
    default: () => ({}),
  },
  isImgShow: {
    type: Boolean,
    default: false,
  },
})
const deviceForm = computed(() => props.deviceForm)

// 操作历史
const operationHistory = ref([
  // {
  //   createTime: '2023-05-15 10:30',
  //   operator: '王工程师',
  //   operationTypeName: '设备安装',
  //   remark: '设备已由王工程师安装于现金区一号柜台',
  // }
])

const manufacturerOptions = ref([]) // 制造商
const deviceTypeOptions = ref([]) // 设备类型
// const orderOrgOptions = ref([]) // 下单机构
// const ownerOrgOptions = ref([]) // 所属机构
const customerOptions = ref([]) // 客户商
// 选择器状态
// const showEntryTypePicker = ref(false)
// const showWarehousePicker = ref(false)
// 选择器选项
// const entryTypeOptions = ref(entryTypeOptionsList) // 入库类型
// const warehouseOptions = ref([])

// 获取客户商列表函数
const fetchCustomerList = async () => {
  try {
    const response = await getCustomerList({ data: {} })
    const { data } = response
    customerOptions.value = data.result.map((item) => ({
      label: item.name,
      data: item.customerTenantId,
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
    }))
  } catch (error) {
    console.error('获取产品列表失败：', error)
    uni.showToast({
      title: '获取产品列表失败',
      icon: 'none',
    })
  }
}

// 获取设备操作日志函数
const getDeviceLogPages = async (deviceId) => {
  const res = await getDeviceLogPage({
    data: { pageNo: 1, pageSize: 5, deviceId },
  })
  if (res && res.code === 0) {
    operationHistory.value = res.data.result || []
  } else {
    uni.showToast({
      title: res.msg || '获取设备操作日志失败',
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

// 数据初始化
onLoad((options) => {
  // 从store获取用户信息（在生命周期钩子中调用）
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)
  console.log('storeUserInfo', storeUserInfo.value)

  fetchCustomerList() // 获取客户商列表
  fetchManufacturerList() // 获取制造商列表
  fetchProductList() // 获取产品列表
  // fetchWarehouseList() // 获取库房列表

  // 如果传入了设备ID，则获取设备详情
  if (options && options.id) {
    // fetchDeviceDetail(options.id)
    getDeviceLogPages(options.id)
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

.status-card {
  padding: 24rpx;
}

.grid-cols-3 {
  grid-template-columns: 1fr;
  gap: 20rpx;
}

.status-item {
  width: 100%;
}

.status-actions {
  width: 100%;
  justify-content: flex-end;
}

.status-action-btn {
  padding: 12rpx 24rpx;
}
</style>
