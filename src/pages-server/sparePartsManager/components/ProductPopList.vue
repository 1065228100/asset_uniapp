<template>
  <uv-popup
    ref="popupRef"
    class="product-pop-list"
    :closeOnClickOverlay="false"
    round="16"
    mode="bottom"
    :safeAreaInsetBottom="true"
    @change="handleChange"
  >
    <view class="product-container" style="height: 90vh; max-height: 90vh">
      <view class="pop-header">
        <view class="btn cancel" @click="closePopup">取消</view>
        <view class="title">
          选择备件类型
          <text class="count">({{ selectProductList.length }})</text>
        </view>
        <view class="btn confirm" @click="handelConfirm">确认</view>
      </view>
      <view class="pop-content">
        <!-- 筛选输入框区域 -->
        <view class="filter-section">
          <uv-form ref="filterForm" :model="filterParams">
            <form-input
              v-model="filterParams.name"
              placeholder="请输入货品名称关键字"
              label=""
              prop="name"
              :border="'surround'"
              :clearable="true"
              @input="handleFilterChange('name', $event)"
              :customStyle="{ backgroundColor: '#fff' }"
            />
            <form-input
              v-model="filterParams.modelNumber"
              placeholder="请输入型号关键字"
              label=""
              prop="modelNumber"
              :border="'surround'"
              :clearable="true"
              @input="handleFilterChange('modelNumber', $event)"
              :customStyle="{ backgroundColor: '#fff' }"
            />
            <form-input
              v-model="filterParams.projectName"
              placeholder="请输入项目信息关键字"
              label=""
              prop="projectName"
              :border="'surround'"
              :clearable="true"
              @input="handleFilterChange('projectName', $event)"
              :customStyle="{ backgroundColor: '#fff' }"
            />
          </uv-form>
        </view>
        <view class="content-wrapper">
          <view class="vertical-sidebar">
            <scroll-view scroll-y class="sidebar-scroll">
              <view
                v-for="(item, index) in categories"
                :key="index"
                class="sidebar-item"
                :class="{ 'sidebar-item--active': activeKey === index }"
                @click="onChange(index)"
              >
                <text class="sidebar-item__text">{{ item.name }}</text>
              </view>
            </scroll-view>
          </view>
          <view class="list-container">
            <uv-empty
              v-if="!productList || productList?.length === 0"
              class="custom-empty"
              text="暂无备件数据"
              mode="search"
            ></uv-empty>
            <view v-else class="product-list">
              <uv-checkbox-group
                v-model="checkedProductIds"
                @change="handleCheckboxGroupChange"
                :customStyle="{
                  display: 'flex',
                  flexDirection: 'column',
                  width: '100%',
                }"
              >
                <pop-list-item v-for="(item, index) in productList" :key="index" :item="item" />
              </uv-checkbox-group>
            </view>
          </view>
        </view>
      </view>
    </view>
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
// 导入组件，使用具名导入
import * as PopListItem from './PopListItem.vue'
import FormInput from '@/components/form/formInput.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { debounce } from '@/utils/index'

// 定义接口
// interface Equipment {
//   id: string
//   name: string
//   brand: string
//   modelNumber: string
//   canUsedQuantity: number
//   checked?: boolean
//   disabled?: boolean
//   warehouseId?: string
//   cooperateTenantId?: string
// }

interface ApiResponse<T> {
  result: T
  code: number
  message: string
}

// 获取用户信息
const userStore = useUserStore()
const storeUserInfo = computed(() => userStore.userInfo)

const props = defineProps({
  showPop: {
    type: Boolean,
    default: false,
  },
  selectedProducts: {
    type: Array,
    default: () => [],
  },
  warehouseId: {
    type: [String, Number],
    default: '',
  },
  tenantId: {
    type: [String, Number],
    default: '',
  },
  cooperateTenantId: {
    type: [String, Number],
    default: '',
  },
  // 新增：页面类型，用于区分调用不同的接口
  pageType: {
    type: String,
    default: 'transfer', // 'transfer' 移交单, 'application' 申领单
  },
})

const emit = defineEmits(['update:showPop', 'selectProduct'])

const popupRef = ref(null)
const filterForm = ref(null)
const activeKey = ref(0)
const categories = ref<{ id: string; name: string }[]>([])
const productList = ref<any>([])
const groupId = ref('')
const selectProductList = ref<any>([])
const checkedProductIds = ref<string[]>([])

