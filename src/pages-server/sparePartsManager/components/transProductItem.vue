<template>
  <view class="Product">
    <view class="product-name">{{ item.name }}</view>
    <view class="product-brand">{{ item.brand }}</view>
    <view class="product-type">{{ item.type }}</view>
    <view class="bottom-step">
      <view class="inventory">库存 {{ item.canUsedQuantity }} 台</view>
      <view class="step">
        移交：
        <uv-number-box
          v-model="itemQuantity"
          :min="1"
          :max="item.canUsedQuantity"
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
    <!-- 设备序列号选择按钮 -->
    <view v-if="item.serialFlag" class="serial-select-btn" @click="openSerialPopup">
      设备序列号选择
    </view>
  </view>

  <!-- 设备序列号选择弹窗 -->
  <uv-popup
    ref="serialPopup"
    mode="bottom"
    round="32rpx"
    @close="handlePopupClose"
    @maskClick="handlePopupClose"
    :overlay="true"
    :custom-style="{ width: '100%' }"
  >
    <view class="serial-popup-container">
      <view class="popup-header">
        <view class="popup-title">{{ item.name }}</view>
        <view class="popup-subtitle">{{ item.modelNumber }}</view>
        <view class="close-button" @click="handlePopupClose">
          <uv-icon name="close" size="36rpx" color="#8c9190" />
        </view>
      </view>

      <view class="search-section">
        <view class="search-label">序列号匹配</view>
        <uv-search
          v-model="searchQuery"
          shape="round"
          placeholder="输入序列号搜索"
          :showAction="false"
        />
        <!-- <view class="scan-icon">
          <uv-icon name="scan" size="48rpx" color="#1890ff" />
        </view> -->
      </view>

      <!-- 序列号选择提示 -->
      <view
        v-if="item.serialFlag"
        class="serial-tip"
        :class="{ 'serial-tip-error': selectedSerials.length !== itemQuantity }"
      >
        <text class="tip-text">
          需要选择{{ selectedSerials.length }}/{{ itemQuantity }}个序列号
        </text>
      </view>

      <view class="serial-table-container">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="table-cell header-cell" style="width: 300rpx">SN</view>
          <view class="table-cell header-cell" style="width: 300rpx">申领日期</view>
          <view class="table-cell header-cell" style="width: 120rpx">选择</view>
        </view>

        <!-- 表格内容 -->
        <uv-checkbox-group v-model="selectedSerials">
          <scroll-view class="table-content" :scroll-y="true" style="max-height: 400rpx">
            <!-- 加载状态 -->
            <view v-if="loading" class="loading-container">
              <text>正在加载序列号数据...</text>
            </view>
            <!-- 无数据状态 -->
            <view v-else-if="serialList.length === 0" class="empty-container">
              <text>暂无序列号数据</text>
            </view>
            <!-- 数据列表 -->
            <view
              v-else
              class="table-row"
              v-for="(serial, index) in serialList"
              :key="serial.sn || index"
            >
              <view class="table-cell" style="width: 300rpx">
                <text class="serial-number">{{ serial.sn }}</text>
              </view>
              <view class="table-cell" style="width: 300rpx">
                {{ (serial.applyDate && formatDate(serial.applyDate, 'yyyy-MM-dd hh:mm')) || '--' }}
              </view>
              <view class="table-cell" style="width: 120rpx">
                <uv-checkbox :name="serial.sn" @change="onSerialSelect(serial, index)" />
              </view>
            </view>
          </scroll-view>
        </uv-checkbox-group>
      </view>

      <view class="popup-footer">
        <view class="cancel-btn" @click="handlePopupClose">取消</view>
        <view
          class="confirm-btn"
          :class="{
            'confirm-btn-disabled': item.serialFlag && selectedSerials.length !== itemQuantity,
          }"
          @click="confirmSelection"
        >
          确定
        </view>
      </view>
    </view>
  </uv-popup>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { formatDate } from '@/utils/index'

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

