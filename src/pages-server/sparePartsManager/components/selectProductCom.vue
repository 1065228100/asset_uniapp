<!-- 选择添加备品模块 -->
<template>
  <view class="select-product-container">
    <!-- 选择备件产品类型 -->
    <view class="product-type">
      <view class="product-type-title">选择添加货品</view>
      <view class="product-type-btn" @click="addProduct">选择添加</view>
    </view>

    <!-- 备件清单 -->
    <view class="product-list">
      <view class="list-header">
        <text class="list-title">申请清单</text>
        <text class="list-count">货品数：{{ partsCount }}</text>
      </view>

      <template v-if="selectProductList.length">
        <ProductItem
          v-for="(item, index) in selectProductList"
          :key="index"
          :item="item"
          @deleteProduct="deleteProduct"
          @update:item="updateProductItem($event, index)"
        />
      </template>
      <template v-else>
        <view class="empty-container">
          <uv-empty text="暂无选择产品" mode="list" />
        </view>
      </template>
    </view>

    <!-- 产品列表弹出层 -->
    <ProductPopList
      :warehouseId="warehouseId"
      @selectProduct="selectProduct"
      :showPop="productListPop"
      @update:showPop="productListPop = $event"
      :selectedProducts="selectProductList"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'
import ProductItem from '@/pages-server/sparePartService/components/ProductItem.vue'
import ProductPopList from '@/pages-server/sparePartService/components/ProductPopList.vue'

// 定义props
interface Props {
  warehouseId?: string | number
  modelValue?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  warehouseId: '',
  modelValue: () => [],
})

// 定义emits
const emit = defineEmits<{
  'update:modelValue': [value: any[]]
}>()

// 响应式数据
const productListPop = ref(false)
const selectProductList = ref<any[]>([])
const isUpdatingFromParent = ref(false) // 标志位，防止循环更新

// 计算属性
// 计算选择的产品数量
const productCount = computed(() => {
  return selectProductList.value.length || 0
})

// 计算备件申请总数
const partsCount = computed(() => {
  return selectProductList.value.reduce((total, item) => {
    return total + (Number(item.changeQuantity) || 0)
  }, 0)
})

// 监听props变化，初始化数据
watch(() => props.modelValue, (newVal) => {
  if (newVal && Array.isArray(newVal)) {
    isUpdatingFromParent.value = true // 设置标志位
    selectProductList.value = [...newVal]
    console.log('selectProductList', newVal)
    // 下一个tick后重置标志位
    nextTick(() => {
      isUpdatingFromParent.value = false
    })
  }
}, { immediate: true })

// 监听选择的产品列表变化，向父组件发送更新事件
watch(selectProductList, (newVal) => {
  // 只有在非父组件更新时才发送事件
  if (!isUpdatingFromParent.value) {
    emit('update:modelValue', newVal)
  }
}, { deep: true })

// 监听仓库ID变化，清空选择的产品
watch(() => props.warehouseId, (newWarehouseId, oldWarehouseId) => {
  console.log('warehouseId changed:', newWarehouseId, 'from:', oldWarehouseId)

  // 只有在以下情况下才清空产品列表：
  // 1. 不是初始化时的变化（oldWarehouseId 不为 undefined）
  // 2. 新旧值都不为空且确实发生了变化
  // 3. 不是从空值变为有值的情况（这通常是获取详情后的正常赋值）
  if (oldWarehouseId !== undefined &&
      newWarehouseId &&
      oldWarehouseId &&
      newWarehouseId !== oldWarehouseId) {
    console.log('清空产品列表，因为仓库ID发生了实际变化')
    selectProductList.value = [] // 清空选择的产品
  }
})

// 方法
// 添加产品
const addProduct = () => {
  if (!props.warehouseId) {
    uni.showToast({
      title: '请先选择申领仓库',
      icon: 'none',
    })
    return
  }
  productListPop.value = true
  console.log('addProduct', productListPop.value)
}

// 选择产品
const selectProduct = (products: any[]) => {
  if (!Array.isArray(products)) {
    uni.showToast({
      title: '选择产品数据格式错误',
      icon: 'none',
    })
    return
  }
  console.log('selectProduct-products', products)
  selectProductList.value = products
  uni.showToast({
    title: `已选择 ${products.length} 个产品`,
    icon: 'none',
  })
}

// 删除产品
const deleteProduct = (e: any) => {
  selectProductList.value = selectProductList.value.filter((item) => item.id !== e.id)
  uni.showToast({
    title: '已删除该产品',
    icon: 'none',
  })
}

// 更新产品项
const updateProductItem = (updatedItem: any, index: number) => {
  console.log('updateProductItem-updatedItem', updatedItem)
  selectProductList.value[index] = updatedItem
}

// 暴露方法给父组件
defineExpose({
  getSelectedProducts: () => selectProductList.value,
  clearProducts: () => {
    selectProductList.value = []
  },
})
</script>

<style lang="scss" scoped>
.select-product-container {
  margin: 20rpx 0;
}

.product-type {
  margin: 20rpx;
  background-color: #fff;
  display: flex;
  height: 100rpx;
  align-items: center;
  padding: 0 32rpx;
  justify-content: space-between;
  font-weight: 600;
  border-radius: 16rpx;

  .product-type-title {
    font-size: 32rpx;
    color: #333;
  }

  .product-type-btn {
    color: #1890ff;
    font-size: 28rpx;
    padding: 16rpx 24rpx;
    border: 1rpx solid #1890ff;
    border-radius: 8rpx;
    background-color: #f0f8ff;
  }
}

.product-list {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;

  .list-header {
    padding: 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .list-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      position: relative;
      padding-left: 20rpx;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        background-color: #007bff;
        width: 8rpx;
        height: 32rpx;
        border-radius: 2px;
      }
    }

    .list-count {
      font-size: 24rpx;
      color: #666;
    }
  }

  .empty-container {
    padding: 60rpx 32rpx;
  }
}
</style>
