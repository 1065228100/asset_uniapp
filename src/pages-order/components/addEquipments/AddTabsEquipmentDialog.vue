<template>
  <uv-popup
    ref="popup"
    mode="bottom"
    :round="20"
    :overlay="true"
    :closeOnClickOverlay="false"
    @close="handleClose"
    @maskClick="handleClose"
  >
    <view class="popup-container" style="height: 90vh; max-height: 90vh">
      <view class="product-pop-list">
        <view class="pop-header">
          <view class="btn cancel" @click="handleCancel">取消</view>
          <view class="title">
            {{ title }}
            <text class="count">({{ filteredSelectProductList.length }})</text>
          </view>
          <view class="btn confirm" @click="handelConfirm">确认</view>
        </view>
        <view class="pop-content">
          <!-- 筛选输入框区域 -->
          <view class="filter-section">
            <uv-form ref="filterForm" :model="filterParams">
              <form-input
                v-model="filterParams.name"
                placeholder="请输入名称关键字"
                label=""
                prop="name"
                :border="'surround'"
                :clearable="true"
                @input="handleFilterChange('name', $event)"
                :customStyle="{ backgroundColor: '#fff' }"
              />
              <form-input
                v-model="filterParams.brand"
                placeholder="请输入品牌关键字"
                label=""
                prop="brand"
                :border="'surround'"
                :clearable="true"
                @input="handleFilterChange('brand', $event)"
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
                placeholder="请输入项目名称关键字"
                label=""
                prop="projectName"
                :border="'surround'"
                :clearable="true"
                @input="handleFilterChange('projectName', $event)"
                :customStyle="{ backgroundColor: '#fff' }"
              />
            </uv-form>
          </view>

          <!-- 内容区域 -->
          <view class="content-area">
            <!-- 自定义侧边栏 -->
            <view class="custom-sidebar">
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
                v-if="productList.length === 0"
                class="custom-empty"
                text="暂无备件数据"
                icon="search"
              />
              <view v-else class="product-list">
                <uv-checkbox-group
                  v-model="checkedValues"
                  @change="onCheckboxGroupChange"
                  :customStyle="{ width: '100%' }"
                >
                  <PopListItem
                    v-for="(item, index) in productList"
                    :key="index"
                    :item="item"
                    @selectProduct="selectProduct"
                  />
                </uv-checkbox-group>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
// @ts-ignore
import PopListItem from './popListItem.vue'
// @ts-ignore
import FormInput from '@/components/form/formInput.vue'

// 定义组件名称
defineOptions({
  name: 'AddTabsEquipmentDialog',
})

// 定义props
interface Props {
  showPop?: boolean
  cooperateDataFlag?: boolean
  selectedProducts?: any[]
  warehouseId?: string
  tenantId?: string
  orderNo?: string
}

const props = withDefaults(defineProps<Props>(), {
  showPop: false,
  cooperateDataFlag: false,
  selectedProducts: () => [],
  warehouseId: '',
  tenantId: '',
})

// 定义emits
const emit = defineEmits<{
  'update:showPop': [value: boolean]
  resultChange: [value: any[]]
}>()

// 响应式数据
const activeKey = ref(0)
const categories = ref<any[]>([])
const productList = ref<any[]>([])
const groupId = ref('')
const selectProductList = ref<any[]>([])
const checkedValues = ref<string[]>([])

// 筛选参数
const filterParams = ref({
  name: '',
  brand: '',
  modelNumber: '',
  projectName: '',
})

// 防抖定时器
let debounceTimer: any = null

// refs
const popup = ref()
const filterForm = ref()

// 计算属性
const filteredSelectProductList = computed(() => {
  return selectProductList.value.filter(
    (item) => item.cooperateDataFlag === props.cooperateDataFlag,
  )
})

const title = computed(() => {
  return props.cooperateDataFlag ? '协同库存' : '我的库存'
})

// 新增一个方法来更新产品列表状态
const updateProductListState = () => {
  if (productList.value.length > 0) {
    const newCheckedValues: string[] = []
    productList.value.forEach((item) => {
      const index = selectProductList.value.findIndex(
        (product) =>
          product.id === item.id && product.cooperateDataFlag === props.cooperateDataFlag,
      )
      item.checked = index !== -1
      if (item.checked) {
        newCheckedValues.push(item.id)
      }
    })
    checkedValues.value = newCheckedValues
    console.log('updated checkedValues:', newCheckedValues)
  }
}

