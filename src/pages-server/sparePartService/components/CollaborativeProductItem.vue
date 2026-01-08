<!-- 流转单产品项组件 -->
<template>
  <view class="Product">
    <view class="product-name">{{ item.name || item.equipmentName }}</view>
    <view class="product-type">{{ item.modelNumber || item.modelNumber }}</view>
    <view class="product-brand">{{ item.brand || item.equipmentBrand }}</view>
    <view class="bottom-step">
      <view class="inventory"></view>
      <!-- 领用退回 -->
      <view class="step" v-if="flowType === 'RETURN_REQUEST'">
        <view style="margin-right: 50rpx; color: green">
          库存数量 {{ item.canUsedQuantity }} 台
        </view>
        退回 ：
        <uv-number-box
          v-model="item.applyQuantity"
          :min="item.min"
          :max="flowType === 'RETURN_REQUEST' ? item.canUsedQuantity : 100000"
          :integer="true"
          :customStyle="{
            width: '200rpx'
          }"
        />
      </view>
      <!-- 其他 -->
      <view class="step" v-else>
        申请 ：
        <uv-number-box
          v-model="item.applyQuantity"
          :min="item.min"
          :integer="true"
          :customStyle="{
            width: '200rpx'
          }"
        />
      </view>
    </view>
    <!-- 删除按钮 -->
    <view class="i-carbon-close delete-icon" @click="deleteProduct" />
  </view>
</template>

<script lang="ts" setup>

// 定义组件名称
defineOptions({
  name: 'CollaborativeProductItem',
})

// 定义props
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
  flowType: {
    type: String,
    default: '',
  },
})

// 定义emits
const emit = defineEmits(['deleteProduct'])

// 删除已选择的产品
const deleteProduct = () => {
  emit('deleteProduct', props.item)
}
</script>

<style scoped lang="scss">
.Product {
  box-sizing: border-box;
  //   width: 100%;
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
    justify-content: space-between;
    .inventory {
      // margin-left: 55px;
      color: green;
    }
    .step {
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
