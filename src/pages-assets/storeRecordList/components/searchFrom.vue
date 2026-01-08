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
          <!-- <view class="filter-form grid gap-[16rpx]"> -->
          <!-- 使用封装的日期范围组件 -->
          <DateRange v-model="filterValues.dateRange" @change="onDateRangeChange" />

          <!-- 客户机构选择 -->
          <!-- <OrgPicker
            label="所属机构"
            :data="null"
            placeholder="请选择所属机构"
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

          <!-- 客户租户选择 -->
          <!-- <OrgPicker
            label="所属租户"
            :data="null"
            placeholder="请选择所属租户"
            @change="onTenantChange"
          /> -->

          <!-- 库房选择 -->
          <Select
            label="所在库房"
            v-model="filterValues.warehouseType"
            :options="warehouseOptions"
            placeholder="请选择库房"
            @change="onWarehouseChange"
          />

          <!-- 设备类型选择 -->
          <Select
            label="设备类型"
            v-model="filterValues.productId"
            :options="productOptions"
            placeholder="请选择设备类型"
            @change="onProductChange"
          />

          <!-- 出入库类型选择 -->
          <!-- <Select
            label="操作类型"
            v-model="filterValues.type"
            :options="typeOptions"
            placeholder="请选择出入库类型"
            @change="onTypeChange"
          /> -->

          <!-- 出入库子类型选择 -->
          <Select
            label="操作类型"
            v-model="filterValues.subType"
            :options="inOutTypeOptions"
            placeholder="请选择出入库子类型"
            @change="onSubTypeChange"
          />
          <!-- </view> -->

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
import { inOutTypeOptions, warehouseTypeOptions } from '@/utils/dataDict'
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
      type: '',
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
  type: props.initialValues.type || '',
  subType: props.initialValues.subType || '',
  customerOrgId: props.initialValues.customerOrgId || '',
  customerTenantId: props.initialValues.customerTenantId || '',
})

// 库房类型
const warehouseOptions = ref(warehouseTypeOptions)
// 产品类型
const productOptions = ref([{ label: '全部', value: '' }])
// 出入库类型
// const typeOptions = ref([
//   { label: '全部', value: '' },
//   { label: '入库', value: 'IN' },
//   { label: '出库', value: 'OUT' },
// ])
// // 出入库子类型
// const subTypeOptions = ref([
//   { label: '全部', value: '' },
//   { label: '新设备入库', value: 'NEW_IN' },
//   { label: '旧件入库', value: 'OLD_IN' },
// ])

// 初始化数据
onLoad(() => {
  // 获取设备类型列表
  fetchProductTypes()
  // 获取机构网点列表
  fetchBranchList()
  // 获取库房列表
  // fetchWarehouseList()
})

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

// 获取产品类型列表
const fetchProductTypes = async () => {
  try {
    // 使用getProductList方法获取设备类型数据
    const res = await getProductList({})

    if (res.code === 0 && Array.isArray(res.data)) {
      // 将接口返回的数据转换为选择器需要的格式
      const types = res.data.map((item) => ({
        label: item.productName || '',
        value: item.productId || '',
      }))
      // 确保"全部"选项在最前面
      productOptions.value = [{ label: '全部', value: '' }, ...types]
    }
  } catch (error) {
    console.error('获取产品类型失败', error)
  }
}

// 日期范围变更处理函数
const onDateRangeChange = (dateRange) => {
  filterValues.dateRange = dateRange
  emitFilterChange()
}

// 所属机构变更处理函数
const onOrgChange = (e) => {
  filterValues.customerOrgId = e.orgId
  emitFilterChange()
}

// 所属租户变更处理函数
const onTenantChange = (e) => {
  filterValues.customerTenantId = e.tenantId
  emitFilterChange()
}

// 选择变更处理函数
const onWarehouseChange = (e) => {
  filterValues.warehouseType = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onProductChange = (e) => {
  filterValues.productId = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onTypeChange = (e) => {
  filterValues.type = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onSubTypeChange = (e) => {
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
    type: filterValues.type,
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

// 筛选条件变化时触发事件
const emitFilterChange = () => {
  // const filters = {
  //   beginTime: filterValues.dateRange.startDate,
  //   endTime: filterValues.dateRange.endDate,
  //   warehouseId: filterValues.warehouseId,
  //   productId: filterValues.productId,
  //   type: filterValues.type,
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
