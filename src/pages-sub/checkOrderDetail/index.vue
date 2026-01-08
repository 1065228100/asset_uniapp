<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '摸底工单详情',
  },
}
</route>

<template>
  <view
    class="check-order-detail-container relative bg-[#f4f7fc] text-[#1e293b] flex flex-col"
    :style="{
      marginTop: safeAreaInsets?.top + 50 + 'px',
      height: `calc(100vh - ${safeAreaInsets?.top + 50}px)`,
    }"
  >
    <!-- 顶部导航栏 -->
    <uv-navbar title="摸底工单详情" @leftClick="goBack"></uv-navbar>

    <!-- 网点信息卡片 - 从AssetInspectionDetail.vue移植 -->
    <view class="site-section mt-[20rpx] bg-white">
      <!-- 单个网点卡片 -->
      <view class="site-card flex items-center px-[24rpx] py-[32rpx] border-t border-[#f0f0f0]">
        <view
          class="site-icon w-[80rpx] h-[80rpx] rounded-[8rpx] bg-[#f0f7ff] flex items-center justify-center mr-[24rpx]"
        >
          <view class="i-carbon-home w-[48rpx] h-[48rpx] text-[#4080ff]"></view>
        </view>

        <view class="site-content flex-1 overflow-hidden">
          <view class="site-name text-[32rpx] font-medium text-[#333] mb-[8rpx] line-clamp-3">
            {{ orderDetailInfo.childCustomerName }}
          </view>
          <view class="site-address text-[28rpx] text-[#666] mb-[16rpx] line-clamp-3">
            {{
              orderDetailInfo.contactAddress
                ? orderDetailInfo.contactAddress.replace(/\$/g, '')
                : ''
            }}
          </view>

          <!-- <view class="site-meta">
            <view class="progress-container">
              <view
                class="progress-bar h-[8rpx] bg-[#f5f5f5] rounded-[4rpx] overflow-hidden mb-[8rpx]"
              >
                <view
                  class="progress-fill h-full rounded-[4rpx]"
                  :class="
                    currentSite.status === 'completed'
                      ? 'bg-[#52c41a]'
                      : currentSite.status === 'in-progress'
                        ? 'bg-[#faad14]'
                        : 'bg-[#bfbfbf]'
                  "
                  :style="{ width: `${currentSite.progress}%` }"
                ></view>
              </view>
            </view>

            <view class="meta-row flex justify-between text-[24rpx] text-[#999]">
              <view class="days-text">已排查: {{ currentSite.inspectedDays }}日</view>
            </view>
          </view> -->
        </view>

        <view
          v-if="orderDetailInfo.status === 'READY_COMPLETE'"
          class="add-device-btn py-[12rpx] px-[24rpx] bg-[#4080ff] text-white rounded-[8rpx] text-[28rpx] flex items-center justify-center"
          @click.stop="addDevice"
        >
          录入设备
        </view>

        <!-- <view class="site-arrow w-[32rpx] h-[32rpx] flex items-center justify-center">
          <view
            class="icon-arrow-right w-[24rpx] h-[24rpx] border-t-[4rpx] border-r-[4rpx] border-[#ccc] transform rotate-45"
          ></view>
        </view> -->
      </view>
    </view>

    <!-- 出入库记录列表区域 - 从index.vue移植 -->
    <view
      class="records-section rounded-[12rpx] overflow-hidden shadow-sm flex-1 flex flex-col mt-[20rpx]"
    >
      <view
        class="records-header rounded-t-[12rpx] px-[24rpx] mx-[24rpx] bg-white flex justify-between items-center"
      >
        <view class="records-title text-[32rpx] font-semibold text-[#1e293b] flex items-center">
          <view class="w-[8rpx] h-[32rpx] bg-[#4080ff] rounded-[4rpx] mr-[16rpx]"></view>
          摸底记录
        </view>
        <!-- <view class="header-buttons flex items-center">
          <view
            class="filter-btn flex items-center justify-center p-[12rpx] text-[#000] rounded-[8rpx]"
            @click="toggleFilterPopup"
          >
            <view class="i-carbon-filter text-[36rpx]"></view>
          </view>
        </view> -->
      </view>

      <!-- 注释原有的ScrollView组件，改为普通的可滚动列表 -->
      <!-- <ScrollView
        :data="records"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        :height="'auto'"
        :emptyText="'暂无出入库记录'"
        :emptyButtonText="'添加记录'"
        @loadMore="loadMoreData"
        @refresh="onRefresh"
        ref="scrollViewRef"
        class="custom-scroll-view flex-1"
      >
        <template #default="{ item }">-->

      <!-- 普通可滚动区域 -->
      <scroll-view scroll-y class="records-scroll-view flex-1 px-[24rpx] w-[auto]">
        <!-- 空数据提示 -->
        <view
          v-if="records.length === 0"
          class="empty-tips flex flex-col items-center justify-center py-[100rpx]"
        >
          <view class="i-carbon-document-blank text-[80rpx] text-[#ccc] mb-[20rpx]"></view>
          <view class="empty-text text-[28rpx] text-[#999]">暂无摸底记录</view>
        </view>

        <!-- 设备列表 -->
        <view v-else>
          <view
            class="bg-white record-item-card mb-[24rpx] p-[24rpx] bg-white rounded-[16rpx] shadow-md border border-[#eef2f6]"
            v-for="(item, index) in records"
            :key="index"
          >
            <!-- 记录卡片头部：设备名称和操作类型 -->
            <view class="card-header flex justify-between items-center mb-[16rpx]">
              <view class="device-name text-[32rpx] font-medium text-[#1e293b] flex items-center">
                {{ item.deviceName }}
              </view>
              <!-- <view class="operation-badge">
                <text
                  class="operation-type inline-block py-[8rpx] px-[20rpx] rounded-[24rpx] text-[26rpx] font-medium text-center"
                  :class="
                    item.operationType === '入库'
                      ? 'bg-[#ecfdf5] text-[#10b981]'
                      : 'bg-[#fff1f2] text-[#ef4444]'
                  "
                >
                  {{ item.operationType }}
                </text>
              </view> -->
            </view>

            <!-- 记录卡片内容：显示关键信息 -->
            <view class="card-content">
              <view class="info-row flex mb-[12rpx]">
                <view class="info-label text-[28rpx] text-[#64748b] min-w-[140rpx] flex-shrink-0">
                  设备类型:
                </view>
                <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                  {{ item.productName || '无' }}
                </view>
              </view>
              <view class="info-row flex mb-[12rpx]">
                <view class="info-label text-[28rpx] text-[#64748b] min-w-[140rpx] flex-shrink-0">
                  设备型号:
                </view>
                <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                  {{ item.specification || '无' }}
                </view>
              </view>
              <view class="info-row flex mb-[12rpx]">
                <view class="info-label text-[28rpx] text-[#64748b] min-w-[140rpx] flex-shrink-0">
                  资产编号:
                </view>
                <view class="info-value text-[28rpx] text-[#1e293b] flex-1 break-all">
                  {{ item.fixedAssetNum || '无' }}
                </view>
              </view>

              <view
                class="info-row flex mb-[12rpx]"
                v-if="orderDetailInfo.status !== 'READY_COMPLETE'"
              >
                <view class="info-label text-[28rpx] text-[#64748b] min-w-[140rpx] flex-shrink-0">
                  操作时间:
                </view>
                <view class="info-value text-[28rpx] text-[#1e293b] flex-1">
                  {{ formatDate(item.createTime, 'yyyy-MM-dd hh:mm:ss') || '无' }}
                </view>
              </view>
            </view>

            <!-- 卡片底部：按钮 -->
            <view
              class="card-footer flex justify-between mt-[16rpx] pt-[16rpx] border-t border-[#eef2f6]"
            >
              <view
                v-if="orderDetailInfo.status === 'READY_COMPLETE'"
                class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#f1f5fe] text-[#4080ff] rounded-[6rpx] text-[26rpx]"
                @click.stop="editDevice(item.fixedAssetNum, item.deviceId)"
              >
                编辑
              </view>
              <view
                class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#f1f5fe] text-[#4080ff] rounded-[6rpx] text-[26rpx]"
                @click.stop="
                  viewDeviceDetail(item.fixedAssetNum, orderDetailInfo.status, item.deviceId)
                "
              >
                详情
              </view>
              <view
                v-if="orderDetailInfo.status === 'READY_COMPLETE'"
                class="view-btn flex-1 mx-[8rpx] text-center py-[10rpx] bg-[#fff1f2] text-[#ef4444] rounded-[6rpx] text-[26rpx]"
                @click.stop="showDeleteConfirm(item)"
              >
                删除
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- </template>
      </ScrollView> -->
    </view>

    <!-- 搜索表单弹窗 -->
    <!-- <SearchFrom
      v-if="showFilterPopup"
      :initialValues="filters"
      :show="showFilterPopup"
      @search="applyFilters"
      @filterChange="onFilterChange"
      @close="showFilterPopup = false"
    /> -->

    <!-- 删除确认弹窗 -->
    <uv-modal
      ref="deleteModal"
      title="删除确认"
      @confirm="confirmDelete"
      :asyncClose="true"
      @cancel="cancelDelete"
      :showCancelButton="true"
    >
      <view class="text-[32rpx]">
        确定要删除设备
        <text class="text-blue-500">{{ currentDevice?.deviceName || '' }}</text>
        吗？
      </view>
    </uv-modal>

    <!-- 完成排查底部按钮 -->
    <view
      v-if="orderDetailInfo.status === 'READY_COMPLETE'"
      class="submit-button-container px-[32rpx] py-[24rpx] bg-gradient-to-t from-[rgba(245,247,250,0.95)] to-[rgba(245,247,250,0.7)] backdrop-blur-sm shadow-lg z-10"
      :style="{
        paddingBottom: (safeAreaInsets?.bottom || 0) + 40 + 'rpx',
        bottom: 0,
      }"
    >
      <uv-button
        block
        shape="circle"
        type="primary"
        @click="finishCheckOrder"
        :loading="submitLoading"
        customStyle="box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);"
      >
        完成摸底
      </uv-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
