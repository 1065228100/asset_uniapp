<template>
  <uv-overlay :show="show" @click="closePopup" opacity="0.7">
    <view class="filter-popup" @click.stop>
      <view
        class="filter-section p-[32rpx] bg-white rounded-[12rpx] shadow-sm w-[650rpx] max-h-[80vh] overflow-y-auto"
      >
        <view
          class="filter-header flex justify-between items-center mb-[16rpx] pb-[12rpx] border-b border-[#eef2f6]"
        >
          <view class="filter-title text-[32rpx] font-semibold text-[#1e293b] flex items-center">
            <view class="w-[8rpx] h-[32rpx] bg-[#4080ff] rounded-[4rpx] mr-[16rpx]"></view>
            查询条件
          </view>
          <view class="close-btn" @click="closePopup">
            <uv-icon name="close" color="#64748b" size="20"></uv-icon>
          </view>
        </view>
        <uv-form
          labelPosition="top"
          ref="form"
          :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
        >
          <!-- 使用封装的日期范围组件 -->
          <DateRange v-model="filterValues.dateRange" @change="onDateRangeChange" />

          <!-- 组织机构选择 -->
          <!-- <OrgPicker
            label="组织机构"
            :data="null"
            placeholder="请选择组织机构"
            @change="onOrgChange"
          /> -->

          <OrgPicker
            ref="ownerOrgPickerRef"
            label="所属机构"
            :data="ownerOrgOptions"
            placeholder="请选择所属机构"
            @change="onOrgChange"
            v-model="filterValues.customerOrgId"
            :id="filterValues.customerOrgId"
            prop="customerOrgId"
          />

          <!-- 库房选择 -->
          <Select
            label="库房"
            v-model="filterValues.warehouseType"
            :options="warehouseOptions"
            placeholder="请选择库房"
            @change="onWarehouseChange"
          />

          <!-- 产品类型选择 -->
          <Select
            label="设备类型"
            v-model="filterValues.productId"
            :options="deviceTypeOptions"
            placeholder="请选择设备类型"
            @change="onDeviceTypeChange"
          />

          <!-- 出库类型选择 -->
          <Select
            label="出库类型"
            v-model="filterValues.subType"
            :options="operationTypeOptions"
            placeholder="请选择出库类型"
            @change="onOperationTypeChange"
          />

          <!-- 底部查询按钮 -->
          <view
            class="footer-actions flex justify-center mt-[32rpx] pt-[16rpx] border-t border-[#eef2f6]"
          >
            <uv-button
              type="primary"
              @click="searchAndClose"
              customStyle="width: 200rpx; height: 72rpx;"
            >
              查询
            </uv-button>
          </view>
        </uv-form>
      </view>
    </view>
  </uv-overlay>
</template>

<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
// 导入日期范围组件
import DateRange from '@/components/form/dateRange.vue'
// 导入选择组件
import Select from '@/components/form/select.vue'
// 导入组织选择组件
import OrgPicker from '@/components/form/orgPicker/index.vue'
// 导入数据字典
import { outTypeOptions, warehouseTypeOptions } from '@/utils/dataDict'
// 导入 http 请求函数
// import { httpGet } from '@/utils/http'
import { onLoad } from '@dcloudio/uni-app'
import { getProductList, getWarehouseList, getProviderMyOrderTree } from '@/service/app/store'
// 所属机构选项
const ownerOrgOptions = ref([])
// 定义组件接收的属性
const props = defineProps({
  initialValues: {
    type: Object,
    default: () => ({
      beginTime: '',
      endTime: '',
      warehouseType: '',
      productId: '',
      subType: '',
      customerOrgId: '',
      customerTenantId: '',
    }),
  },
  show: {
    type: Boolean,
    default: false,
  },
})

// 定义组件对外暴露的事件
const emit = defineEmits(['search', 'filterChange', 'close'])

// 筛选值对象
const filterValues = reactive({
  dateRange: {
    startDate: props.initialValues.beginTime || '',
    endDate: props.initialValues.endTime || '',
  },
  warehouseType: props.initialValues.warehouseType || '',
  productId: props.initialValues.productId || '',
  subType: props.initialValues.subType || '',
  customerOrgId: props.initialValues.customerOrgId || '',
  customerTenantId: props.initialValues.customerTenantId || '',
})

// 库房类型
const warehouseOptions = ref(warehouseTypeOptions)
// 设备类型
const deviceTypeOptions = ref([{ label: '全部', value: '' }])
// 出库类型
const operationTypeOptions = ref(outTypeOptions)

// 初始化数据
onLoad(() => {
  // 获取设备类型列表
  fetchDeviceTypes()
  // 获取机构网点列表
  fetchBranchList()
  // 获取库房列表
  // fetchWarehouseList()
})

// 获取机构网点列表函数
const fetchBranchList = async () => {
  try {
    const response = await getProviderMyOrderTree({ params: { includeChildAll: true } })
    const { data } = response
    // 更新机构列表数据
    ownerOrgOptions.value = data.result || []
    console.log('获取机构网点列表成功：', ownerOrgOptions.value)
  } catch (error) {
    console.error('获取机构网点列表失败：', error)
    uni.showToast({
      title: '获取机构网点列表失败',
      icon: 'none',
    })
  }
}

// 获取库房列表
// const fetchWarehouseList = async () => {
//   try {
//     // 使用getWarehouseList方法获取库房数据
//     const res = await getWarehouseList({})

