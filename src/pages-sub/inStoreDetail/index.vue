<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '入库详情',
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
    <uv-navbar title="入库详情" @leftClick="goBack"></uv-navbar>

    <!-- 内容区域 -->
    <view class="pb-[200rpx] bg-[#F5F7FB] border-1 border-solid border-[#F5F7FB]">
      <!-- 设备状态卡片 -->
      <view class="status-card bg-white rounded-[24rpx] shadow-sm mx-[24rpx] my-[24rpx] p-[40rpx]">
        <view class="text-[36rpx] font-semibold text-gray-800 ellipsis">
          {{ deviceForm.deviceName || '--' }}
        </view>
        <view class="grid grid-cols-3 gap-[24rpx] my-[24rpx] flex items-center justify-between">
          <!-- 设备状态 -->
          <view class="status-item flex flex-col items-center">
            <view class="status-label text-[28rpx] text-gray-500 mb-[8rpx]">设备状态</view>
            <view class="status-value text-[32rpx] text-gray-800">
              {{ deviceForm.statusName || '--' }}
            </view>
          </view>

          <!-- 所在库房 -->
          <view class="status-item flex flex-col items-center">
            <view class="status-label text-[28rpx] text-gray-500 mb-[8rpx]">所在库房</view>
            <view class="status-value text-[32rpx] text-gray-800">
              {{ deviceForm.warehouseTypeName || '--' }}
            </view>
          </view>

          <!-- 负责人 -->
          <view class="status-item flex flex-col items-center">
            <view class="status-label text-[28rpx] text-gray-500 mb-[8rpx]">负责人</view>
            <view class="status-value text-[32rpx] text-gray-800">
              {{ deviceForm.engineerInfo?.engineerName || '--' }}
            </view>
          </view>
        </view>
        <view class="flex items-center justify-between mb-[16rpx]">
          <button
            class="status-action-btn flex flex-1 items-center mr-[32rpx] justify-center px-[32rpx] py-[16rpx] bg-blue-50 text-blue-500 rounded-[12rpx] text-[28rpx] font-medium"
            @click="deviceEdit"
          >
            <view
              class="i-carbon-edit w-[50rpx] h-[50rpx] text-[#888] text-blue-500 mr-[12rpx]"
            ></view>
            <view class="text-blue-500 text-[28rpx]">编辑</view>
          </button>
          <button
            class="status-action-btn flex flex-1 items-center justify-center px-[32rpx] py-[16rpx] bg-blue-50 text-blue-500 rounded-[12rpx] text-[28rpx] font-medium"
            @click="deviceDelete"
          >
            <view
              class="i-carbon-trash-can w-[50rpx] h-[50rpx] text-[#888] text-[#e45656] mr-[12rpx]"
            ></view>
            <view class="text-[#e45656] text-[28rpx]">删除</view>
          </button>
        </view>
      </view>
      <detailForm :deviceForm="deviceForm" :isImgShow="true" />
    </view>
    <!-- 删除确认弹窗 -->
    <uv-modal
      ref="deleteModal"
      title="删除确认"
      @confirm="confirmDelete"
      :asyncClose="true"
      @cancel="cancelDelete"
      :showCancelButton="true"
    >
      <view class="text-[32rpx]">
        确定要删除设备
        <text class="text-blue-500">{{ deviceForm.deviceName || '' }}</text>
        吗？
      </view>
    </uv-modal>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
// import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
// import { entryTypeOptions as entryTypeOptionsList } from '@/utils/dataDict'
// 导入新封装的API请求函数
import {
  // getCustomerList,
  // getCustomerBranchList,
  // getManufacturerList,
  // getProductList,
  getDeviceDetailById,
  deleteDevice,
  // getWarehouseList,
  // getDeviceLogPage,
} from '@/service/app/store'
// import DatePicker from '@/components/form/datePicker.vue'
// import { deleteDevice } from '@/service/app/store'
import detailForm from '@/businessCom/store/detailForm.vue'

// 从store获取用户信息
// const userStore = useUserStore()
// const storeUserInfo = computed(() => userStore.userInfo)

// console.log('storeUserInfo', storeUserInfo.value)

// 获取屏幕安全区域尺寸
const { safeAreaInsets } = uni.getWindowInfo()

// 删除确认弹窗引用
const deleteModal = ref(null)

// 设备编辑方法
const deviceEdit = () => {
  uni.redirectTo({
    url: `/pages-sub/inStoreEdit/index?id=${deviceForm.deviceId}&subType=${pageOptions.value.subType}`,
  })
}

// 设备删除方法
const deviceDelete = () => {
  nextTick(() => {
    deleteModal.value?.open()
  })
}

// 确认删除
const confirmDelete = async () => {
  // 调用删除API
  const res = await deleteDevice({
    deviceId: deviceForm.deviceId,
  })

  if (res.code === 0) {
    // 关闭确认框
    deleteModal.value?.close()

    // 显示删除成功提示
    uni.showToast({
      title: '删除成功',
      icon: 'success',
      duration: 2000,
    })

    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    // 删除失败
    uni.showToast({
      title: res.msg || '删除失败',
      icon: 'none',
      duration: 2000,
    })
    deleteModal.value?.close()
  }
}

