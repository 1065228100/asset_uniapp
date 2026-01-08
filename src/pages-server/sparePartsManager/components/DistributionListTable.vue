<!-- 分配发货清单表格组件 -->
<template>
  <view class="distribution-list-container">
    <view class="list-header">
      <text class="list-title">分配发货清单</text>
      <text class="list-count">分配数：{{ totalCount }}</text>
    </view>

    <view class="distribution-list-table" v-if="productList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 80rpx">ID</view>
        <view class="table-cell header-cell" style="width: 300rpx">名称</view>
        <view class="table-cell header-cell" style="width: 200rpx">型号</view>
        <view class="table-cell header-cell" style="width: 200rpx">品牌</view>
        <view class="table-cell header-cell" style="width: 120rpx">单位</view>
        <view class="table-cell header-cell" style="width: 120rpx">已分配数</view>
      </view>
      
      <!-- 表格内容 -->
      <view class="table-content">
        <view class="table-row" v-for="(item, index) in productList" :key="index">
          <view class="table-cell" style="width: 80rpx">{{ index + 1 }}</view>
          <view class="table-cell" style="width: 300rpx" :title="item.equipmentName">
            {{ item.equipmentName || '--' }}
          </view>
          <view class="table-cell" style="width: 200rpx" :title="item.modelNumber">
            {{ item.modelNumber || '--' }}
          </view>
          <view class="table-cell" style="width: 200rpx" :title="item.brand">
            {{ item.brand || '--' }}
          </view>
          <view class="table-cell" style="width: 120rpx">
            {{ item.unit || '--' }}
          </view>
          <view class="table-cell" style="width: 120rpx">
            {{ item.assignQuantity || '--' }}
          </view>
        </view>
      </view>
    </view>
    
    <view v-else class="empty-container">
      <uv-empty text="暂无分配清单" mode="list" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

// 定义props
const props = defineProps({
  productList: {
    type: Array,
    default: () => [],
  },
})

// 计算属性
const totalCount = computed(() => {
  return props.productList.reduce((total: number, item: any) => {
    return total + (Number(item.assignQuantity) || 0)
  }, 0)
})
</script>

<style lang="scss" scoped>
.distribution-list-container {
  margin: 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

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

.distribution-list-table {
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
  border: 1px solid #eee;
  border-radius: 0 0 16rpx 16rpx;

  .table-header,
  .table-row {
    display: flex;
    min-width: max-content;
    border-bottom: 1px solid #eee;
    flex-shrink: 0;
  }

  .table-header {
    background-color: #f8f9fa;
    font-weight: 400;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .table-content {
    max-height: 600rpx;
  }

  .table-cell {
    word-wrap: break-word;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    border-right: 1px solid #eee;
    min-width: 80rpx;
    padding: 20rpx;
    box-sizing: border-box;
    text-align: center;
    font-size: 24rpx;
    color: #666666;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80rpx;
    flex-shrink: 0;

    &:last-child {
      border-right: none;
    }
  }

  .header-cell {
    font-size: 26rpx;
    color: #333333;
    font-weight: 400;
    background-color: #f8f9fa;
  }

  .table-row:last-child {
    border-bottom: none;
  }
}

.empty-container {
  padding: 60rpx 32rpx;
}
</style>