// 序列号弹窗相关
const serialPopup = ref<any>(null)
const searchQuery = ref('')
const serialList = ref([])
const loading = ref(false)
const selectedSerials = ref<string[]>([])

// 防抖定时器
let searchTimer: number | null = null

// 使用本地数据避免直接修改props
const itemQuantity = ref(props.item.changeQuantity || 1)

// 监听数量变化，通过事件更新父组件数据
// watch(itemQuantity, (newVal) => {
//   emit('update:item', { ...props.item, changeQuantity: newVal })
// })

// 处理number-box组件的change事件
const onChange = (e: any) => {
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

// const operationType = computed(() => {
//   return stockType.value === 'STOCK_OUT' ? '出库' : '入库'
// })

const maxValue = computed(() => {
  return stockType.value === 'STOCK_OUT' ? props.item.canUsedQuantity : 10000
})

// 删除已选择的产品
const deleteProduct = () => {
  emit('deleteProduct', props.item)
}

// 获取用户信息
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 获取SN列表接口调用
const getSnList = async (serialNumber?: string) => {
  loading.value = true

  const userInfo = getUserInfo()

  if (!userInfo.userId || !props.item.equipmentTypeId) {
    console.error('缺少必要参数: userId 或 equipmentTypeId')
    loading.value = false
    return
  }

  const params = {
    userId: userInfo.userId,
    equipmentTypeId: props.item.equipmentTypeId,
    serialNumber: serialNumber || searchQuery.value || '',
    canUsedQueryFlag: true,
  }

  const res = await httpPost('/drsp_elf/equipment/stock/detail/list', params)

  if (res.code === 0 && res.data && (res.data as any).result) {
    // 过滤出带序列号的数据，并格式化为需要的结构
    const resultList = (res.data as any).result
    serialList.value = resultList
      .filter((item: any) => item.serialFlag && item.serialNumber)
      .map((item: any) => ({
        sn: item.serialNumber,
        applyDate: item.createTime || '',
        selected: selectedSerials.value.includes(item.serialNumber), // 根据当前选中状态设置
        equipmentId: item.equipmentId,
        equipmentName: item.equipmentName,
        brand: item.brand,
        modelNumber: item.modelNumber,
      }))
  } else {
    console.error('获取SN列表失败:', res.msg || '未知错误')
    serialList.value = []
  }

  loading.value = false
}

// 防抖搜索函数
const debouncedSearch = () => {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    getSnList()
  }, 500) // 500ms 防抖延迟
}

// 监听搜索框变化
watch(searchQuery, () => {
  console.log('111')
  // 只有在弹窗打开状态下才触发搜索
  // if (serialPopup.value?.isShow) {
  console.log('2222')
  debouncedSearch()
  // }
})

// 序列号弹窗相关方法
const openSerialPopup = async () => {
  // 恢复之前选中的序列号状态
  if (props.item.selectedSerials && props.item.selectedSerials.length > 0) {
    selectedSerials.value = props.item.selectedSerials.map((item) => item.sn)
  } else {
    selectedSerials.value = []
  }
  searchQuery.value = ''
  // 打开弹窗前先获取SN列表
  await getSnList()
  serialPopup.value?.open()
}

const handlePopupClose = () => {
  // 清理防抖定时器
  if (searchTimer) {
    clearTimeout(searchTimer)
    searchTimer = null
  }
  serialPopup.value?.close()
}

const onSerialSelect = (serial: any, index: number) => {
  console.log('选择序列号:', serial, index)
  // 更新 serialList 中对应项的 selected 状态
  const serialItem = serialList.value[index]
  if (serialItem) {
    serialItem.selected = selectedSerials.value.includes(serial.sn)
  }
}