//     if (res.code === 0 && Array.isArray(res.data)) {
//       // 将接口返回的数据转换为选择器需要的格式
//       const warehouses = res.data.map((item) => ({
//         label: item.warehouseName || '',
//         value: item.warehouseId || '',
//       }))
//       // 确保"全部"选项在最前面
//       warehouseOptions.value = [{ label: '全部', value: '' }, ...warehouses]
//     }
//   } catch (error) {
//     console.error('获取库房列表失败', error)
//   }
// }

// 获取设备类型列表
const fetchDeviceTypes = async () => {
  try {
    // 使用getProductList方法获取设备类型数据
    const res = await getProductList({
      // data: {
      //   pageNo: 1,
      //   pageSize: 50,
      // },
    })

    if (res.code === 0 && Array.isArray(res.data)) {
      // 将接口返回的数据转换为选择器需要的格式
      const types = res.data.map((item) => ({
        label: item.productName || '',
        value: item.id || '',
      }))
      // 确保"全部"选项在最前面
      deviceTypeOptions.value = [{ label: '全部', value: '' }, ...types]
    } else {
      // 如果接口返回错误，使用默认值
      // deviceTypeOptions.value = [
      //   { label: '全部', value: '' },
      //   { label: '监控主机', value: '1' },
      //   { label: '报警主机', value: '报警主机' },
      //   { label: '对讲主机', value: '对讲主机' },
      //   { label: '视频物联网检测主机', value: '视频物联网检测主机' },
      //   { label: 'LoRa网关', value: 'LoRa网关' },
      //   { label: '摄像机-枪机', value: '摄像机-枪机' },
      //   { label: '摄像机-球机', value: '摄像机-球机' },
      //   { label: '摄像机-半球', value: '摄像机-半球' },
      //   { label: '摄像机-针孔', value: '摄像机-针孔' },
      //   { label: '硬盘', value: '硬盘' },
      //   { label: '智能空开', value: '智能空开' },
      //   { label: '网络交换机', value: '网络交换机' },
      //   { label: '门禁控制器', value: '门禁控制器' },
      // ]
    }
  } catch (error) {
    console.error('获取设备类型失败', error)
    // 出错时使用默认值
    // deviceTypeOptions.value = [
    //   { label: '全部', value: '' },
    //   { label: '监控主机', value: '监控主机' },
    //   { label: '报警主机', value: '报警主机' },
    //   { label: '对讲主机', value: '对讲主机' },
    //   { label: '视频物联网检测主机', value: '视频物联网检测主机' },
    //   { label: 'LoRa网关', value: 'LoRa网关' },
    //   { label: '摄像机-枪机', value: '摄像机-枪机' },
    //   { label: '摄像机-球机', value: '摄像机-球机' },
    //   { label: '摄像机-半球', value: '摄像机-半球' },
    //   { label: '摄像机-针孔', value: '摄像机-针孔' },
    //   { label: '硬盘', value: '硬盘' },
    //   { label: '智能空开', value: '智能空开' },
    //   { label: '网络交换机', value: '网络交换机' },
    //   { label: '门禁控制器', value: '门禁控制器' },
    // ]
  }
}

// 组织机构变更处理函数
const onOrgChange = (e) => {
  console.log('onOrgChange-e', e, e.orgId)
  filterValues.customerOrgId = e.orgId
  emitFilterChange()
}

// 客户用户变更处理函数
const onTenantChange = (e) => {
  console.log('onTenantChange-e', e, e.tenantId)
  filterValues.customerTenantId = e.tenantId
  emitFilterChange()
}

// 日期范围变更处理函数
const onDateRangeChange = (dateRange) => {
  filterValues.dateRange = dateRange
  emitFilterChange()
}

// 选择变更处理函数
const onWarehouseChange = (e) => {
  filterValues.warehouseType = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onDeviceTypeChange = (e) => {
  filterValues.productId = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onOperationTypeChange = (e) => {
  filterValues.subType = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

// 查询按钮点击事件，并关闭弹窗
const searchAndClose = () => {
  handleSearch()
  closePopup()
}

// 查询按钮点击事件
const handleSearch = () => {
  // 将组件内部的筛选值转换为父组件需要的格式
  const filters = {
    beginTime: filterValues.dateRange.startDate,
    endTime: filterValues.dateRange.endDate,
    warehouseType: filterValues.warehouseType,
    productId: filterValues.productId,
    subType: filterValues.subType,
    customerOrgId: filterValues.customerOrgId,
    customerTenantId: filterValues.customerTenantId,
  }

  // 触发search事件并传递筛选条件
  emit('search', filters)
}

// 关闭弹窗
const closePopup = () => {
  emit('close')
}

// 筛选条件变化时触发事件
const emitFilterChange = () => {
  // const filters = {
  //   beginTime: filterValues.dateRange.startDate,
  //   endTime: filterValues.dateRange.endDate,
  //   warehouseId: filterValues.warehouseId,
  //   productId: filterValues.productId,
  //   subType: filterValues.subType,
  //   customerOrgId: filterValues.customerOrgId,
  //   customerTenantId: filterValues.customerTenantId,
  // }
  // emit('filterChange', filters)
}
</script>

<style lang="scss" scoped>
.filter-popup {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.filter-form {
  grid-template-columns: 1fr;
}

.close-btn {
  width: 44rpx;
  height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  //   background-color: #f1f5f9;
  border-radius: 50%;
}
</style>