// 监听器
watch(
  () => props.selectedProducts,
  (newVal) => {
    console.log('selectedProducts changed:', newVal)
    selectProductList.value = [...newVal]
    // 更新产品列表的选中状态和 checkedValues
    updateProductListState()
  },
  { immediate: true, deep: true },
)

watch(
  () => props.warehouseId,
  () => {
    getEquipmentList()
  },
)

watch(
  () => props.cooperateDataFlag,
  () => {
    activeKey.value = 0 // 默认选中第一个
    groupId.value = '' // 默认选中第一个
    getCategories()
  },
)

// 方法
// 筛选条件变化处理
const handleFilterChange = (field: string, value: string) => {
  // 清除之前的防抖定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // 设置新的防抖定时器
  debounceTimer = setTimeout(() => {
    console.log(`筛选条件变化: ${field} = ${value}`)
    getEquipmentList()
  }, 500) // 500ms 防抖延迟
}

// 重置筛选条件
const resetFilter = () => {
  filterParams.value = {
    name: '',
    brand: '',
    modelNumber: '',
    projectName: '',
  }
  getEquipmentList()
}

const onCheckboxGroupChange = (checkedList: string[]) => {
  console.log('checkbox group changed:', checkedList)
  checkedValues.value = checkedList

  // 更新 productList 中每个项的 checked 状态
  productList.value.forEach((item) => {
    const isChecked = checkedList.includes(item.id)
    if (item.checked !== isChecked) {
      item.checked = isChecked
      // 触发 selectProduct 事件来更新 selectProductList
      selectProduct({ ...item, checked: isChecked })
    }
  })
}

const selectProduct = (e: any) => {
  console.log('selectProduct', e)
  // 使用map来保存选中的产品，避免重复
  const productMap = new Map(selectProductList.value.map((item) => [item.id, item]))

  if (e.checked) {
    // 添加时设置 cooperateDataFlag
    e.cooperateDataFlag = props.cooperateDataFlag
    productMap.set(e.id, e)
  } else {
    // 只删除匹配当前 cooperateDataFlag 的项
    const existingProduct = productMap.get(e.id)
    if (existingProduct && existingProduct.cooperateDataFlag === props.cooperateDataFlag) {
      productMap.delete(e.id)
    }
  }

  // 将Map转换回数组
  selectProductList.value = Array.from(productMap.values())

  // 同时更新productList中对应item的checked状态
  const productIndex = productList.value.findIndex((item) => item.id === e.id)
  if (productIndex !== -1) {
    productList.value[productIndex].checked = e.checked
  }
}

