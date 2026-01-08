<template>
  <view class="product">
    <view class="product-name">{{ props.item.name }}</view>
    <view class="product-type">{{ props.item.brand }}</view>
    <view class="product-brand">{{ props.item.modelNumber }}</view>
    <view class="product-brand" v-if="isShowStoreQuantity">
      库存：{{ props.item.canUsedQuantity }}
    </view>

    <uv-checkbox
      :customStyle="{
        position: 'absolute',
        top: '50%',
        right: '20px',
        transform: 'translateY(-50%)',
      }"
      shape="square"
      :disabled="props.item.disabled"
      :name="props.item.id || ''"
      activeColor="#09a965"
    ></uv-checkbox>
  </view>
</template>

<script lang="ts" setup>
import { computed, ref, watch, onMounted } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['selectProduct'])

const stockType = ref('')

// 获取页面参数
const getPageParams = () => {
  const pages = getCurrentPages()
  if (pages && pages.length > 0) {
    const currentPage = pages[pages.length - 1]
    // @ts-expect-error - UniApp 页面实例结构与 TS 类型定义不匹配
    if (currentPage && currentPage.options) {
      // @ts-expect-error - UniApp 页面实例结构与 TS 类型定义不匹配
      stockType.value = currentPage.options.stockType || ''
    }
  }
}

// 组件挂载时获取页面参数
onMounted(() => {
  getPageParams()
})

const STOCK_OUT = computed(() => {
  return stockType.value === 'STOCK_OUT'
})

const isShowStoreQuantity = computed(() => {
  return STOCK_OUT.value || (props.item.warehouseId !== '0' && props.item.cooperateTenantId !== '0')
})

// 删除已选择的产品
const deleteProduct = () => {
  // 删除二次请确认
  console.log('shanchu')
}
</script>

<style lang="scss" scoped>
.product {
  box-sizing: border-box;
  padding: 32rpx 40rpx;
  margin: 0 0rpx 24rpx;
  background-color: #f8f9fa;
  border-radius: 24rpx;
  font-size: 28rpx;
  color: #666;
  position: relative;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  width: 500rpx;

  .product-name {
    font-size: 32rpx;
    font-weight: 600;
    margin-bottom: 16rpx;
    color: #333;
  }

  .product-brand,
  .product-type {
    margin-bottom: 12rpx;
    display: flex;
    align-items: center;

    &::before {
      content: '';
      display: inline-block;
      width: 8rpx;
      height: 8rpx;
      background-color: #09a965;
      border-radius: 50%;
      margin-right: 16rpx;
    }
  }

  .bottom-step {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16rpx;

    .inventory {
      margin-left: 110rpx;
      color: #09a965;
      font-weight: 500;
    }

    .step {
      display: flex;
      align-items: center;
      color: #1890ff;
    }
  }

  /* 不再需要这个类，已通过customStyle设置样式 */
}
</style>