// 导入搜索表单组件 - 请确保您有这个组件
import SearchFrom from '../storeRecordList/components/searchFrom.vue'
// 导入滚动视图组件
import ScrollView from '@/components/scrollView/index.vue'
// 导入 http 请求函数和工具函数
import { httpGet, httpPost } from '@/utils/http'
import { formatDate } from '@/utils/index'
// 导入排查单 store
// import { useOrderStore } from '@/store/order'

// 获取屏幕安全区域尺寸
const { safeAreaInsets } = uni.getWindowInfo()

// 获取排查单store
// const orderStore = useOrderStore()

// 加载状态
// const loadMoreStatus = ref('')

// 提交按钮loading状态
const submitLoading = ref(false)

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 定义排查单详情接口数据类型
interface OrderDetail {
  childCustomerName: string
  contactAddress: string
  childCustomerId: string
  customerName: string
  customerId: string
  customerTenantName: string
  customerTenantId: string
  contact: string
  contactTel: string
  status: string // 排查单状态
  tenantName: string // 租户名称
  createTime: string // 创建时间
  deviceInfos: Array<any> // 设备信息
  orderNo: string // 订单编号
}

// 存储排查单详情的数据对象
const orderDetailInfo = ref<OrderDetail>({
  childCustomerName: '',
  childCustomerId: '',
  contactAddress: '',
  customerName: '',
  customerId: '',
  customerTenantName: '',
  customerTenantId: '',
  contact: '',
  contactTel: '',
  status: '', // 排查单状态
  tenantName: '', // 租户名称
  createTime: '', // 创建时间
  deviceInfos: [], // 设备信息
  orderNo: '', // 订单编号
})

