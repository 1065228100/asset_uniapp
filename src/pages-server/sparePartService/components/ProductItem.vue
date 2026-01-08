<template>
  <view class="Product">
    <view class="product-name">{{ item.name }}</view>
    <view class="product-brand">{{ item.brand }}</view>
    <view class="product-type">{{ item.type }}</view>
    <view class="bottom-step">
      <view class="inventory" v-if="item.warehouseId != '0'">
        库存 {{ item.canUsedQuantity }} 台
      </view>
      <view class="step">
        {{ operationType }}：
        <uv-number-box
          v-model="itemQuantity"
          :min="1"
          :max="maxValue"
          integer
          :step="1"
          @change="onChange"
        />
      </view>
    </view>
    <!-- 删除按钮 -->
    <view class="delete-icon" @click="deleteProduct">
      <view class="i-carbon-close-outline" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true,
    default: () => ({
      name: '',
      brand: '',
      type: '',
      storeQuantity: 0,
      value: 1,
      min: 1,
      max: 999,
    }),
  },
})

const emit = defineEmits(['deleteProduct', 'update:item'])

// 使用本地数据避免直接修改props
const itemQuantity = ref(props.item.changeQuantity || 1)

// 监听数量变化，通过事件更新父组件数据
// watch(itemQuantity, (newVal) => {
//   emit('update:item', { ...props.item, changeQuantity: newVal })
// })

// 处理number-box组件的change事件
const onChange = (e) => {
  console.log('onChange-e', e)
  emit('update:item', { ...props.item, changeQuantity: e.value })
}

// 初始化时同步数据
watch(
  () => props.item.changeQuantity,
  (newVal) => {
    console.log('onChange-newVal', newVal, itemQuantity.value)
    if (newVal !== itemQuantity.value) {
      const value = newVal || 1
      itemQuantity.value = value
      if (!newVal) {
        // 当changeQuantity为空时，将默认值1传递给父组件
        console.log('onChange-value', value)
        emit('update:item', { ...props.item, changeQuantity: value })
      }
    }
  },
  { immediate: true },
)

const stockType = computed(() => {
  try {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    // 使用uni-app标准方式获取页面参数
    return (currentPage as any)?.options?.stockType || 'STOCK_IN'
  } catch (error) {
    return 'STOCK_IN'
  }
})

const operationType = computed(() => {
  return stockType.value === 'STOCK_OUT' ? '出库' : '入库'
})

const maxValue = computed(() => {
  return stockType.value === 'STOCK_OUT' ? props.item.canUsedQuantity : 10000
})

// 删除已选择的产品
const deleteProduct = () => {
  emit('deleteProduct', props.item)
}
</script>

<style scoped lang="scss">
.Product {
  box-sizing: border-box;
  padding: 20rpx 40rpx;
  margin: 0 20rpx;
  margin-bottom: 20rpx;
  background-color: #e2f0fe;
  font-size: 24rpx;
  color: #999;
  position: relative;
  .product-name {
    font-size: 28rpx;
    font-weight: 600;
    margin-bottom: 10rpx;
    color: #000;
  }
  .product-brand {
    margin-bottom: 10rpx;
  }
  .product-type {
    margin-bottom: 10rpx;
  }
  .bottom-step {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    .inventory {
      margin-left: 90rpx;
      color: green;
    }
    .step {
      margin-left: 110rpx;
      display: flex;
      align-items: center;
      color: #1890ff;
    }
  }
  .delete-icon {
    position: absolute;
    top: -6rpx;
    left: -14rpx;
    font-size: 40rpx;
    color: #1890ff;
  }
}
</style>
