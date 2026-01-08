<route lang="json5">
{
  type: 'home',
  unNeedLogin: true,
  style: {
    navigationBarTitleText: '消息',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="bg-[#f4f7fc] flex flex-col w-full h-full">
    <!-- 固定部分 -->
    <view class="flex-none">
      <!-- 页面标题 -->
      <!-- <view class="page-header">
        <text class="page-title">消息</text>
        <view class="header-icon">
          <view class="i-carbon-view w-48rpx h-48rpx"></view>
        </view>
      </view> -->

      <!-- 筛选标签 -->
      <view class="filter-section">
        <view class="filter-tabs">
          <view
            class="filter-tab"
            :class="{ active: selectedFilter === 'all' }"
            @tap="onFilterChange('all')"
          >
            全部
          </view>
          <view
            class="filter-tab"
            :class="{ active: selectedFilter === 'workorder' }"
            @tap="onFilterChange('workorder')"
          >
            工单提醒
            <!-- <view v-if="getUnreadCount('workorder') > 0" class="badge">
              {{ getUnreadCount('workorder') }}
            </view> -->
          </view>
          <view
            class="filter-tab"
            :class="{ active: selectedFilter === 'system' }"
            @tap="onFilterChange('system')"
          >
            系统消息
            <!-- <view v-if="getUnreadCount('system') > 0" class="badge">
              {{ getUnreadCount('system') }}
            </view> -->
          </view>
        </view>

        <view class="secondary-tabs">
          <view
            class="secondary-tab"
            :class="{ active: selectedSecondaryFilter === 'all' }"
            @tap="onSecondaryFilterChange('all')"
          >
            消息
          </view>
          <view
            class="secondary-tab"
            :class="{ active: selectedSecondaryFilter === 'unread' }"
            @tap="onSecondaryFilterChange('unread')"
          >
            未读
          </view>
        </view>
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc] p-x-0 p-y-0 box-border">
      <ScrollView
        class="w-full h-full"
        :data="filteredMessages"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        :height="'auto'"
        :emptyText="'暂无消息数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in filteredMessages" :key="item.orderNo || item.id || index">
            <MsgItem :list="[item]" @click="viewDetailWithRead" />
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 消息详情页面 -->
    <view v-if="showDetail" class="detail-view">
      <view class="detail-header">
        <view class="back-btn" @click="backToDetailList">
          <view class="i-carbon-chevron-left w-40rpx h-40rpx"></view>
        </view>
        <text class="detail-title">详情</text>
      </view>

      <view class="detail-content">
        <text class="content-title">{{ currentDetail.title }}</text>
        <view class="content-meta">
          <text class="meta-time">{{ formatDate(currentDetail.time, 'yyyy-MM-dd hh:mm') }}</text>
          <text class="meta-status" :class="currentDetail.status">
            {{ getStatusText(currentDetail.status) }}
          </text>
        </view>
        <view class="content-body">
          <text>{{ currentDetail.content }}</text>
          <view v-if="currentDetail.details" class="content-details">
            <text class="details-title">详细信息：</text>
            <text>{{ currentDetail.details }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpPost } from '@/utils/http'
import { formatDate } from '@/utils/index'
import { useUserStore } from '@/store/user'
import MsgItem from './components/msgItem.vue'
import ScrollView from '@/components/scrollView/index.vue'

defineOptions({
  name: 'Message',
})

// 获取用户信息
let userStore: any = null
const storeUserInfo = ref({})

// 响应式数据
const showDetail = ref(false)
const currentDetail = ref<any>(null)
const selectedFilter = ref('all')
const selectedSecondaryFilter = ref('all') // 新增：secondary-tabs 的独立状态

// 加载状态 - 与参考文件保持一致
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const hasMore = ref(true)
const isFirstLoading = ref(true)

// ScrollView 引用
const scrollViewRef = ref<any>(null)

// 分页参数 - 与参考文件保持一致
const params = ref({
  pageNo: 1,
  pageSize: 10,
  total: 0,
})

// 所有消息数据
const allMessages = ref<any[]>([])

// 计算属性 - 现在筛选通过接口实现，直接返回所有消息
const filteredMessages = computed(() => {
  return allMessages.value
})

// 方法
const onFilterChange = async (filterType: string) => {
  selectedFilter.value = filterType
  // 筛选条件改变时重新加载数据
  await onRefresh()
}

const onSecondaryFilterChange = async (filterType: string) => {
  selectedSecondaryFilter.value = filterType
  // 筛选条件改变时重新加载数据
  await onRefresh()
}

// 未读数量统计 - 基于当前已加载的消息数据
const getUnreadCount = (filterType: string) => {
  if (filterType === 'all') {
    return allMessages.value.filter((msg) => !msg.isRead).length
  }
  if (filterType === 'unread') {
    return allMessages.value.filter((msg) => !msg.isRead).length
  }
  return allMessages.value.filter((msg) => msg.type === filterType && !msg.isRead).length
}

const viewDetail = (item: any) => {
  currentDetail.value = item
  showDetail.value = true
}

const backToDetailList = () => {
  showDetail.value = false
  currentDetail.value = null
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    urgent: '紧急',
    normal: '普通',
    processing: '处理中',
    scheduled: '已安排',
    completed: '已完成',
    important: '重要',
    upcoming: '即将开始',
    active: '进行中',
  }
  return statusMap[status] || status
}