// 定义站点类型，包含从接口获取的字段
// interface SiteInfo {
//   id: string
//   name: string
//   address: string
//   status: string
//   inspectedDays: number
//   totalDays: number
//   progress: number
//   childCustomerName: string
//   contactAddress: string
//   childCustomerId: string
// }

// 当前网点数据 - 使用从接口获取的数据
// const currentSite = ref<SiteInfo>({
//   id: 'site-001',
//   name: '杭州西湖支行',
//   address: '浙江省杭州市西湖区西溪路128号',
//   status: 'in-progress',
//   inspectedDays: 8,
//   totalDays: 12,
//   progress: 65,
//   childCustomerName: '',
//   contactAddress: '',
//   childCustomerId: '',
// })

// // 获取网点状态文本
// const getStatusText = (site) => {
//   switch (site.status) {
//     case 'completed':
//       return '已核查'
//     case 'in-progress':
//       return '进行中'
//     case 'pending':
//       return '待核查'
//     default:
//       return '未知状态'
//   }
// }

// // 获取已完成的网点数量
// const getCompletedSitesCount = () => {
//   // 实际项目中应该从API获取
//   return 1
// }

// 导航到网点详情页面
// const navigateToSiteDetail = (site) => {
//   uni.navigateTo({
//     url: `/pages/siteDetail/index?siteId=${site.id}`,
//   })
// }