// 筛选参数
const filterParams = ref({
  name: '',
  modelNumber: '',
  projectName: '',
})

// 计算选中的产品ID列表
watch(
  () => selectProductList.value,
  (newVal) => {
    checkedProductIds.value = newVal.map((item) => item.id)
  },
  { immediate: true },
)

// 监听showPop变化，控制弹窗显示
watch(
  () => props.showPop,
  (newVal) => {
    if (newVal && popupRef.value) {
      popupRef.value.open()
    } else if (!newVal && popupRef.value) {
      popupRef.value.close()
    }
  },
  { immediate: true },
)

// 弹窗状态变化处理
const handleChange = (e: any) => {
  emit('update:showPop', e.show)
}

// 关闭弹窗
const closePopup = () => {
  if (popupRef.value) {
    popupRef.value.close()
  }
}

// 监听选中的产品列表
watch(
  () => props.selectedProducts,
  (newVal: any[]) => {
    selectProductList.value = [...newVal]
    // 更新产品列表的选中状态
    if (productList.value.length > 0) {
      productList.value.forEach((item) => {
        const index = selectProductList.value.findIndex((product) => product.id === item.id)
        item.checked = index !== -1
      })
    }
    // 更新选中的ID列表
    checkedProductIds.value = selectProductList.value.map((item) => item.id)
  },
  { immediate: true },
)

// 监听仓库ID变化
watch(
  () => props.warehouseId,
  () => {
    console.log('props.warehouseId-newVal', props.warehouseId)
    // 只有在移交单场景下才重新获取数据，申领单场景下不重新获取
    if (props.pageType !== 'application') {
      getCategories()
    }
  },
)

// 监听合作租户ID变化
watch(
  () => props.cooperateTenantId,
  () => {
    getCategories()
  },
)

// 处理checkbox-group变化
const handleCheckboxGroupChange = (ids: string[]) => {
  // 根据ID更新选中状态
  productList.value.forEach((item) => {
    item.checked = ids.includes(item.id)
  })
  // 更新选中的产品列表
  selectProductList.value = productList.value.filter((item) => item.checked)
}

// 创建防抖的筛选函数
const debouncedFilter = debounce(() => {
  getEquipmentList()
}, 300)

// 处理筛选输入变化
const handleFilterChange = (field: string, event: any) => {
  // 从事件中提取值
  const value = event.detail?.value || event.target?.value || event
  filterParams.value[field as keyof typeof filterParams.value] = value
  debouncedFilter()
}

