<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '设备出库',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="relative bg-[#f4f7fc] text-[#1e293b] flex flex-col w-full h-full">
    <!-- 出库记录列表区域 -->
    <view class="records-section rounded-[12rpx] overflow-hidden shadow-sm flex-1 flex flex-col">
      <view
        class="records-header px-[24rpx] bg-white border-b border-[#eef2f6] flex justify-between items-center"
      >
        <view class="records-title text-[32rpx] font-semibold text-[#1e293b] flex items-center">
          <view class="w-[8rpx] h-[32rpx] bg-[#4080ff] rounded-[4rpx] mr-[16rpx]"></view>
          出库记录
        </view>
        <view class="header-buttons flex items-center">
          <!-- <view
            class="add-btn flex items-center justify-center mr-[24rpx] px-[24rpx] py-[12rpx] bg-[#4080ff] text-white rounded-[8rpx]"
            @click="goToAddRecord"
          >
            <text class="text-[26rpx]">新增</text>
          </view> -->
          <view
            class="filter-btn flex items-center justify-center p-[12rpx] text-[#000] rounded-[8rpx]"
            @click="toggleFilterPopup"
          >
            <view class="i-carbon-filter text-[36rpx]"></view>
          </view>
        </view>
      </view>
      <view class="flex-1 flex flex-col w-full h-full overflow-hidden">
        <!-- 移除表格头部，改用列表展示 -->
        <ScrollView
          :data="records"
          :loadStatus="loadMoreStatus"
          :hasMore="hasMore"
          :height="'auto'"
          :emptyText="'暂无出库记录'"
          :emptyButtonText="'添加记录'"
          :isFirstLoading="isFirstLoading"
          @loadMore="loadMoreData"
          @refresh="onRefresh"
          ref="scrollViewRef"
          class="custom-scroll-view flex-1"
        >
          <template #default>
            <view v-for="(item, index) in records" :key="item.orderNo || item.id || index">
              <!-- 每个记录项改为卡片式布局 -->
              <view
              class="bg-white record-item-card mt-[24rpx] p-[24rpx] bg-white rounded-[16rpx] shadow-sm border border-[#eef2f6] mx-[32rpx]"
              v-if="item"
              @click="viewDeviceDetail(item.deviceId)"
            >
              <!-- 记录卡片头部：设备名称和操作类型 -->
              <view class="card-header flex justify-between items-center mb-[16rpx]">
                <view
                  class="device-name text-[32rpx] font-medium text-[#1e293b] flex items-center flex-1 mr-[10rpx]"
                >
                  <!-- :class="getDeviceTypeIcon(item.deviceType)" -->
                  {{ item.deviceName }}
                </view>
                <view class="operation-badge">
                  <text
                    class="operation-type inline-block py-[8rpx] px-[20rpx] rounded-[24rpx] text-[26rpx] font-medium text-center"
                    :class="
                      item.type === 'OUT'
                        ? 'bg-[#ecfdf5] text-[#10b981]'
                        : 'bg-[#fff1f2] text-[#ef4444]'
                    "
                  >
                    {{ item.typeName }}
                  </text>
                </view>
              </view>

              <!-- 记录卡片内容：显示关键信息 -->
              <view class="card-content">
                <view class="info-row flex mb-[12rpx]">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">出库类型:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ item.subTypeName || '无' }}
                  </view>
                </view>
                <view class="info-row flex mb-[12rpx]">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">型号规格:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ item.specification || '无' }}
                  </view>
                </view>

                <view class="info-row flex mb-[12rpx]">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">出库时间:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ formatDate(item.outInTime, 'yyyy-MM-dd hh:mm:ss') || '无' }}
                  </view>
                </view>

                <view class="info-row flex mb-[12rpx]">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">所在库房:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ item.warehouseName || '无' }}
                  </view>
                </view>
                <view class="info-row flex mb-[12rpx]">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">所属机构:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ item.customerOrgName || '无' }}
                  </view>
                </view>
                <view class="info-row flex">
                  <view class="info-label text-[28rpx] text-[#64748b] w-[140rpx]">客户用户:</view>
                  <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                    {{ item.customerTenantName || '无' }}
                  </view>
                </view>
              </view>

              <!-- 卡片底部：按钮 -->
              <view
                class="card-footer flex justify-between mt-[16rpx] pt-[16rpx] border-t border-[#eef2f6]"
              >
                <!-- <view
                class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#f1f5fe] text-[#4080ff] rounded-[6rpx] text-[26rpx]"
                @click.stop="editDevice(item.deviceId)"
              >
                编辑
              </view> -->
                <view
                  class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#f1f5fe] text-[#4080ff] rounded-[6rpx] text-[26rpx]"
                  @click.stop="viewDeviceDetail(item.deviceId)"
                >
                  详情
                </view>
                <!-- <view
                class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#fff1f2] text-[#ef4444] rounded-[6rpx] text-[26rpx]"
                @click.stop="showDeleteConfirm(item)"
              >
                删除
              </view> -->
              </view>
            </view>
            </view>
          </template>
          <!-- 这里可以使用自定义的加载状态UI组件 -->
          <!-- <template #loadingStatus>
          <view
            class="loading-more flex justify-center items-center py-[20rpx]"
            v-if="records.length > 0"
          >
          </view>
        </template> -->
        </ScrollView>
      </view>
    </view>

    <!-- 悬浮筛选按钮 -->
    <view class="float-filter-btn flex items-center justify-center" @click="add">
      <view class="i-carbon-add-large text-[#fff] text-[36rpx]"></view>
    </view>

    <!-- 搜索表单弹窗 -->
    <SearchFrom
      :initialValues="filters"
      :show="showFilterPopup"
      @search="applyFilters"
      @filterChange="onFilterChange"
      @close="showFilterPopup = false"
    />

    <!-- 删除确认弹窗 -->
    <!-- <uv-modal
      ref="deleteModal"
      title="删除确认"
      :content="'确定要删除设备 ' + (currentDevice?.deviceName || '') + ' 吗？'"
      @confirm="confirmDelete"
      :asyncClose="true"
      @cancel="cancelDelete"
      :showCancelButton="true"
    ></uv-modal> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