// 根据messageGroup和messageType转换为前端类型
const getTypeFromMessageGroup = (messageGroup: string, messageType: string) => {
  // 根据接口文档的messageGroup枚举进行映射
  const groupTypeMap: Record<string, string> = {
    SYSTEM: 'system', // 系统消息
    ORDER: 'workorder', // 工单消息
    PAY: 'system', // 钱包消息归类为系统消息
    PERFORMANCE: 'system', // 绩效消息归类为系统消息
    ABNORMAL: 'system', // 异常消息归类为系统消息
  }

  return groupTypeMap[messageGroup] || 'system'
}

// 获取消息数据的接口调用 - 参考 inStoreList 的逻辑
const fetchMessages = async (reset = true) => {
  try {
    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const requestParams: any = {
      pageNo: reset ? 1 : params.value.pageNo,
      pageSize: params.value.pageSize,
      platformQueryFlag: true, // 根据要求固定传true
    }

    // 根据selectedSecondaryFilter设置isRead参数
    if (selectedSecondaryFilter.value === 'unread') {
      requestParams.isRead = false
    } else if (selectedSecondaryFilter.value === 'read') {
      requestParams.isRead = true
    }
    // selectedSecondaryFilter为'all'时不传isRead参数

    // 根据selectedFilter设置messageType参数
    if (selectedFilter.value !== 'all') {
      // 将前端筛选类型映射到接口的messageGroup枚举
      const messageTypeMap: Record<string, string> = {
        workorder: 'ORDER', // 工单消息
        system: 'SYSTEM', // 系统消息
        announcement: 'SYSTEM', // 企业公告归类为系统消息
        training: 'SYSTEM', // 培训中心归类为系统消息
        activity: 'SYSTEM', // 活动公告归类为系统消息
      }

      if (messageTypeMap[selectedFilter.value]) {
        requestParams.messageGroup = messageTypeMap[selectedFilter.value]
      }
    }

    console.log('接口请求参数:', requestParams)

    const res = await httpPost('/drsp_operation/message/record/page', requestParams)
    console.log('接口返回数据结构:', res)
    if (res?.code === 0) {
      const messageList = res.data?.result || []
      console.log('消息列表数据:', messageList, '数据长度:', messageList.length)

      // 转换数据格式以匹配现有的数据结构
      const resultList = messageList.map((item: any) => ({
        id: item.id,
        title: item.title,
        content: item.content,
        time: item.createTime,
        status: 'normal', // 接口没有status字段，使用默认值
        type: getTypeFromMessageGroup(item.messageGroup, item.messageType), // 根据messageGroup转换为前端类型
        isRead: item.isRead,
        details: item.content,
        messageGroup: item.messageGroup,
        messageType: item.messageType,
        messageGroupDesc: item.messageGroupDesc,
        messageTypeDesc: item.messageTypeDesc,
        h5Url: item.h5Url,
        pcUrl: item.pcUrl,
        moduleIcon: item.moduleIcon,
        moduleName: item.moduleName,
        extras: item.extras,
      }))

      // 更新数据 - 参考 inStoreList 的逻辑
      if (reset) {
        allMessages.value = resultList || []
      } else {
        // 追加数据
        allMessages.value = [...allMessages.value, ...(resultList || [])]
      }

      // 更新总记录数
      params.value.total = res.data?.total || 0

      // 判断是否还有更多数据
      hasMore.value = allMessages.value.length < params.value.total
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'

      console.log('获取消息数据成功，共', resultList.length, '条')
      console.log(
        '当前总数据:',
        allMessages.value.length,
        '总记录数:',
        params.value.total,
        '是否还有更多:',
        hasMore.value,
      )
      // 首次加载完成后，设置 isFirstLoading 为 false
      if (isFirstLoading.value) {
        isFirstLoading.value = false
      }
    } else {
      // 请求失败时的处理
      uni.showToast({
        title: res?.msg || '数据加载失败',
        icon: 'none',
      })
      loadMoreStatus.value = 'loadmore'
      isFirstLoading.value = false
    }
  } catch (error) {
    console.log('加载消息失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}

// 标记消息为已读
// const markAsRead = async (messageId: string) => {
//   try {
//     // 调用标记已读接口 - 根据接口文档可能需要调整接口路径
//     const res = await httpPost('/drsp_operation/message/record/read', {
//       id: messageId,
//     })
//     if (res?.code === 0) {
//       // 接口调用成功，更新本地数据
//       const message = allMessages.value.find((msg) => msg.id === messageId)
//       if (message) {
//         message.isRead = true
//       }
//       console.log('标记已读成功')
//     } else {
//       console.error('标记已读失败:', res?.msg)
//       // 接口返回错误时，仍然本地更新以提升用户体验
//       const message = allMessages.value.find((msg) => msg.id === messageId)
//       if (message) {
//         message.isRead = true
//       }
//     }
//   } catch (error) {
//     console.error('标记已读接口调用失败:', error)
//     // 接口调用失败时，本地更新以提升用户体验
//     const message = allMessages.value.find((msg) => msg.id === messageId)
//     if (message) {
//       message.isRead = true
//     }
//   }
// }

// 标记消息为已读
const markAsRead = async (messageId) => {
  try {
    console.log('markAsRead', messageId)
    if (messageId) {
      await httpPost('/drsp_operation/message/record/modify/read_status', {
        recordIds: [messageId],
      })
    }
  } catch (error) {
    console.error('标记已读失败:', error)
  }
}

// 下拉刷新 - 参考 inStoreList 的逻辑
const onRefresh = async () => {
  // 重置页码和加载状态
  params.value.pageNo = 1
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 调用接口加载数据
  await fetchMessages(true)

  // 结束刷新状态
  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 加载更多数据 - 参考 inStoreList 的逻辑
const onLoadMore = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  params.value.pageNo += 1

  // 调用API获取更多数据
  fetchMessages(false)
}

// 重写viewDetail方法，添加已读标记并跳转到详情页面
const viewDetailWithRead = (item: any) => {
  console.log('查看详情:', item, !item.isRead)
  // 标记为已读
  if (!item.isRead) {
    markAsRead(item.id)
  }

  // 判断是否存在h5Url字段
  if (item.h5Url) {
    // 从h5Url中提取orderNo
    const match = item.h5Url.match(/[?&]orderNo=([^&]+)/)
    const orderNo = match ? match[1] : ''

    if (orderNo) {
      let targetUrl = ''

      // 根据orderNo前缀判断跳转的页面
      if (orderNo.startsWith('WX')) {
        // 维修工单
        targetUrl = `/pages-order/repairOrder/orderDetail?orderNo=${orderNo}&from=helper-allOrder`
      } else if (orderNo.startsWith('SX')) {
        // 事项工单
        targetUrl = `/pages-order/eventOrder/orderDetail?orderNo=${orderNo}&from=helper-allOrder`
      } else if (orderNo.startsWith('GC')) {
        // 工程交付工单
        targetUrl = `/pages-order/engineeringDelivery/orderDetail?orderNo=${orderNo}&from=helper-allOrder`
      } else if (orderNo.startsWith('GCX')) {
        // 工程项目工单
        targetUrl = `/pages-order/engineeringDelivery/engineerDetail?orderNo=${orderNo}`
      } else if (orderNo.startsWith('XJ')) {
        // 巡检工单
        targetUrl = `/pages-order/inspectionOrder/orderDetail?orderNo=${orderNo}&from=helper-allOrder`
      } else if (orderNo.startsWith('ZS')) {
        // 值守工单
        targetUrl = `/pages-order/dutyService/detail?orderNo=${orderNo}&groupCodeParam=myOrderTasks`
      }

      if (targetUrl) {
        uni.navigateTo({
          url: targetUrl,
          fail: (err) => {
            console.error('跳转工单详情失败:', err)
            uni.showToast({
              title: '页面跳转失败',
              icon: 'none',
            })
          },
        })
        return
      } else {
        console.warn('未识别的工单类型:', orderNo)
        uni.showToast({
          title: '暂不支持此工单类型',
          icon: 'none',
        })
        return
      }
    } else {
      console.warn('无法从h5Url中提取orderNo:', item.h5Url)
    }
  }

  // 没有h5Url字段或无法提取orderNo时，跳转到消息详情页面
  // 将消息详情存储到本地存储
  uni.setStorageSync('msgDetail', JSON.stringify(item))
  console.log('消息详情:', item)
  // 跳转到详情页面
  uni.navigateTo({
    url: `/pages/message/detail?id=${item.id}`,
    fail: (err) => {
      console.error('跳转消息详情失败:', err)
      uni.showToast({
        title: '页面跳转失败',
        icon: 'none',
      })
    },
  })
}

// 获取用户信息
const getUserInfo = () => {
  try {
    // 在函数内部执行 useUserStore()，避免在顶层执行导致白屏
    userStore = useUserStore()
    storeUserInfo.value = userStore.userInfo
    return storeUserInfo.value
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return {}
  }
}

// 获取路由参数
const getRouteParams = () => {
  try {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = (currentPage as any)?.options || {}
    console.log('路由参数:', options)
    return options
  } catch (error) {
    console.error('获取路由参数失败:', error)
    return {}
  }
}

// 初始化页面数据
const initializePageData = async () => {
  try {
    console.log('开始初始化页面数据...')

    // 重置状态
    allMessages.value = []
    loadMoreStatus.value = 'loadmore'
    hasMore.value = true
    params.value.pageNo = 1

    // 获取用户信息
    getUserInfo()

    // 加载消息数据
    await fetchMessages(true)

    console.log('页面数据初始化完成')
  } catch (error) {
    console.error('初始化页面数据失败:', error)
    uni.showToast({
      title: '初始化失败',
      icon: 'none',
    })
  }
}

// 生命周期钩子
onLoad(async (options) => {
  try {
    console.log('页面加载参数:', options)

    // 可以根据参数设置默认筛选条件
    if (options?.filter) {
      selectedFilter.value = options.filter
    }

    // 显示加载提示
    uni.showToast({
      title: '正在加载消息数据...',
      icon: 'loading',
      duration: 1000,
    })

    // 初始化页面数据
    await initializePageData()

    // 显示加载结果
    if (allMessages.value.length === 0) {
      // uni.showToast({
      //   title: '暂无消息',
      //   icon: 'none',
      //   duration: 2000,
      // })
    } else {
      // uni.showToast({
      //   title: `加载成功`,
      //   icon: 'success',
      //   duration: 1500,
      // })
    }
  } catch (error) {
    uni.showToast({
      title: '页面初始化失败',
      icon: 'none',
      duration: 2000,
    })
  }
})

onShow(async () => {
  try {
    console.log('页面显示，开始刷新数据')
    // 显示加载提示
    // uni.showToast({
    //   title: '正在加载数据...',
    //   icon: 'loading',
    //   duration: 1000,
    // })
    // 每次页面显示时都刷新数据，确保消息状态（已读、未读等）是最新的
    // 重置首次加载状态，确保显示加载状态而不是空状态
    isFirstLoading.value = true

    // 这样从消息详情页返回时，数据状态会自动更新
    await fetchMessages(true) // 使用 fetchMessages 而不是 onRefresh，确保完整的数据重新加载
  } catch (error) {
    console.error('页面显示时出错:', error)
    uni.showToast({
      title: '数据刷新失败',
      icon: 'none',
      duration: 2000,
    })
  }
})

onMounted(async () => {
  try {
    console.log('组件挂载完成')

    // 确保数据已初始化，如果没有则进行初始化
    if (allMessages.value.length === 0) {
      console.log('组件挂载时发现无数据，重新加载...')
      await fetchMessages(true)
    }
  } catch (error) {
    console.error('组件挂载时出错:', error)
  }
})
</script>

<style lang="scss" scoped>
@import '@/uni.scss';
/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-lg;
  background: $color-bg-primary;
  border-bottom: 2rpx solid $color-border-light;
}

.page-title {
  margin: 0;
  font-size: $font-lg;
  font-weight: 600;
  color: $color-text-primary;
}

.header-icon {
  color: $color-text-secondary;
}
/* 筛选区域样式 */
.filter-section {
  padding: 0;
  background: $color-bg-primary;
  border-bottom: 2rpx solid $color-border-light;
}

.filter-tabs {
  display: flex;
  gap: 0;
  padding: 0 $spacing-lg;
}

.filter-tab {
  position: relative;
  display: flex;
  gap: $spacing-sm;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  font-size: $font-md;
  font-weight: 500;
  color: $color-text-secondary;
  cursor: pointer;
  background: transparent;
  border: none;
  border-bottom: 4rpx solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-tab:hover {
  color: $color-primary;
}

.filter-tab.active {
  color: $color-primary;
  border-bottom-color: $color-primary;
}

.filter-tab .badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: $spacing-lg;
  height: $spacing-lg;
  padding: 4rpx $spacing-sm;
  margin-left: 6rpx;
  font-size: $font-xs;
  font-weight: 600;
  line-height: 1;
  color: $uni-text-color-inverse;
  background: #ff3b30;
  border-radius: $spacing-sm;
}

.secondary-tabs {
  display: flex;
  gap: $spacing-lg;
  padding: $spacing-sm $spacing-lg;
  background: #f4f7fc;
}

.secondary-tab {
  padding: $spacing-sm $spacing-md;
  font-size: $font-sm;
  color: $color-text-secondary;
  cursor: pointer;
  background: $color-border;
  border-radius: $spacing-lg;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.secondary-tab.active {
  color: $uni-text-color-inverse;
  background: $color-primary;
}

.secondary-tab:hover {
  color: $uni-text-color-inverse;
  background: $color-primary;
}
/* 详情页面头部 */
.detail-header {
  display: flex;
  gap: $spacing-md;
  align-items: center;
  padding: $spacing-lg;
  margin-bottom: $spacing-lg;
  background: $color-bg-primary;
  border: 2rpx solid $color-border;
  border-radius: $radius-lg;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-sm;
  color: $color-text-secondary;
  cursor: pointer;
  background: $color-bg-secondary;
  border: 2rpx solid $color-border;
  border-radius: $radius-sm;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.back-btn:hover {
  color: $uni-text-color-inverse;
  background: #3498db;
  border-color: #3498db;
}

.detail-title {
  margin: 0;
  font-size: $font-md;
  font-weight: 600;
  color: $color-text-primary;
}
/* 详情内容页面 */
.detail-view {
  display: flex;
  flex-direction: column;
  gap: $spacing-lg;
}

.detail-content {
  padding: $spacing-2xl;
  background: $color-bg-primary;
  border: 2rpx solid $color-border;
  border-radius: $radius-lg;
}

.content-title {
  margin: 0 0 $spacing-md 0;
  font-size: $font-lg;
  font-weight: 600;
  line-height: 1.4;
  color: $color-text-primary;
}

.content-meta {
  display: flex;
  gap: $spacing-md;
  align-items: center;
  padding-bottom: $spacing-lg;
  margin-bottom: $spacing-lg;
  border-bottom: 2rpx solid $color-border;
}

.meta-time {
  font-size: $font-sm;
  color: $color-text-secondary;
}

.meta-status {
  padding: 6rpx $spacing-sm;
  font-size: $font-xs;
  font-weight: 500;
  border-radius: $radius-lg;
}

.content-body {
  line-height: 1.6;
}

.content-body text {
  margin: 0 0 $spacing-lg 0;
  font-size: $font-md;
  color: $color-text-primary;
}

.content-details {
  padding: $spacing-lg;
  margin-top: $spacing-lg;
  background: $color-bg-secondary;
  border-radius: $radius-sm;
}

.details-title {
  margin: 0 0 $spacing-sm 0;
  font-size: $font-sm;
  font-weight: 600;
  color: $color-text-primary;
}

.content-details text {
  margin: 0;
  font-size: $font-sm;
  line-height: 1.5;
  color: $color-text-primary;
}
/* 工具类样式 */
.w-48rpx {
  width: 48rpx;
}

.h-48rpx {
  height: 48rpx;
}
/* Flex 工具类 */
.flex {
  display: flex;
}

.flex-col {
  flex-direction: column;
}

.flex-1 {
  flex: 1;
}

.flex-none {
  flex: none;
}

.w-full {
  width: 100%;
}

.h-full {
  height: 100%;
}

.overflow-hidden {
  overflow: hidden;
}
</style>
