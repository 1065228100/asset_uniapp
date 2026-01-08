<route lang="json5">
{
  style: {
    navigationBarTitleText: '查看历史',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="page-container">
    <!-- 筛选标签区域 -->
    <view class="filter-section">
      <view class="status-tabs">
        <view
          class="status-tab"
          :class="{ active: selectedTimeFilter === 'year' }"
          @tap="onTimeFilterChange('year')"
        >
          本年
        </view>
        <view
          class="status-tab"
          :class="{ active: selectedTimeFilter === 'quarter' }"
          @tap="onTimeFilterChange('quarter')"
        >
          本季度
        </view>
        <view
          class="status-tab"
          :class="{ active: selectedTimeFilter === 'month' }"
          @tap="onTimeFilterChange('month')"
        >
          本月
        </view>
        <view
          class="status-tab"
          :class="{ active: selectedTimeFilter === 'custom' }"
          @tap="onTimeFilterChange('custom')"
        >
          自定义
        </view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="content-area">
      <scroll-view
        scroll-y
        class="scroll-container"
        @scrolltolower="onLoadMore"
        refresher-enabled
        :refresher-triggered="isRefreshing"
        @refresherrefresh="onRefresh"
      >
        <!-- 首次加载状态 -->
        <view v-if="isFirstLoading" class="loading-container">
          <view class="loading-text">努力加载中...</view>
        </view>

        <!-- 历史记录列表 -->
        <view v-else-if="historyList.length > 0" class="history-list">
          <view
            class="history-item"
            v-for="(item, index) in historyList"
            :key="index"
          >
            <!-- 记录类型标签 -->
            <view class="record-type-tag" :class="item.type">
              {{ item.typeDesc }}
            </view>

            <!-- 记录内容 -->
            <view class="record-content">
              <!-- 基本信息部分 -->
              <view class="basic-info">
                <ItemLine
                  labelWidth="200rpx"
                  :label="item.type === 'INVITE' ? '邀请租户：' : '入驻租户：'"
                  :content="item.tenantName"
                />
                <ItemLine
                  labelWidth="200rpx"
                  label="信用代码："
                  :content="item.creditCode"
                />
                <LocationItemLine
                  labelWidth="200rpx"
                  label="地址："
                  :content="item.address"
                  :locationTitle="item.tenantName"
                />
                <!-- 租户邀请显示邀请人，入驻申请不显示处理人 -->
                <PhoneItemLine
                  labelWidth="200rpx"
                  v-if="item.type === 'INVITE'"
                  label="邀请人："
                  :content="item.creatorName"
                  :phone="item.creatorContactTel"
                  :isShowPhone="true"
                />
                <ItemLine
                  labelWidth="200rpx"
                  :label="item.type === 'INVITE' ? '邀请时间：' : '入驻申请时间：'"
                  :content="formatDate(item.createTime, 'yyyy-MM-dd hh:mm')"
                />
              </view>

              <!-- 分隔线 -->
              <view class="divider-line"></view>

              <!-- 处理信息部分 -->
              <view class="process-info">
                <!-- 处理记录 -->
                <template v-if="item.type === 'INVITE'">
                  <ItemLine
                    labelWidth="200rpx"
                    label="处理记录："
                    :content="item.statusDesc"
                    :isSlot="true"
                  >
                    <template v-slot:isSlot>
                      <view :class="getProcessRecordClass(item.statusDesc)">
                        {{ item.statusDesc }}
                      </view>
                    </template>
                  </ItemLine>
                  <ItemLine
                    labelWidth="200rpx"
                    label="处理时间："
                    :content="formatDate(item.modifyTime, 'yyyy-MM-dd hh:mm')"
                  />
                </template>

                <!-- 申请人记录 -->
                <template v-if="item.type === 'APPLY'">
                  <ItemLine
                    labelWidth="200rpx"
                    label="申请入驻记录："
                    :content="item.statusDesc"
                    :isSlot="true"
                  >
                    <template v-slot:isSlot>
                      <view :class="getApplicationRecordClass(item.statusDesc)">
                        {{ item.statusDesc }}
                      </view>
                    </template>
                  </ItemLine>
                  <PhoneItemLine
                    labelWidth="200rpx"
                    label="处理人："
                    :content="item.modifierName"
                    :phone="item.contactTel"
                    :isShowPhone="true"
                  />
                  <ItemLine
                    labelWidth="200rpx"
                    label="处理时间："
                    :content="formatDate(item.modifyTime, 'yyyy-MM-dd hh:mm')"
                  />
                </template>
              </view>
            </view>
          </view>

          <!-- 加载状态 -->
          <view class="load-more-container">
            <view v-if="loadMoreStatus === 'loading'" class="loading-text">
              加载中...
            </view>
            <view v-else-if="loadMoreStatus === 'loadmore'" class="loadmore-text">
              上拉加载更多
            </view>
            <view v-else class="nomore-text">
              没有更多数据了
            </view>
          </view>
        </view>

        <!-- 空状态 -->
        <view v-else class="empty-state">
          <uv-empty text="暂无历史记录" mode="data"></uv-empty>
        </view>
      </scroll-view>
    </view>

    <!-- 自定义时间选择弹窗 -->
    <uv-popup
      ref="timePopup"
      mode="bottom"
      round="16rpx"
      :overlay="true"
      :close-on-click-overlay="true"
      @close="closeTimePopup"
      @maskClick="closeTimePopup"
    >
      <div class="w-auto p-40rpx p-x-30rpx min-h-300rpx">
        <DateRange
          label=""
          labelWidth="0rpx"
          @change="changeTime"
          :modelValue="internalTime"
          @update:modelValue="updateInternalTime"
        />
        <button
          class="confirm-btn mt-30rpx mx-auto w-full rounded-full text-white h-80rpx"
          @click="onConfirm"
        >
          确认
        </button>
      </div>
    </uv-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { formatDate } from '@/utils/index'
import dayjs from 'dayjs'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import ItemLine from '@/components/itemLine/index.vue'
import DateRange from '@/components/form/dateRange.vue'
import { httpPost } from '@/utils/http'
// import ScrollView from '@/components/scrollView/index.vue'

// 筛选状态
const selectedTimeFilter = ref('year') // 默认选择本年

// 时间选择弹窗相关
const timePopup = ref(null)
const internalTime = ref([dayjs().subtract(1, 'year').format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')]) // 用于DateRange组件的时间值
const selectTime = ref([]) // 自定义选择的时间

// ScrollView相关状态
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true)
const isRefreshing = ref(false)

// 分页参数
const params = reactive({
  pageNo: 1,
  pageSize: 10,
  timeFilter: 'year'
})

// 历史记录数据
const historyList = ref([])

// 用户信息
let userStore: any = null
const storeUserInfo = ref({})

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

// 获取用户信息
const getUserInfo = () => {
  userStore = useUserStore()
  storeUserInfo.value = userStore.userInfo
  return storeUserInfo.value
}

// 时间筛选切换
const onTimeFilterChange = (filter: string) => {
  selectedTimeFilter.value = filter
  params.timeFilter = filter
  params.pageNo = 1
  console.log('切换时间筛选:', filter)

  // 如果选择自定义，打开时间选择弹窗
  if (filter === 'custom') {
    openTimePopup()
    return
  }

  // 重新加载数据
  loadHistoryData()
}

// 下拉刷新
const onRefresh = async () => {
  isRefreshing.value = true
  params.pageNo = 1
  loadMoreStatus.value = 'loading'
  await loadHistoryData()
  loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
  isRefreshing.value = false
}

// 上拉加载更多
const onLoadMore = async () => {
  if (loadFinished.value || loadMoreStatus.value === 'loading') {
    return
  }

  loadMoreStatus.value = 'loading'
  params.pageNo += 1

  try {
    await loadHistoryData(true) // true表示追加数据
    loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
  } catch (error) {
    console.error('加载更多失败:', error)
    params.pageNo -= 1 // 回退页码
    loadMoreStatus.value = 'loadmore'
  }
}

// 加载历史数据
const loadHistoryData = async (isLoadMore = false) => {
  console.log('加载历史数据，筛选条件:', selectedTimeFilter.value, '页码:', params.pageNo)

  // 获取用户信息
  const userStore = useUserStore()
  const userInfo = userStore.userInfo

  // 构建请求参数
  const requestParams: any = {
    userId: userInfo.userId,
    pageNo: params.pageNo,
    pageSize: params.pageSize
  }

  // 根据筛选条件添加时间参数
  if (selectedTimeFilter.value === 'year') {
    // 本年：从今年1月1日到今年12月31日
    requestParams.startTime = dayjs().startOf('year').format('YYYY-MM-DD') + ' 00:00:00'
    requestParams.endTime = dayjs().endOf('year').format('YYYY-MM-DD') + ' 23:59:59'
  } else if (selectedTimeFilter.value === 'quarter') {
    // 本季度：从本季度第一天到本季度最后一天
    const currentMonth = dayjs().month() // 0-11
    const quarterStartMonth = Math.floor(currentMonth / 3) * 3 // 0, 3, 6, 9
    const quarterStart = dayjs().month(quarterStartMonth).startOf('month')
    const quarterEnd = quarterStart.add(2, 'month').endOf('month')
    requestParams.startTime = quarterStart.format('YYYY-MM-DD') + ' 00:00:00'
    requestParams.endTime = quarterEnd.format('YYYY-MM-DD') + ' 23:59:59'
  } else if (selectedTimeFilter.value === 'month') {
    // 本月：从本月1日到本月最后一天
    requestParams.startTime = dayjs().startOf('month').format('YYYY-MM-DD') + ' 00:00:00'
    requestParams.endTime = dayjs().endOf('month').format('YYYY-MM-DD') + ' 23:59:59'
  } else if (selectedTimeFilter.value === 'custom' && selectTime.value && selectTime.value.length === 2) {
    // 自定义时间筛选
    requestParams.startTime = selectTime.value[0] + ' 00:00:00'
    requestParams.endTime = selectTime.value[1] + ' 23:59:59'
  }

  const res = await httpPost('/drsp_operation/user/tenant/record/page', requestParams)

  if (res.code === 0 && res.data) {
    const apiData = res.data.result || []

    if (isLoadMore) {
      // 追加数据
      historyList.value.push(...apiData)
    } else {
      // 重新加载数据
      historyList.value = apiData
    }

    // 判断是否还有更多数据
    loadFinished.value = apiData.length < params.pageSize
    isFirstLoading.value = false
  } else {
    console.error('加载历史数据失败:', res.msg)
    loadFinished.value = true
    isFirstLoading.value = false
  }

  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 获取处理记录样式类名
const getProcessRecordClass = (record: string) => {
  if (record?.includes('忽略') || record?.includes('IGNORED')) {
    return 'process-record-ignore'
  } else if (record?.includes('接受') || record?.includes('通过') || record?.includes('PASS')) {
    return 'process-record-accept'
  }
  return ''
}

// 获取申请记录样式类名
const getApplicationRecordClass = (record: string) => {
  if (record?.includes('通过') || record?.includes('PASS')) {
    return 'application-record-pass'
  } else if (record?.includes('驳回') || record?.includes('REJECTED')) {
    return 'application-record-reject'
  }
  return ''
}

// 时间选择弹窗相关方法
const openTimePopup = () => {
  timePopup.value?.open()
}

const closeTimePopup = () => {
  timePopup.value?.close()
  // 如果没有选择时间范围，恢复到之前的筛选状态
  if (!selectTime.value || selectTime.value.length !== 2 || !selectTime.value[0] || !selectTime.value[1]) {
    selectedTimeFilter.value = 'year' // 恢复到默认状态
  }
}

// 更新内部时间并发出事件
const updateInternalTime = (value: any) => {
  internalTime.value = value
  selectTime.value = value
}

// 自定义时间变更
const changeTime = (time: any) => {
  selectTime.value = time
}

// 确认自定义时间
const onConfirm = () => {
  if (!selectTime.value || selectTime.value.length !== 2 || !selectTime.value[0] || !selectTime.value[1]) {
    uni.showToast({
      title: '请选择完整的时间范围',
      icon: 'none'
    })
    return
  }

  console.log('自定义时间范围:', selectTime.value)
  closeTimePopup()
  // 重新加载数据
  loadHistoryData()
}

// 页面加载
onLoad((options) => {
  console.log('页面参数:', options)
  // 根据参数设置筛选条件
  if (options.timeFilter) {
    selectedTimeFilter.value = options.timeFilter
    params.timeFilter = options.timeFilter
  }
})

// 页面挂载
onMounted(async () => {
  getRouteParams()
  // 初始化加载数据
  await loadHistoryData()
})
</script>

<style lang="scss" scoped>
.page-container {
  width: 100%;
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

// 筛选区域样式
.filter-section {
  background-color: #ffffff;
  border-bottom: 2rpx solid #f0f0f0;
}

.status-tabs {
  background: white;
  padding: 0 26rpx;
  display: flex;
  align-items: center;
  border-bottom: 2rpx solid #f0f0f0;
  overflow-x: auto;
}

.status-tab {
  flex-shrink: 0;
  padding: 26rpx 33rpx;
  font-size: 26rpx;
  font-weight: 500;
  color: #666;
  border-bottom: 5rpx solid transparent;
  transition: all 0.2s;
  white-space: nowrap;
}

.status-tab:active {
  color: #3c9cff;
}

.status-tab.active {
  color: #3c9cff;
  border-bottom-color: #3c9cff;
}

// 内容区域
.content-area {
  flex: 1;
  background-color: #f5f5f5;
  overflow: hidden;
}

.scroll-container {
  height: 100%;
  background-color: #f5f5f5;
}

.history-list {
  padding: 32rpx;
}

.history-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  position: relative;
  overflow: hidden;
}

// 加载状态样式
.loading-container,
.load-more-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx 0;
}

.loading-text,
.loadmore-text,
.nomore-text {
  font-size: 28rpx;
  color: #94a3b8;
}

// 记录类型标签
.record-type-tag {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0 20rpx;
  height: 36rpx;
  line-height: 36rpx;
  font-size: 24rpx;
  color: #ffffff;
  border-radius: 16rpx 0 16rpx 0;

  &.INVITE {
    background: linear-gradient(90deg, #3c9cff 0%, #1976d2 100%);
  }

  &.APPLY {
    background: linear-gradient(90deg, #ff9800 0%, #f57c00 100%);
  }
}

// 记录内容
.record-content {
  margin-top: 20rpx;
}

// 分隔线
.divider-line {
  height: 2rpx;
  background-color: #f0f0f0;
  margin: 12rpx 0;
}

// 处理记录样式
.process-record-ignore {
  color: #ff6b6b;
  font-weight: 500;
}

.process-record-accept {
  color: #51cf66;
  font-weight: 500;
}

// 申请记录样式
.application-record-pass {
  color: #51cf66;
  font-weight: 500;
}

.application-record-reject {
  color: #ff6b6b;
  font-weight: 500;
}

// 空状态
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60vh;
}

// 时间选择弹窗样式 - 参考TimeSelect.vue
.confirm-btn {
  display: block;
  font-size: 28rpx;
  line-height: 80rpx;
  text-align: center;
  background-color: #0366ff;
}
</style>