// 导入搜索表单组件
import SearchFrom from './components/searchFrom.vue'
// 导入新的ScrollView组件
import ScrollView from '@/components/scrollView/index.vue'
// 导入 http 请求函数
import { httpPost } from '@/utils/http'
import { formatDate } from '@/utils/index'

// 筛选条件
const filters = ref({
  beginTime: '',
  endTime: '',
  warehouseType: '',
  productId: '',
  subType: '',
  customerOrgId: '',
  customerTenantId: '',
})

// 搜索表单弹窗显示状态
const showFilterPopup = ref(false)

// 切换筛选弹窗显示状态
const toggleFilterPopup = () => {
  showFilterPopup.value = !showFilterPopup.value
}

// 处理筛选条件变化
const onFilterChange = (newFilters) => {
  filters.value = { ...newFilters }
}

// 应用筛选条件
const applyFilters = (newFilters) => {
  // 更新筛选条件
  if (newFilters) {
    filters.value = { ...newFilters }
  }

  // 重置
  currentPage.value = 1
  loadMoreStatus.value = 'loadmore'
  hasMore.value = true

  console.log('applyFilters', filters.value)
  // 加载数据
  loadOutStoreData()
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 新增出库记录
const add = () => {
  uni.navigateTo({
    url: '/pages-sub/outStoreAdd/index',
  })
}
// 新增记录
const goToAddRecord = () => {
  uni.navigateTo({
    url: '/pages/equipInStore/add',
  })
}

// 出库记录类型定义
interface OutStoreRecord {
  id: number
  deviceId: number
  deviceName: string
  deviceSn: string
  specification: string
  fixedAssetNum: string
  outInTime: string
  orderNum: string
  type: string
  typeName: string
  subType: string
  subTypeName: string
  warehouseName: string
  customerOrgName: string
  customerTenantName: string
}

// 出库记录
const records = ref<OutStoreRecord[]>([])

// 滚动加载相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)
const hasMore = ref(true)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const refresherTriggered = ref(false)
const isFirstLoading = ref(true)

// 加载更多数据
const loadMoreData = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  loadOutStoreData(false)
}