// 获取设备列表
const getEquipmentList = async () => {
  // uni.showLoading({ title: '加载中...' })
  try {
    // 根据页面类型构建不同的请求参数
    let params: any = {
      groupId: groupId.value,
      canUsedQueryFlag: true,
      // 添加筛选参数
      name: filterParams.value.name,
      modelNumber: filterParams.value.modelNumber,
      projectName: filterParams.value.projectName,
    }

    let apiUrl = ''

    if (props.pageType === 'application') {
      // 申领单：调用 equipment/list 接口
      apiUrl = '/drsp_elf/equipment/list'
      // 申领单需要传入仓库ID
      params.queryTypeFlag = true
      //   params.warehouseId = props.warehouseId
    } else {
      params.userId = storeUserInfo.value.userId
      // 移交单：调用 equipment/stock/list 接口
      apiUrl = '/drsp_elf/equipment/stock/list'
    }

    console.log(`调用接口: ${apiUrl}`, params)
    const response = await httpPost(apiUrl, params)

    // 处理响应数据
    const responseData = response.data as ApiResponse<any>

    // 使用Map优化查找效率
    const selectedMap = new Map(selectProductList.value.map((item) => [item.id, true]))

    responseData.result.forEach((item) => {
      item.id = item.equipmentId
      item.name = item.equipmentName
      item.checked = selectedMap.has(item.id)
    })

    productList.value = responseData.result
    // 更新选中的ID列表
    checkedProductIds.value = selectProductList.value.map((item) => item.id)
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({ title: '获取库存列表失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

// 获取分组列表
const getCategories = async () => {
  // 发送当前选中的产品列表给父组件
  emit('selectProduct', selectProductList.value)
  uni.showLoading({ title: '库存列表获取中...' })
  try {
    const params = {
      tenantId: props.tenantId,
    }

    const response = await httpGet('/drsp_elf/equipment/group/list', params)

    // 处理响应数据
    const responseData = response.data as ApiResponse<{ groupId: string; groupName: string }[]>

    // 添加"全部"选项
    categories.value = [
      { id: '', name: '全部' },
      ...responseData.result.map((item) => ({
        id: item.groupId,
        name: item.groupName,
      })),
    ]
    getEquipmentList()
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({ title: '获取库存列表失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

// 确定选择产品
const handelConfirm = () => {
  // 发送选中的产品列表给父组件
  emit('selectProduct', selectProductList.value)
  closePopup()
}

// 切换分类
const onChange = (index: number) => {
  activeKey.value = index
  groupId.value = categories.value[index].id
  getEquipmentList()
}

// 初始化
getCategories()
</script>

<style lang="scss" scoped>
.product-pop-list {
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
}

.product-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 950rpx;
  overflow: hidden;
  background: #fff;

  .pop-header {
    position: relative;
    padding: 32rpx 40rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    z-index: 1;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
    border-bottom: 2rpx solid #f0f0f0;
    flex-shrink: 0; // 防止头部被压缩

    .btn {
      padding: 16rpx 24rpx;
      font-size: 28rpx;
      border-radius: 8rpx;
      transition: all 0.3s;

      &.cancel {
        color: #666;
        &:active {
          background: #f5f5f5;
        }
      }

      &.confirm {
        color: #fff;
        background: #2074c2;
        &:active {
          background: darken(#2074c2, 10%);
        }
      }
    }

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;

      .count {
        color: #2074c2;
      }
    }
  }

  .pop-content {
    display: flex;
    flex-direction: column;
    height: calc(100% - 120rpx);
    background: #fff;
    min-height: 0; // 确保 flex 子元素可以正确滚动
    overflow: hidden; // 防止内容溢出

    .filter-section {
      padding: 0 20rpx;
      background: #fff;
      border-bottom: 2rpx solid #f0f0f0;
      display: flex;
      flex-direction: column;
      flex-shrink: 0; // 防止筛选区域被压缩
      // gap: 16rpx;

      :deep(.uv-form-item) {
        margin-bottom: 0;
        padding: 0;
      }

      :deep(.uv-input) {
        background-color: #fff !important;
        border-radius: 8rpx;
        font-size: 28rpx;
      }
    }

    .content-wrapper {
      display: flex;
      flex: 1;
      height: calc(100% - 200rpx);
      min-height: 0; // 确保 flex 子元素可以正确滚动
      overflow: hidden; // 防止内容溢出
    }

    .vertical-sidebar {
      width: 176rpx;
      background: #f8f9fa;
      border-right: 2rpx solid #eee;
      height: 100%;
      flex-shrink: 0; // 确保侧边栏不会被压缩
      overflow: hidden; // 防止内容溢出

      .sidebar-scroll {
        height: 100%;
        // padding-bottom: 40rpx; // 增加底部内边距，确保最后一项完全显示
        box-sizing: border-box; // 确保内边距计算在高度内
      }

      .sidebar-item {
        padding: 28rpx 24rpx;
        text-align: center;
        background: #f8f9fa;
        color: #333;

        &--active {
          background: #fff;
          position: relative;
          font-weight: bold;

          &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 6rpx;
            height: 32rpx;
            background-color: #2074c2;
          }
        }

        &__text {
          font-size: 28rpx;
          color: #333;
        }
      }
    }

    .list-container {
      flex: 1;
      overflow: hidden;
      position: relative;
      min-height: 0; // 确保 flex 子元素可以正确滚动

      .custom-empty {
        position: absolute;
        top: 35%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      .product-list {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 24rpx;
        padding-bottom: 40rpx; // 增加底部内边距，确保最后一项完全显示
        overflow-y: auto;
        box-sizing: border-box;

        &::-webkit-scrollbar {
          width: 8rpx;
        }

        &::-webkit-scrollbar-thumb {
          background: #ddd;
          border-radius: 4rpx;
        }

        &::-webkit-scrollbar-track {
          background: #f5f5f5;
        }
      }
    }
  }
}

:deep(.uv-empty__description) {
  padding: 0;
}

:deep(.uv-popup) {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
