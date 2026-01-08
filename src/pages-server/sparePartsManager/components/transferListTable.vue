<!-- 移交货品清单表格组件 -->
<template>
  <view class="apply-list-container">
    <view class="list-header">
      <text class="list-title">移交货品清单</text>
      <text class="list-count">货品总数：{{ totalCount }}</text>
    </view>

    <view class="apply-list-table" v-if="productList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 80rpx">ID</view>
        <view class="table-cell header-cell" style="width: 300rpx">名称</view>
        <view class="table-cell header-cell" style="width: 200rpx">型号</view>
        <view class="table-cell header-cell" style="width: 200rpx">品牌</view>
        <view class="table-cell header-cell" style="width: 120rpx">单位</view>
        <view class="table-cell header-cell" style="width: 120rpx">数量</view>
        <!-- <view class="table-cell header-cell" v-if="editable" style="width: 100rpx">操作</view> -->
      </view>
      
      <!-- 表格内容 -->
      <view class="table-content">
        <view class="table-row" v-for="(item, index) in productList" :key="index">
          <view class="table-cell" style="width: 80rpx">{{ index + 1 }}</view>
          <view class="table-cell" style="width: 300rpx" :title="item.name">
            <text
              v-if="item.serialFlag"
              class="serial-name"
              @click="showSerialModal(item)"
            >
              {{ item.name || '--' }}
            </text>
            <text v-else>{{ item.name || '--' }}</text>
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
             {{ item.changeQuantity || 0 }}
            <!-- <template v-if="editable">
              <uv-number-box
                v-model="item.changeQuantity"
                :min="1"
                :max="item.canUsedQuantity || 999"
                integer
                :step="1"
                @change="(e: any) => onQuantityChange(e, index)"
                :customStyle="{
                  width: '100rpx',
                  height: '60rpx'
                }"
              />
            </template>
            <template v-else>
              {{ item.changeQuantity || '--' }}
            </template> -->
          </view>
          <view class="table-cell" v-if="editable" style="width: 100rpx">
            <uv-icon 
              name="trash" 
              color="#ff4757" 
              size="20" 
              @click="onDeleteItem(index)"
            />
          </view>
        </view>
      </view>
    </view>
    
    <view v-else class="empty-container">
      <uv-empty text="暂无申请清单" mode="list" />
    </view>

    <!-- 序列号弹窗 -->
    <uv-modal ref="serialModal" :title="modalData.title" height="auto">
      <view class="serial-modal-content">
        <view class="modal-header">
          <view class="product-info">
            <!-- <text class="product-name">{{ modalData.productName }}</text> -->
            <text class="product-model">{{ modalData.productModel }}</text>
          </view>
          <view class="quantity-info">
            <text class="quantity-text">数量：{{ modalData.quantity }}</text>
          </view>
        </view>

        <view class="serial-table">
          <!-- 表格头部 -->
          <view class="serial-table-header">
            <view class="serial-cell header-cell" style="width: 80rpx">序号</view>
            <view class="serial-cell header-cell" style="width: 300rpx">SN</view>
            <view class="serial-cell header-cell" style="width: 400rpx">申领日期</view>
          </view>

          <!-- 表格内容 -->
          <view class="serial-table-content">
            <view
              class="serial-table-row"
              v-for="(serial, index) in modalData.serialList"
              :key="index"
            >
              <view class="serial-cell" style="width: 80rpx">{{ index + 1 }}</view>
              <view class="serial-cell" style="width: 300rpx">{{ serial.sn || '--' }}</view>
              <view class="serial-cell" style="width: 400rpx">{{ (serial.applyDate && formatDate(serial.applyDate, 'yyyy-MM-dd hh:mm')) || '--' }}</view>
            </view>
          </view>
        </view>
      </view>
    </uv-modal>
  </view>
</template>

<script lang="ts" setup>
import { computed, watch, ref, reactive } from 'vue'
import { formatDate } from '@/utils/index'
 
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
  serialFlag?: boolean
  unit?: string
  equipmentInfos?: Array<{
    serialNumber: string
    [key: string]: any
  }>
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

// 弹窗相关
const serialModal = ref()
const modalData = reactive({
  title: '',
  productName: '',
  productModel: '',
  quantity: 0,
  serialList: [] as Array<{
    sn: string
    applyDate: string
  }>
})

// 计算属性
const totalCount = computed(() => {
  return props.productList.reduce((total, item) => {
    return total + (Number(item.changeQuantity) || 0)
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
// 显示序列号弹窗
const showSerialModal = (item: ProductItem) => {
  // 设置弹窗数据
  modalData.title = item.name || '商品详情'
  modalData.productName = item.name || '--'
  modalData.productModel = item.modelNumber || '--'
  modalData.quantity = item.changeQuantity || 0

  // 从 item.equipmentInfos 中提取序列号数据
  modalData.serialList = []
  if (item.equipmentInfos && Array.isArray(item.equipmentInfos)) {
    modalData.serialList = item.equipmentInfos.map((equipment) => ({
      sn: equipment.serialNumber || '--',
      applyDate: equipment.storeDate ||  '--' // 这里可以根据实际需求从equipment对象中获取日期字段
    }))
  }

  // 显示弹窗
  serialModal.value?.open()
}

// 数量变化处理
const onQuantityChange = (e: any, index: number) => {
  console.log('数量变化:', e, index)
  const newList = [...props.productList]
  newList[index] = {
    ...newList[index],
    changeQuantity: e.value
  }
  emit('update:productList', newList)
  emit('change', newList)
}

// 删除项目
const onDeleteItem = (index: number) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个产品吗？',
    success: (res) => {
      if (res.confirm) {
        const newList = [...props.productList]
        newList.splice(index, 1)
        emit('update:productList', newList)
        emit('change', newList)
        emit('delete', index)
        
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      }
    }
  })
}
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

// 序列号名称样式
.serial-name {
  color: #007bff;
  cursor: pointer;
  text-decoration: underline;

  &:hover {
    color: #0056b3;
  }
}

// 序列号弹窗样式
.serial-modal-content {
  width: 100%;
  // padding: 20rpx;

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 30rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #eee;

    .product-info {
      flex: 1;

      .product-name {
        display: block;
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }

      .product-model {
        display: block;
        font-size: 28rpx;
        color: #666;
      }
    }

    .quantity-info {
      .quantity-text {
        font-size: 28rpx;
        color: #333;
        font-weight: 500;
      }
    }
  }

  .serial-table {
    border: 1rpx solid #eee;
    border-radius: 8rpx;
    overflow: hidden;

    .serial-table-header,
    .serial-table-row {
      display: flex;
      border-bottom: 1rpx solid #eee;
    }

    .serial-table-header {
      background-color: #f8f9fa;
    }

    .serial-table-row:last-child {
      border-bottom: none;
    }

    .serial-cell {
      padding: 20rpx;
      text-align: center;
      font-size: 26rpx;
      border-right: 1rpx solid #eee;
      word-break: break-all;

      &:last-child {
        border-right: none;
      }

      &.header-cell {
        font-weight: 500;
        color: #333;
        background-color: #f8f9fa;
      }
    }

    .serial-table-content {
      max-height: 600rpx;
      overflow-y: auto;

      .serial-table-row {
        .serial-cell {
          color: #666;
        }
      }
    }
  }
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