// 添加录入设备功能
const addDevice = () => {
  uni.navigateTo({
    url:
      '/pages-sub/checkOrderAdd/index?type=ADD' +
      '&childCustomerName=' +
      orderDetailInfo.value.childCustomerName + // 所属机构名称
      '&childCustomerId=' +
      orderDetailInfo.value.childCustomerId + // 所属机构id
      '&customerId=' +
      orderDetailInfo.value.customerId + // 下单机构id（合同方id）
      '&customerTenantId=' +
      orderDetailInfo.value.customerTenantId + // 客户商id
      '&contact=' +
      orderDetailInfo.value.contact + // 联系人
      '&contactTel=' +
      orderDetailInfo.value.contactTel + // 联系电话
      '&tenantName=' +
      orderDetailInfo.value.tenantName + // 租户名称
      '&orderNo=' +
      pageOptions.value.orderNo, // 订单编号
  })
}

// 出入库记录类型定义
// interface InventoryRecord {
//   recordId: number
//   deviceId: number
//   deviceName: string
//   deviceType: string
//   model: string
//   specification: string
//   operationTime: string
//   operationType: string
//   warehouse: string
//   orgName?: string
//   fixedAssetNum?: string
//   productName?: string
//   deviceInstallationInfo?: {
//     acceptancePersonnel?: string // 验收人员
//     channel?: string // 通道
//     deviceId?: string // 设备ID
//     installationArea?: string // 安装区域
//     installationEngineer?: string // 安装工程商
//     installationLocation?: string // 安装位置
//     installationTime?: string // 安装时间
//     installer?: string // 安装人员
//     ip?: string // IP地址
//     mac?: string // MAC地址
//     networkType?: string // 入网方式
//   }
// }

