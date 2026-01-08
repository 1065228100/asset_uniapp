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
    <view class="product-container">
      <view class="pop-header">
        <view class="btn cancel" @click="closePopup">取消</view>
        <view class="title">
          选择备件类型
          <text class="count">({{ selectProductList.length }})</text>
        </view>
        <view class="btn confirm" @click="handelConfirm">确认</view>
      </view>
      <view class="pop-content">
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
            v-if="productList.length === 0"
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
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
// 导入组件，使用具名导入
import * as PopListItem from './PopListItem.vue'
import { httpGet, httpPost } from '@/utils/http'

// 定义接口
interface Equipment {
  id: string
  name: string
  brand: string
  modelNumber: string
  canUsedQuantity: number
  checked?: boolean
  disabled?: boolean
  warehouseId?: string
  cooperateTenantId?: string
}

interface ApiResponse<T> {
  result: T
  code: number
  message: string
}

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
})

const emit = defineEmits(['update:showPop', 'selectProduct'])

const popupRef = ref(null)
const activeKey = ref(0)
const categories = ref<{ id: string; name: string }[]>([])
const productList = ref<Equipment[]>([])
const groupId = ref('')
const selectProductList = ref<Equipment[]>([])
const checkedProductIds = ref<string[]>([])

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
    getCategories()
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

// 获取设备列表
const getEquipmentList = async () => {
  uni.showLoading({ title: '加载中...' })
  try {
    const params = {
      groupId: groupId.value,
      warehouseId: props.warehouseId,
      tenantId: props.tenantId,
      cooperateTenantId: props.cooperateTenantId,
    }

    const response = await httpPost('/drsp_elf/equipment/list', params)

    // 处理响应数据
    const responseData = response.data as ApiResponse<Equipment[]>

    // 使用Map优化查找效率
    const selectedMap = new Map(selectProductList.value.map((item) => [item.id, true]))

    responseData.result.forEach((item) => {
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
    height: calc(100% - 120rpx);
    background: #fff;

    .vertical-sidebar {
      width: 176rpx;
      background: #f8f9fa;
      border-right: 2rpx solid #eee;
      height: 100%;

      .sidebar-scroll {
        height: 100%;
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
        overflow-y: auto;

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
