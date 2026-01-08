<!-- 申请清单表格组件 -->
<template>
  <view class="apply-list-container">
    <view class="list-header">
      <text class="list-title">申请清单</text>
      <text class="list-count">货品数：{{ totalCount }}</text>
    </view>

    <view class="apply-list-table" v-if="productList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 80rpx">ID</view>
        <view class="table-cell header-cell" style="width: 300rpx">名称</view>
        <view class="table-cell header-cell" style="width: 200rpx">型号</view>
        <view class="table-cell header-cell" style="width: 200rpx">品牌</view>
        <view class="table-cell header-cell" style="width: 120rpx">单位</view>
        <view class="table-cell header-cell" style="width: 120rpx">申领数</view>
        <view class="table-cell header-cell" style="width: 120rpx">分配数</view>
        <!-- <view class="table-cell header-cell" v-if="editable" style="width: 100rpx">操作</view> -->
      </view>
      
      <!-- 表格内容 -->
      <view class="table-content">
        <view class="table-row" v-for="(item, index) in productList" :key="index">
          <view class="table-cell" style="width: 80rpx">{{ index + 1 }}</view>
          <view class="table-cell" style="width: 300rpx" :title="item.name">
            {{ item.name || '--' }}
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
            <!-- <template v-if="editable">
              <uv-number-box
                v-model="item.changeQuantity"
                :min="1"
                :max="item.canUsedQuantity || 999"
                integer
                :step="1"
                @change="(e) => onQuantityChange(e, index)"
                :customStyle="{
                  width: '100rpx',
                  height: '60rpx'
                }"
              />
            </template> -->
            <!-- <template> -->
              {{ item.applyQuantity || 0 }}
            <!-- </template> -->
          </view>
          <view class="table-cell" style="width: 120rpx">{{ item.assignQuantity || 0 }}</view>
          <!-- <view class="table-cell" v-if="editable" style="width: 100rpx">
            <uv-icon 
              name="trash" 
              color="#ff4757" 
              size="20" 
              @click="onDeleteItem(index)"
            />
          </view> -->
        </view>
      </view>
    </view>
    
    <view v-else class="empty-container">
      <uv-empty text="暂无申请清单" mode="list" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, watch } from 'vue'

// 定义组件名称
defineOptions({
  name: 'ApplyListTable',
})

// 定义接口
interface ProductItem {
  id?: string
  name?: string
  brand?: string
  modelNumber?: string
  canUsedQuantity?: number
  changeQuantity?: number
  [key: string]: any
}

// 定义props
interface Props {
  productList?: ProductItem[]
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  productList: () => [],
  editable: false,
})

// 定义emits
const emit = defineEmits<{
  'update:productList': [value: ProductItem[]]
  'change': [value: ProductItem[]]
  'delete': [index: number]
}>()

// 计算属性
const totalCount = computed(() => {
  return props.productList.reduce((total, item) => {
    return total + (Number(item.applyQuantity) || 0)
  }, 0)
})

// 监听产品列表变化
watch(() => props.productList, (newVal) => {
  // 确保每个产品都有默认的申领数量
  const updatedList = newVal.map(item => ({
    ...item,
    changeQuantity: item.changeQuantity || 1
  }))
  
  if (JSON.stringify(updatedList) !== JSON.stringify(newVal)) {
    emit('update:productList', updatedList)
    emit('change', updatedList)
  }
}, { deep: true, immediate: true })

// 方法
// 数量变化处理
// const onQuantityChange = (e: any, index: number) => {
//   console.log('数量变化:', e, index)
//   const newList = [...props.productList]
//   newList[index] = {
//     ...newList[index],
//     changeQuantity: e.value
//   }
//   emit('update:productList', newList)
//   emit('change', newList)
// }

// 删除项目
// const onDeleteItem = (index: number) => {
//   uni.showModal({
//     title: '确认删除',
//     content: '确定要删除这个产品吗？',
//     success: (res) => {
//       if (res.confirm) {
//         const newList = [...props.productList]
//         newList.splice(index, 1)
//         emit('update:productList', newList)
//         emit('change', newList)
//         emit('delete', index)
        
//         uni.showToast({
//           title: '删除成功',
//           icon: 'success'
//         })
//       }
//     }
//   })
// }
</script>

<style lang="scss" scoped>
.apply-list-container {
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

.apply-list-table {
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

// 数量输入框样式调整
:deep(.uv-number-box) {
  .uv-number-box__input {
    font-size: 24rpx !important;
    height: 60rpx !important;
    line-height: 60rpx !important;
  }
  
  .uv-number-box__minus,
  .uv-number-box__plus {
    width: 50rpx !important;
    height: 60rpx !important;
    font-size: 20rpx !important;
  }
}
</style>