// 出入库记录
const records = ref<any>([
  // {
  //   recordId: 1,
  //   deviceId: 101,
  //   deviceName: '网络摄像机-枪机',
  //   deviceType: '摄像机-枪机',
  //   model: 'SS700-24TP-SI',
  //   specification: '400万像素',
  //   operationTime: '2025-03-23',
  //   operationType: '出库',
  //   warehouse: '工程师暂存库',
  // },
  // {
  //   recordId: 2,
  //   deviceId: 102,
  //   deviceName: '报警主机',
  //   deviceType: '报警主机',
  //   model: 'B5512',
  //   specification: '无',
  //   operationTime: '2025-03-30',
  //   operationType: '出库',
  //   warehouse: '工程师暂存库',
  // },
  // {
  //   recordId: 3,
  //   deviceId: 103,
  //   deviceName: '指纹采集仪',
  //   deviceType: '门禁控制器',
  //   model: 'ZK4500',
  //   specification: '无',
  //   operationTime: '2025-03-22',
  //   operationType: '入库',
  //   warehouse: '服务商待修库',
  // },
])

// 滚动加载相关
// const currentPage = ref(1)
// const pageSize = ref(10)
// const totalRecords = ref(0)
// const hasMore = ref(true)
// const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
// const refresherTriggered = ref(false)

// 加载更多数据
// const loadMoreData = () => {
/* 
  // 以下是原来的加载更多数据代码，现已注释
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  loadInventoryData(false)
  */
// 从store已获取所有数据，无需分页加载
// }

// 下拉刷新
// const onRefresh = async () => {
/* 注释下拉刷新相关功能
  // 显示刷新中状态
  refresherTriggered.value = true

  try {
    // 重置页码和加载状态
    currentPage.value = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await loadInventoryData()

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
  */
// }

// 监听 ScrollView 组件的刷新完成
// const scrollViewRef = ref(null)

// 查看设备详情
const viewDeviceDetail = (fixedAssetNum, status, deviceId) => {
  uni.navigateTo({
    url: `/pages-sub/checkOrderAdd/index?type=DETAIL&assetNum=${encodeURIComponent(fixedAssetNum)}&status=${status}&childCustomerId=${orderDetailInfo?.value?.childCustomerId}&customerId=${orderDetailInfo?.value?.customerId}&customerTenantId=${orderDetailInfo?.value?.customerTenantId}&deviceId=${deviceId}`,
  })
}

// 跳转到编辑设备页面
const editDevice = (fixedAssetNum, deviceId) => {
  uni.navigateTo({
    url: `/pages-sub/checkOrderAdd/index?type=EDIT&assetNum=${encodeURIComponent(fixedAssetNum)}&orderNo=${pageOptions?.value?.orderNo}&childCustomerId=${orderDetailInfo?.value?.childCustomerId}&customerId=${orderDetailInfo?.value?.customerId}&customerTenantId=${orderDetailInfo?.value?.customerTenantId}&deviceId=${deviceId}`,
  })
}

// 当前操作的设备
const currentDevice = ref<any>(null)

// 删除确认框引用
const deleteModal = ref(null)

// 页面url参数
const pageOptions = ref({
  orderNo: '', // 排查单ID
})

// 显示删除确认对话框
const showDeleteConfirm = (item) => {
  currentDevice.value = item
  nextTick(() => {
    deleteModal.value?.open()
  })
}

// 确认删除
const confirmDelete = async () => {
  console.log('currentDevice', currentDevice.value, currentDevice.value.fixedAssetNum)
  if (!currentDevice.value) {
    deleteModal.value?.close()
    return
  }

  // 调用orderStore的removeDevice方法删除设备
  // const result = orderStore.removeDevice(currentDevice.value.fixedAssetNum)
  // 调用接口删除设备
  const res = await httpPost('/drsp_asset/device/delete_order_device_by_device_id', undefined, {
    deviceId: currentDevice.value.deviceId,
  })

  if (res && res.code === 0) {
    // 显示删除成功提示
    uni.showToast({
      title: '删除成功',
      icon: 'success',
      duration: 2000,
    })
    // 刷新设备列表
    loadInventoryData()
  } else {
    uni.showToast({
      title: '删除失败，未找到对应设备',
      icon: 'none',
    })
  }
  // 关闭确认框
  deleteModal.value?.close()
  // 清空当前操作设备
  currentDevice.value = null
}

