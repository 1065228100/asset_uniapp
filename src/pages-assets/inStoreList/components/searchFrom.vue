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
          <!-- 是否有固定资产标签号 -->
          <Select
            label="是否有固定资产标签号"
            v-model="filterValues.isHasFixedAssetNum"
            :options="hasFixedAssetNumOptions"
            placeholder="请选择"
            @change="onHasFixedAssetNumChange"
          />
          <!-- 关键词搜索 -->
          <FormInput
            v-model="filterValues.keyword"
            label="关键词"
            placeholder="请输入设备名称、型号规格查询"
            prop="keyword"
            clearable
            @input="onKeywordChange"
          ></FormInput>

          <!-- 时间区间查询 -->
          <DateRange v-model="filterValues.dateRange" @change="onDateRangeChange" />

          <!-- 所属机构选择 -->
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

          <!-- 设备类型选择 -->
          <Select
            label="设备类型"
            v-model="filterValues.productId"
            :options="productTypeOptions"
            placeholder="请选择设备类型"
            @change="onProductTypeChange"
          />

          <!-- 操作入库选择 -->
          <Select
            label="入库类型"
            v-model="filterValues.subType"
            :options="subTypeOptions"
            placeholder="请选择入库类型"
            @change="onSubTypeChange"
          />

          <!-- 库房选择 -->
          <Select
            label="库房"
            v-model="filterValues.warehouseType"
            :options="warehouseOptions"
            placeholder="请选择库房"
            @change="onWarehouseChange"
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
// 导入FormInput组件
import FormInput from '@/components/form/formInput.vue'
// 导入数据字典
import { entryTypeOptions, warehouseTypeOptions } from '@/utils/dataDict'
// 导入 http 请求函数
// import { httpGet } from '@/utils/http'
import { onLoad } from '@dcloudio/uni-app'
import { getProductList, getProviderMyOrderTree } from '@/service/app/store'

// 定义组件接收的属性
const props = defineProps({
  initialValues: {
    type: Object,
    default: () => ({
      keyword: '',
      beginTime: '',
      endTime: '',
      warehouseType: '',
      customerOrgId: '',
      customerTenantId: '',
      subType: '',
      productId: '',
      isHasFixedAssetNum: '',
    }),
  },
  show: {
    type: Boolean,
    default: false,
  },
})

// 定义组件对外暴露的事件
const emit = defineEmits(['search', 'filterChange', 'close'])

// 所属机构选项
const ownerOrgOptions = ref([])

// 筛选值对象
const filterValues = reactive({
  keyword: props.initialValues.keyword || '',
  dateRange: {
    startDate: props.initialValues.beginTime || '',
    endDate: props.initialValues.endTime || '',
  },
  warehouseType: props.initialValues.warehouseType || '',
  customerOrgId: props.initialValues.customerOrgId || '',
  customerTenantId: props.initialValues.customerTenantId || '',
  subType: props.initialValues.subType || '',
  productId: props.initialValues.productId || '',
  isHasFixedAssetNum: props.initialValues.isHasFixedAssetNum || '',
})

// 设备类型
const productTypeOptions = ref([{ label: '全部', value: '' }])
// 入库类型
const subTypeOptions = ref(entryTypeOptions)
// 库房类型
const warehouseOptions = ref(warehouseTypeOptions)
// 是否有固定资产标签号选项
const hasFixedAssetNumOptions = ref([
  // { label: '全部', value: '' },
  { label: '有', value: true },
  { label: '无', value: false },
])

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

// 初始化数据
onLoad(() => {
  // 获取设备类型列表
  fetchProductTypes()
  // 获取机构网点列表
  fetchBranchList()
  // 获取库房列表
  // getWarehouseList()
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

// 获取设备类型列表
const fetchProductTypes = async () => {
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
        value: item.productId || '',
      }))
      // 确保"全部"选项在最前面
      productTypeOptions.value = [{ label: '全部', value: '' }, ...types]
    } else {
      // 如果接口返回错误，使用默认值
      // productTypeOptions.value = [
      //   { label: '全部', value: '' },
      //   { label: '监控主机', value: '1' },
      //   { label: '报警主机', value: '2' },
      //   { label: '对讲主机', value: '3' },
      //   { label: '网络摄像机', value: '4' },
      //   { label: '硬盘', value: '5' },
      // ]
    }
  } catch (error) {
    console.error('获取设备类型失败', error)
    // 出错时使用默认值
    // productTypeOptions.value = [
    //   { label: '全部', value: '' },
    //   { label: '监控主机', value: '1' },
    //   { label: '报警主机', value: '2' },
    //   { label: '对讲主机', value: '3' },
    //   { label: '网络摄像机', value: '4' },
    //   { label: '硬盘', value: '5' },
    // ]
  }
}

// 关键词变更处理函数
const onKeywordChange = (value) => {
  filterValues.keyword = value
  emitFilterChange()
}

// 日期范围变更处理函数
const onDateRangeChange = (dateRange) => {
  filterValues.dateRange = dateRange
  emitFilterChange()
}

// 组织机构变更处理函数
const onOrgChange = (e) => {
  filterValues.customerOrgId = e.orgId
  emitFilterChange()
}

// 选择变更处理函数
const onWarehouseChange = (e) => {
  filterValues.warehouseType = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onProductTypeChange = (e) => {
  filterValues.productId = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

const onSubTypeChange = (e) => {
  filterValues.subType = e.value === '全部' ? '' : e.value
  emitFilterChange()
}

// 是否有固定资产标签号变更处理函数
const onHasFixedAssetNumChange = (e) => {
  filterValues.isHasFixedAssetNum = e.value === '全部' ? '' : e.value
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
    keyword: filterValues.keyword,
    beginTime: filterValues.dateRange.startDate,
    endTime: filterValues.dateRange.endDate,
    warehouseType: filterValues.warehouseType,
    customerOrgId: filterValues.customerOrgId,
    customerTenantId: filterValues.customerTenantId,
    subType: filterValues.subType,
    productId: filterValues.productId,
    isHasFixedAssetNum: filterValues.isHasFixedAssetNum,
  }
  console.log('handleSearch-filters', filters)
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
  //   customerOrgId: filterValues.customerOrgId,
  //   customerTenantId: filterValues.customerTenantId,
  //   subType: filterValues.subType,
  //   productId: filterValues.productId,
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
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44rpx;
  height: 44rpx;
  //   background-color: #f1f5f9;
  border-radius: 50%;
}
</style>