// 取消删除
const cancelDelete = () => {
  deleteModal.value?.close()
}
// 设备详情表单
const deviceForm = reactive({
  // 基础信息
  statusName: '', // 设备状态
  deviceName: '', // 设备名称
  warehouseTypeName: '', // 所在库房类型名称
  engineerInfo: {
    engineerName: '', // 安装工程师名称
  }, // 安装工程师信息
  // 设备信息
  deviceId: '', // 设备ID
  deviceSn: '', // 设备序列号
  fixedAssetNum: '', // 资产标签号
  specification: '', // 型号规格
  manufacturerId: '', // 制造商ID
  productId: '', // 产品ID
  shelfLifeYear: '', // 保质期
  scrapLifeYear: '', // 报废年限
  // 安装信息 + 联网信息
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
  // 所有者信息
  customerTenantId: '', // 客户商ID
  customerOrgId: '', // 所属机构ID
  customerOrderOrgId: '', // 下单机构ID
  customerContact: '', // 联系人员
  customerOrderOrgName: '', // 下单机构名称
  customerOrgName: '', // 所属机构名称
  deviceFileList: [], // 设备图片列表
})

// 操作历史
// const operationHistory = ref([
// {
//   createTime: '2023-05-15 10:30',
//   operator: '王工程师',
//   operationTypeName: '设备安装',
//   remark: '设备已由王工程师安装于现金区一号柜台',
// }
// ])

// const manufacturerOptions = ref([]) // 制造商
// const deviceTypeOptions = ref([]) // 设备类型
// const orderOrgOptions = ref([]) // 下单机构
// const ownerOrgOptions = ref([]) // 所属机构
// const customerOptions = ref([]) // 客户商
// 选择器状态
// const showEntryTypePicker = ref(false)
// const showWarehousePicker = ref(false)
// 选择器选项
// const entryTypeOptions = ref(entryTypeOptionsList) // 入库类型
// const warehouseOptions = ref([])

// 获取客户商列表函数
// const fetchCustomerList = async () => {
//   try {
//     const response = await getCustomerList({ data: {} })
//     const { data } = response
//     customerOptions.value = data.result.map((item) => ({
//       label: item.name,
//       data: item.customerTenantId,
//     }))
//   } catch (error) {
//     console.error('获取客户商列表失败：', error)
//     uni.showToast({
//       title: '获取客户商列表失败',
//       icon: 'none',
//     })
//   }
// }

// // 获取制造商列表函数
// const fetchManufacturerList = async () => {
//   try {
//     const response = await getManufacturerList({ data: {} })
//     const { data } = response
//     manufacturerOptions.value = data.result.map((item) => ({
//       label: item.manufacturerName,
//       value: item.manufacturerId,
//     }))
//   } catch (error) {
//     console.error('获取制造商列表失败：', error)
//     uni.showToast({
//       title: '获取制造商列表失败',
//       icon: 'none',
//     })
//   }
// }

// 获取产品列表函数
// const fetchProductList = async () => {
//   try {
//     const response = await getProductList({ data: {} })
//     const { data } = response
//     deviceTypeOptions.value = data.result.map((item) => ({
//       label: item.productName,
//       value: item.productId,
//     }))
//   } catch (error) {
//     console.error('获取产品列表失败：', error)
//     uni.showToast({
//       title: '获取产品列表失败',
//       icon: 'none',
//     })
//   }
// }

// // 获取设备操作日志函数
// const getDeviceLogPages = async (deviceId) => {
//   const res = await getDeviceLogPage({
//     data: { pageNo: 1, pageSize: 5, deviceId },
//   })
//   if (res && res.code === 0) {
//     operationHistory.value = res.data.result || []
//   } else {
//     uni.showToast({
//       title: res.msg || '获取设备操作日志失败',
//       icon: 'none',
//     })
//   }
// }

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

// 获取设备详情的函数
const fetchDeviceDetail = (deviceId) => {
  if (!deviceId) {
    uni.showToast({
      title: '获取设备详情失败：设备ID为空',
      icon: 'none',
    })
    return
  }
  uni.showLoading({
    title: '数据加载中',
  })
  getDeviceDetailById({ deviceId })
    .then((res) => {
      if (res && res.code === 0) {
        console.log('获取设备详情成功', res.data)
        Object.keys(deviceForm).forEach((key) => {
          if (key === 'deviceInstallationInfo') {
            Object.keys(deviceForm[key]).forEach((subkey) => {
              deviceForm[key][subkey] = res?.data?.[key]?.[subkey]
            })
          } else {
            deviceForm[key] = res?.data?.[key]
          }
        })
        deviceForm.deviceFileList = res?.data?.deviceFileList || []
        console.log('deviceForm123123', deviceForm)
      } else {
        uni.showToast({
          title: '获取设备详情失败',
          icon: 'none',
        })
      }
    })
    .finally(() => {
      uni.hideLoading()
    })
}
// 页面参数
const pageOptions = ref({
  id: '', // 设备ID
  subType: '', // 入库类型
})
// 数据初始化
onLoad((options) => {
  console.log('onLoad-options', options)
  pageOptions.value.id = options.id
  pageOptions.value.subType = options.subType
  // fetchCustomerList() // 获取客户商列表
  // fetchManufacturerList() // 获取制造商列表
  // fetchProductList() // 获取产品列表
  // fetchWarehouseList() // 获取库房列表
  // // 如果传入了设备ID，则获取设备详情
  if (options && options.id) {
    fetchDeviceDetail(options.id)
    // getDeviceLogPages(options.id)
  }
})

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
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
  justify-content: flex-end;
  width: 100%;
}

.status-action-btn {
  padding: 12rpx 24rpx;
}
</style>