// 取消删除
const cancelDelete = () => {
  currentDevice.value = null
  deleteModal.value?.close()
}

// 加载排查单详情信息
const getOrderDetail = async (orderId) => {
  try {
    // 显示加载中提示
    uni.showLoading({
      title: '数据加载中',
    })

    // 调用接口获取排查单详情
    const response = await httpGet('/drsp_elf/inspect/order/child/detail', { orderNo: orderId })

    // 隐藏加载提示
    uni.hideLoading()

    // 处理接口响应
    if (response && response.code === 0 && response.data) {
      // 从接口获取的数据
      const data = response.data as OrderDetail

      // 更新到orderDetailInfo
      orderDetailInfo.value = {
        childCustomerName: data.childCustomerName || '', // 客户名称 (所属机构名称)
        childCustomerId: data.childCustomerId || '', // 客户ID（所属机构id）
        contactAddress: data.contactAddress || '', // 客户地址
        contact: data.contact || '', // 所属机构联系人
        contactTel: data.contactTel || '', // 所属机构联系电话
        customerName: data.customerName || '', // 客户/合同方名称
        customerId: data.customerId || '', // 客户/合同方id
        customerTenantName: data.customerTenantName || '', // 客户租户名称
        customerTenantId: data.customerTenantId || '', // 客户租户id/客户商id
        status: data.status || '', // 排查单状态
        tenantName: data.tenantName || '', // 租户名称
        createTime: data.createTime || '', // 创建时间
      }

      if (['FINISH'].includes(orderDetailInfo.value.status)) {
        records.value = data.deviceInfos || []
      }

      // 更新到currentSite显示
      // currentSite.value.childCustomerName = data.childCustomerName || '未知网点'
      // currentSite.value.contactAddress = data.contactAddress || '未知地址'
      // currentSite.value.childCustomerId = data.childCustomerId || ''

      console.log('排查单详情获取成功：', orderDetailInfo.value)
    } else {
      // 显示错误提示
      uni.showToast({
        title: response?.msg || '获取排查单详情失败',
        icon: 'none',
      })
    }
  } catch (error) {
    // 隐藏加载提示
    uni.hideLoading()

    console.error('获取排查单详情失败：', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  }
}
// const deviceList = orderStore.getDeviceList
// 加载出入库台账数据
const loadInventoryData = async (reset = true) => {
  try {
    // loadMoreStatus.value = 'loading'
    console.log('loadInventoryData', pageOptions.value.orderNo)
    // 调用接口获取设备列表
    const res = await httpPost('/drsp_asset/device/list_device_order_no', undefined, {
      orderNo: pageOptions.value.orderNo,
    })
    if (res && res.code === 0) {
      records.value = res.data || []
    } else {
      uni.showToast({
        title: res?.msg || '获取设备列表失败',
        icon: 'none',
      })
    }

    // 从store中获取设备列表数据
    // const deviceList = orderStore.getDeviceList
    // console.log('deviceList', deviceList)
    // 更新数据
    // records.value = deviceList || []
    // 设置加载状态
    // hasMore.value = false // 不需要分页加载更多
    // loadMoreStatus.value = 'nomore'

    /* 
    // 以下是原来的分页代码，现已注释
    // 准备请求参数
    const params = {
      page: reset ? 1 : currentPage.value,
      size: pageSize.value,
      ...filters.value,
    }

    // 在实际项目中使用以下代码
    // const res = await httpGet('/api/instore/list', params)

    // 模拟API响应
    const res = {
      code: 200,
      data: {
        list: reset ? records.value : [],
        total: records.value.length,
      },
    }

    if (res.code === 200) {
      const { list, total } = res.data

      // 更新数据
      if (reset) {
        records.value = list || []
      } else {
        // 追加数据
        records.value = [...records.value, ...(list || [])]
      }

      // 更新总记录数
      totalRecords.value = total || 0

      // 判断是否还有更多数据
      hasMore.value = records.value.length < totalRecords.value
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'
    } else {
      // 请求失败时的处理
      uni.showToast({
        title: res.msg || '数据加载失败',
        icon: 'none',
      })
      loadMoreStatus.value = 'loadmore'
    }
    */
  } catch (error) {
    console.log('加载设备记录失败', error)
    // loadMoreStatus.value = 'loadmore'
  }
}

// 完成排查工单
const finishCheckOrder = async () => {
  try {
    submitLoading.value = true
    // 获取排查单ID
    const orderId = pageOptions.value?.orderNo || ''

    if (!orderId) {
      uni.showToast({
        title: '排查单ID不能为空',
        icon: 'none',
      })
      return
    }

    // 从store获取设备列表以确保数据完整
    const storeDeviceList = records.value || []
    console.log('storeDeviceList', storeDeviceList)

    // 处理设备数据，将deviceInstallationInfo字段展开
    const deviceInfos = storeDeviceList.map((device) => {
      // 创建一个新对象用于存储处理后的数据
      const processedDevice = { ...device }

      // 如果设备数据中包含deviceInstallationInfo字段，则将其展开
      if (processedDevice.deviceInstallationInfo) {
        // 将deviceInstallationInfo中的所有属性直接添加到设备对象中
        Object.keys(processedDevice.deviceInstallationInfo).forEach((key) => {
          if (key !== 'deviceId') {
            processedDevice[key] = processedDevice.deviceInstallationInfo[key]
          }
        })

        // 删除原始的deviceInstallationInfo字段
        delete processedDevice.deviceInstallationInfo
      }
      processedDevice.operationType = 'INSPECT' // 操作类型-巡检

      return processedDevice
    })

    // 准备请求参数
    const requestData = {
      orderNo: orderId,
      deviceInfos,
    }

    console.log('完成排查请求参数：', requestData)

    // 调用完成排查API
    const response = await httpPost('/drsp_elf/inspect/order/finish', requestData)

    if (response && response.code === 0) {
      // 清空store中的设备列表
      // orderStore.clearDeviceList()

      uni.showToast({
        title: '排查完成',
        icon: 'success',
      })

      // 1.5秒后返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: response?.msg || '操作失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('完成排查失败：', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  } finally {
    submitLoading.value = false
  }
}
// 初始化数据
onLoad(async (options) => {
  console.log('options', options)

  // 存储页面参数
  if (options?.orderNo) {
    pageOptions.value.orderNo = options.orderNo
  }
  // // 如果有排查单ID，则调用接口获取详情
  // if (options?.orderNo) {
  //   await getOrderDetail(options.orderNo)
  // }
  // // 非完工的情况下，要去从这个接口拉数据
  // if (!['FINISH'].includes(orderDetailInfo.value.status)) {
  //   // 加载排查单设备数据
  //   loadInventoryData()
  // }
})

onShow(async () => {
  // 如果有排查单ID，则调用接口获取详情
  if (pageOptions.value.orderNo) {
    await getOrderDetail(pageOptions.value.orderNo)
  }
  // 非完工的情况下，要去从这个接口拉数据
  if (!['FINISH'].includes(orderDetailInfo.value.status)) {
    // 加载排查单设备数据
    loadInventoryData()
  }
})
</script>

<style lang="scss" scoped>
.check-order-detail-container {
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
  border-bottom: 1px solid #e5e5e5;
}

// 记录卡片样式
.record-item-card {
  transition: all 0.2s ease;

  &:active {
    background-color: #f8fafc;
    transform: scale(0.98);
  }
}

// 自定义滚动视图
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

// 提交按钮悬浮样式
.submit-button-container {
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}

// 多行文本截断样式
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.info-label {
  flex-shrink: 0;
  white-space: nowrap;
  margin-right: 8rpx;
}

.info-value {
  word-break: break-all;
  overflow-wrap: break-word;
}
</style>