// 下拉刷新
const onRefresh = async () => {
  // 显示刷新中状态
  refresherTriggered.value = true

  try {
    // 重置页码和加载状态
    currentPage.value = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await loadOutStoreData()

    // 提示刷新成功
    uni.showToast({
      title: '刷新成功',
      icon: 'success',
      duration: 1000,
    })
  } catch (error) {
    console.error('刷新数据失败', error)
    uni.showToast({
      title: '刷新失败，请重试',
      icon: 'none',
    })
  } finally {
    // 结束刷新状态
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
    refresherTriggered.value = false
  }
}

// 监听 ScrollView 组件的刷新完成
const scrollViewRef = ref(null)

// 格式化日期 (用于记录列表显示)

// const formatDate = (dateString) => {
//   if (!dateString) return ''
//   const date = new Date(dateString)
//   return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
// }

// 查看设备详情
const viewDeviceDetail = (deviceId) => {
  uni.navigateTo({
    url: `/pages-sub/outStoreDetail/index?id=${deviceId}`,
  })
}

// 当前操作的设备
// const currentDevice = ref<OutStoreRecord | null>(null)

// 删除确认框引用
// const deleteModal = ref(null)

// 显示删除确认对话框
// const showDeleteConfirm = (item) => {
//   currentDevice.value = item
//   nextTick(() => {
//     deleteModal.value?.open()
//   })
// }

// 确认删除
// const confirmDelete = async () => {
//   if (!currentDevice.value) {
//     deleteModal.value?.close()
//     return
//   }

//   try {
//     // 调用删除API
//     const res = await httpPost('/drsp_asset/device/delete', {
//       deviceId: currentDevice.value.deviceId,
//     })

//     if (res.code === 0) {
//       // 从列表中移除该设备
//       records.value = records.value.filter(
//         (item) => item.deviceId !== currentDevice.value?.deviceId,
//       )

//       // 显示删除成功提示
//       uni.showToast({
//         title: '删除成功',
//         icon: 'success',
//         duration: 2000,
//       })

//       // 清空当前操作设备
//       currentDevice.value = null
//     } else {
//       // 删除失败
//       uni.showToast({
//         title: res.msg || '删除失败',
//         icon: 'none',
//         duration: 2000,
//       })
//     }
//   } catch (error) {
//     console.error('删除设备失败', error)
//     uni.showToast({
//       title: '删除失败，请重试',
//       icon: 'none',
//     })
//   } finally {
//     // 无论成功或失败，关闭确认框
//     deleteModal.value?.close()
//   }
// }

// // 取消删除
// const cancelDelete = () => {
//   currentDevice.value = null
//   deleteModal.value?.close()
// }

// 跳转到编辑设备页面
const editDevice = (deviceId) => {
  uni.navigateTo({
    url: `/pages/equipInStore/edit?id=${deviceId}`,
  })
}

// 初始化数据
onLoad(() => {
  // 获取设备类型列表
  // fetchDeviceTypes()
  // 加载出库台账数据
  // loadOutStoreData()
})

// 添加onShow生命周期钩子函数，当页面显示/重新显示时触发
onShow(() => {
  console.log('页面显示/重新显示')
  currentPage.value = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 刷新数据
  loadOutStoreData(true)
})