// 获取库存器材列表
const getEquipmentList = async () => {
  try {
    uni.showLoading({
      title: '加载中...',
    })

    // 在函数内部获取用户信息
    const userStore = useUserStore()
    const storeUserInfo = computed(() => userStore.userInfo)

    const { data } = await httpPost<{ result: any[] }>('/drsp_elf/equipment/list', {
      groupId: groupId.value,
      warehouseId: props.cooperateDataFlag ? props.warehouseId : '', // 仓库id
      tenantId: props.cooperateDataFlag ? props.tenantId : '', // 租户id
      cooperateTenantId: props.cooperateDataFlag ? storeUserInfo.value.tenantId : '',
      engineerQueryFlag: true,
      orderNo: props.orderNo,
      canUsedQueryFlag: true, // 添加可用查询标志
      // 筛选参数
      name: filterParams.value.name,
      brand: filterParams.value.brand,
      modelNumber: filterParams.value.modelNumber,
      projectName: filterParams.value.projectName,
      queryTypeFlag: true,
    })

    // data.result.forEach((item: any) => {
    //   item.disabled = !!(props.cooperateDataFlag && item.canUsedQuantity === 0) // 甲供时，库存为0时，禁用
    // })

    // 使用Map优化查找效率
    const selectedMap = new Map(selectProductList.value.map((item) => [item.id, true]))
    const newCheckedValues: string[] = []

    data.result.forEach((item: any) => {
      item.checked = selectedMap.has(item.id)
      if (item.checked) {
        newCheckedValues.push(item.id)
      }
    })

    data.result.forEach((item: any) => {
      item.settled = true
      item.memo = ''
    })

    productList.value = data.result
    // 使用统一的方法更新状态
    updateProductListState()
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({
      title: '获取库存列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 获取分组列表
const getCategories = async () => {
  try {
    uni.showLoading({
      title: '库存列表获取中...',
    })

    const { data } = await httpGet<{ result: any[] }>('/drsp_elf/equipment/group/list', {
      tenantId: props.cooperateDataFlag ? props.tenantId : '',
    })

    // 添加"全部"选项
    categories.value = [
      { id: '', name: '全部' },
      ...data.result.map((item: any) => ({
        id: item.groupId,
        name: item.groupName,
      })),
    ]

    getEquipmentList()
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({
      title: '获取库存列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 确定选择产品
const handelConfirm = () => {
  // 确保所有选中的产品都有正确的 cooperateDataFlag
  const updatedProductList = selectProductList.value.map((item) => ({
    ...item,
    cooperateDataFlag:
      typeof item.cooperateDataFlag === 'undefined'
        ? props.cooperateDataFlag
        : item.cooperateDataFlag,
  }))

  // 发送选中的产品列表给父组件
  emit('resultChange', updatedProductList)
  console.log('updatedProductList', updatedProductList)
  emit('update:showPop', false)
  if (popup.value) {
    popup.value.close()
  }
}

const onChange = (index: number) => {
  activeKey.value = index
  groupId.value = categories.value[index].id
  getEquipmentList()
}

const handleCancel = () => {
  emit('update:showPop', false)
  if (popup.value) {
    popup.value.close()
  }
}

const handleClose = () => {
  emit('update:showPop', false)
}

// 初始化方法
const init = () => {
  if (popup.value) {
    popup.value.open()
  }
}

// 监听showPop变化
watch(
  () => props.showPop,
  (newVal) => {
    if (newVal) {
      init()
    } else {
      if (popup.value) {
        popup.value.close()
      }
    }
  },
)

// 组件挂载时初始化
onMounted(() => {
  getCategories()

  // 在需要时获取用户信息进行调试输出
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)
  console.log(storeUserInfo.value.tenantId)
})

// 暴露方法给父组件
defineExpose({
  init,
})
</script>

<style scoped lang="scss">
.product-pop-list {
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  background: #f5f7fa;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  .pop-header {
    position: relative;
    padding: 32rpx 40rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    z-index: 1;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
    border-bottom: 1px solid #f0f0f0;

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
          background: #1a5fa0;
        }
      }
    }

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;

      .count {
        color: #2074c2;
        margin-left: 8rpx;
      }
    }
  }

  .pop-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    background: #fff;
    border-radius: 16rpx;
    box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.04);
    overflow: hidden;

    .filter-section {
      padding: 24rpx;
      background: #f8f9fa;
      border-bottom: 1px solid #eee;
      border-radius: 16rpx 16rpx 0 0;

      .uv-form {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;

        .form-input {
          flex: 1;
          min-width: 200rpx;
        }
      }
    }

    .content-area {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    .custom-sidebar {
      width: 176rpx;
      background: #f8f9fa;
      border-right: 1px solid #eee;
      border-radius: 0 0 0 16rpx;
      flex-shrink: 0;
      overflow: hidden;

      .sidebar-scroll {
        height: 100%;
        padding-bottom: 40rpx; // 增加底部内边距，确保最后一项完全显示
      }

      .sidebar-item {
        padding: 28rpx 24rpx;
        border-bottom: 1px solid #eee;
        position: relative;

        &.sidebar-item--active {
          background: #fff;

          &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 6rpx;
            background-color: #2074c2;
          }
        }

        .sidebar-item__text {
          font-size: 28rpx;
          color: #333;
        }
      }
    }

    .list-container {
      flex: 1;
      overflow: hidden;
      position: relative;
      background: #fff;
      border-radius: 0 0 16rpx 0;
      min-height: 0;

      .custom-empty {
        position: absolute;
        top: 35%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      .product-list {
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

// 通用样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}
</style>
