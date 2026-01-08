<template>
  <view class="Product">
    <view class="product-header">
      <view class="product-name">{{ item.name }}</view>
      <view class="product-type">{{ item.brand }}</view>
      <view class="product-brand">{{ item.modelNumber }}</view>
      <view class="product-brand">库存：{{ item.canUsedQuantity }}</view>
    </view>

    <uv-checkbox
      :name="item.id"
      shape="square"
      activeColor="#09a965"
      @change="onChange"
      class="checkbox"
    />
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

// 定义组件名称
defineOptions({
  name: 'PopListItem',
})

// 定义props
interface Props {
  item: {
    id?: string
    name?: string
    brand?: string
    modelNumber?: string
    canUsedQuantity?: number
    disabled?: boolean
    checked?: boolean
    warehouseId?: string
    cooperateTenantId?: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  item: () => ({}),
})

// 定义emits
const emit = defineEmits<{
  selectProduct: [item: any]
}>()

// 响应式数据
// 移除 checkedValue，因为现在由父组件的 uv-checkbox-group 统一管理

// 计算属性
const STOCK_OUT = computed(() => {
  // 在UniApp中获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.stockType === 'STOCK_OUT'
})

const isShowStoreQuantity = computed(() => {
  return STOCK_OUT.value || (props.item.warehouseId !== '0' && props.item.cooperateTenantId !== '0')
})

// 方法
const onChange = (isChecked: boolean) => {
  console.log('checkbox changed:', isChecked, 'for item:', props.item.id)
  // 创建一个新的item对象，包含更新的checked状态
  const updatedItem = { ...props.item, checked: isChecked }
  emit('selectProduct', updatedItem)
}

// 删除已选择的产品
const deleteProduct = () => {
  // 删除二次请确认
  console.log('shanchu')
}
</script>

<style scoped lang="scss">
.Product {
  width: 400rpx;
  box-sizing: border-box;
  padding: 32rpx 40rpx; // 16px * 2 = 32rpx, 20px * 2 = 40rpx
  margin: 0 24rpx 24rpx; // 12px * 2 = 24rpx
  background-color: #f8f9fa;
  border-radius: 24rpx; // 12px * 2 = 24rpx
  font-size: 28rpx; // 14px * 2 = 28rpx
  color: #666;
  position: relative;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04); // 1px * 2 = 2rpx, 4px * 2 = 8rpx
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .product-header {
    flex: 1;
  }

  .product-name {
    font-size: 32rpx; // 16px * 2 = 32rpx
    font-weight: 600;
    margin-bottom: 16rpx; // 8px * 2 = 16rpx
    color: #333;
  }

  .product-brand,
  .product-type {
    margin-bottom: 12rpx; // 6px * 2 = 12rpx
    display: flex;
    align-items: center;

    &::before {
      content: '';
      display: inline-block;
      width: 8rpx; // 4px * 2 = 8rpx
      height: 8rpx; // 4px * 2 = 8rpx
      background-color: #09a965;
      border-radius: 50%;
      margin-right: 16rpx; // 8px * 2 = 16rpx
    }
  }

  .bottom-step {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16rpx; // 8px * 2 = 16rpx

    .inventory {
      margin-left: 110rpx; // 55px * 2 = 110rpx
      color: #09a965;
      font-weight: 500;
    }

    .step {
      display: flex;
      align-items: center;
      color: #1890ff;
    }
  }

  .checkbox {
    /* 复选框样式由 uv-checkbox 组件自身控制 */
  }
}
</style>