const confirmSelection = () => {
  // 如果需要序列号且数量不匹配，显示提示
  if (props.item.serialFlag && selectedSerials.value.length !== itemQuantity.value) {
    uni.showToast({
      title: `请选择${itemQuantity.value}个序列号`,
      icon: 'none',
      duration: 2000,
    })
    return
  }

  const selectedSerialItems = serialList.value.filter((item) =>
    selectedSerials.value.includes(item.sn),
  )
  console.log('确认选择的序列号:', selectedSerialItems)

  // 将选中的序列号信息传递给父组件，包含equipmentId信息
  emit('update:item', {
    ...props.item,
    changeQuantity: itemQuantity.value,
    selectedSerials: selectedSerialItems.map((item) => ({
      ...item,
      equipmentId: item.equipmentId, // 将equipmentId作为equipmentId传递
    })),
  })

  handlePopupClose()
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
      margin-left: 70rpx;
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
  .serial-select-btn {
    position: absolute;
    top: 10rpx;
    right: 10rpx;
    background: #1890ff;
    color: #fff;
    padding: 8rpx 16rpx;
    border-radius: 8rpx;
    font-size: 22rpx;
    &:active {
      opacity: 0.8;
    }
  }
}

// 弹窗样式
.serial-popup-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 1000rpx;
  overflow: hidden;
  background: #fff;

  .popup-header {
    display: flex;
    flex-direction: column;
    padding: 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    position: relative;

    .popup-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 8rpx;
    }

    .popup-subtitle {
      font-size: 24rpx;
      color: #999;
    }

    .close-button {
      position: absolute;
      top: 32rpx;
      right: 32rpx;
      width: 60rpx;
      height: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      &:active {
        opacity: 0.7;
      }
    }
  }

  .search-section {
    display: flex;
    align-items: center;
    padding: 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    position: relative;

    .search-label {
      font-size: 28rpx;
      color: #333;
      // margin-bottom: 16rpx;
      margin-right: 10rpx;
    }

    .scan-icon {
      position: absolute;
      right: 48rpx;
      top: 50%;
      transform: translateY(-50%);
      width: 60rpx;
      height: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      &:active {
        opacity: 0.7;
      }
    }
  }

  .serial-tip {
    padding: 16rpx 32rpx;
    background-color: #f0f9ff;
    border-left: 4rpx solid #1890ff;
    margin: 0 32rpx;
    border-radius: 8rpx;

    .tip-text {
      font-size: 24rpx;
      color: #1890ff;
      font-weight: 500;
    }

    &.serial-tip-error {
      background-color: #fff2f0;
      border-left-color: #ff4d4f;

      .tip-text {
        color: #ff4d4f;
      }
    }
  }

  .serial-table-container {
    flex: 1;
    overflow: hidden;

    .table-header,
    .table-row {
      display: flex;
      border-bottom: 1px solid #eee;
    }

    .table-header {
      background-color: #f8f9fa;
      font-weight: 400;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .table-content {
      flex: 1;
    }

    .table-cell {
      padding: 20rpx;
      box-sizing: border-box;
      text-align: center;
      font-size: 24rpx;
      color: #666666;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80rpx;
      border-right: 1px solid #eee;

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

    .serial-number {
      color: #1890ff;
      font-weight: 500;
    }

    .loading-container,
    .empty-container {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60rpx 20rpx;
      color: #999;
      font-size: 24rpx;
    }
  }

  .popup-footer {
    display: flex;
    padding: 32rpx;
    gap: 20rpx;
    border-top: 1rpx solid #f0f0f0;

    .cancel-btn,
    .confirm-btn {
      flex: 1;
      height: 80rpx;
      border-radius: 8rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      &:active {
        opacity: 0.8;
      }
    }

    .cancel-btn {
      background: #f5f5f5;
      color: #666;
    }

    .confirm-btn {
      background: #1890ff;
      color: #fff;

      &.confirm-btn-disabled {
        background: #d9d9d9;
        color: #999;
        cursor: not-allowed;
      }
    }
  }
}
</style>