// 加载出库台账数据
const loadOutStoreData = async (reset = true) => {
  try {
    // 显示加载中提示
    // uni.showLoading({
    //   title: '数据加载中',
    // })

    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const params = {
      beginTime: filters.value.beginTime || '',
      endTime: filters.value.endTime || '',
      customerOrgId: filters.value.customerOrgId || '',
      customerOrgIds: filters.value.customerOrgId ? [filters.value.customerOrgId] : [],
      customerTenantId: filters.value.customerTenantId || '',
      customerTenantIds: filters.value.customerTenantId ? [filters.value.customerTenantId] : [],
      productId: filters.value.productId || '',
      productIds: filters.value.productId ? [filters.value.productId] : [],
      subType: filters.value.subType || '',
      subTypes: filters.value.subType ? [filters.value.subType] : [],
      warehouseId: filters.value.warehouseId || '',
      warehouseIds: filters.value.warehouseId ? [filters.value.warehouseId] : [],
      pageNo: reset ? 1 : currentPage.value,
      pageSize: pageSize.value,
    }

    // 发送API请求
    const res = await httpPost('/drsp_asset/device/out/page', params)

    if (res.code === 0) {
      const { result, total } = res.data

      // 更新数据
      if (reset) {
        records.value = result || []
      } else {
        // 追加数据
        records.value = [...records.value, ...(result || [])]
      }

      // 更新总记录数
      totalRecords.value = total || 0

      // 判断是否还有更多数据
      hasMore.value = records.value.length < totalRecords.value
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'

      // 首次加载完成后，设置 isFirstLoading 为 false
      if (isFirstLoading.value) {
        isFirstLoading.value = false
      }
    } else {
      // 请求失败时的处理
      uni.showToast({
        title: res.msg || '数据加载失败',
        icon: 'none',
      })
      loadMoreStatus.value = 'loadmore'
      isFirstLoading.value = false
    }
  } catch (error) {
    console.log('加载出库记录失败', error)
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  } finally {
    // 隐藏加载中提示
    // uni.hideLoading()
  }
}
</script>

<style lang="scss" scoped>
.inventory-ledger-container {
  display: flex;
  flex-direction: column;
  max-width: 1200px;
  margin: 0 auto;
  overflow: hidden;
}

.records-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.records-header {
  z-index: 10;
  flex-shrink: 0;
  height: auto;
  min-height: 88rpx;
}

.back-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5'/%3E%3Cpath d='M12 19l-7-7 7-7'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
}

.empty-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23cbd5e1' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/%3E%3Crect x='8' y='2' width='8' height='4' rx='1' ry='1'/%3E%3Cpath d='M12 11v6'/%3E%3Cpath d='M9 18h6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
}

.filter-form {
  grid-template-columns: repeat(auto-fill, minmax(300rpx, 1fr));
}

// 新增卡片列表样式
.record-item-card {
  transition: all 0.2s ease;

  &:active {
    background-color: #f8fafc;
    transform: scale(0.98);
  }
}

// 设备名称图标样式
.device-name {
  position: relative;
}

// 响应式设计
.filter-form {
  grid-template-columns: 1fr !important;
}

.loading-more {
  padding: 20rpx 0;
}

.date-range-input {
  background-color: #f8fafc;
  border-radius: 8rpx;
}

.clear-date-btn {
  z-index: 2;
}

.float-filter-btn {
  position: fixed;
  right: 32rpx;
  bottom: 300rpx;
  z-index: 99;
  width: 80rpx;
  height: 80rpx;
  background-color: rgba(64, 128, 255, 0.9);
  border-radius: 50%;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;

  &:active {
    background-color: rgba(64, 128, 255, 1);
    transform: scale(0.75);
  }
}

.custom-scroll-view {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

// 按钮点击效果
.view-btn {
  transition: all 0.2s ease;

  &:active {
    opacity: 0.8;
    transform: scale(0.95);
  }
}

// 删除按钮样式
// .view-btn:last-child {
//   &:active {
//     background-color: #fecaca;
//   }
// }
</style>
