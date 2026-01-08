<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="container">
    <!-- 搜索框 -->
    <view class="bg-[#fff] border-1 border-solid border-[#fff] flex flex-col pb-[20rpx]">
      <uv-search
        v-model="searchKeyword"
        shape="round"
        :showAction="true"
        placeholder="名称、型号、品牌关键字查询"
        @search="onSearch"
        @clear="onClear"
        @custom="onSearch"
        :customStyle="{
          padding: '0 24rpx',
          fontSize: '26rpx',
        }"
      />
    </view>

    <!-- Tab切换区域 -->
    <view class="page-header">
      <view class="tab-switcher">
        <view class="tab-item" :class="{ active: activeTab === 0 }" @click="switchTab(0)">
          列表视图
        </view>
        <view class="tab-item" :class="{ active: activeTab === 1 }" @click="switchTab(1)">
          分类视图
        </view>
      </view>
    </view>

    <!-- 我的个人库存标题 -->
    <view class="order-title flex justify-between items-center">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">我的个人库存</view>
      </view>
      <view class="line"></view>
    </view>

    <!-- 个人库存统计卡片 -->
    <view class="stats-container" v-if="pageType == 'canUsed'">
      <view class="stats-card">
        <view class="stats-label">货品种类</view>
        <view class="stats-number">{{ stockStatData.groupCount }}</view>
      </view>
      <view class="stats-card">
        <view class="stats-label">货品库存</view>
        <view class="stats-number">{{ stockStatData.canUsedQuantity }}</view>
      </view>
    </view>

    <view class="stats-container" v-else>
      <view class="stats-card">
        <view class="stats-label">货品种类</view>
        <view class="stats-number">{{ stockStatData.groupCount }}</view>
      </view>
      <view class="stats-card">
        <view class="stats-label">使用数</view>
        <view class="stats-number">{{ stockStatData.useQuantity }}</view>
      </view>
    </view>

    <!-- 列表视图 -->
    <view v-if="activeTab === 0" class="list-view">
      <view class="list-header">
        <text class="list-title">货品列表({{ equipmentList.length }})</text>
      </view>

      <!-- 表格 -->
      <view class="apply-list-table">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="table-cell header-cell" style="width: 200rpx">名称</view>
          <view class="table-cell header-cell" style="width: 150rpx">型号</view>
          <view class="table-cell header-cell" style="width: 120rpx">品牌</view>
          <view class="table-cell header-cell" style="width: 80rpx">单位</view>
          <view v-if="pageType == 'canUsed'" class="table-cell header-cell" style="width: 100rpx">持有数</view>
          <view v-if="pageType == 'used'" class="table-cell header-cell" style="width: 100rpx">使用数</view>
          <view v-if="pageType == 'canUsed'" class="table-cell header-cell" style="width: 120rpx">持有工程师</view>
          <view v-if="pageType == 'used'" class="table-cell header-cell" style="width: 120rpx">使用工程师</view>
          <view class="table-cell header-cell" style="width: 120rpx">机构</view>
        </view>

        <!-- 表格内容 -->
        <view class="table-content">
          <view class="table-row" v-for="(item, index) in equipmentList" :key="index">
            <view
              class="table-cell"
              :class="{ 'clickable-cell': pageType === 'used' && item.useQuantity > 0 }"
              style="width: 200rpx"
              :title="item.equipmentName"
              @click="handleItemClick(item)"
            >
              {{ item.equipmentName || '--' }}
            </view>
            <view class="table-cell" style="width: 150rpx" :title="item.modelNumber">
              {{ item.modelNumber  || '--' }}
            </view>
            <view class="table-cell" style="width: 120rpx" :title="item.brand">
              {{ item.brand || '--' }}
            </view>
            <view class="table-cell" style="width: 80rpx">
              {{ item.unit || '--' }}
            </view>
            <view v-if="pageType == 'canUsed'" class="table-cell" style="width: 100rpx">
              {{ item.canUsedQuantity }}
            </view>
            <view v-if="pageType == 'used'" class="table-cell" style="width: 100rpx">
              {{ item.useQuantity }}
            </view>
            <view class="table-cell" style="width: 100rpx">
              {{ item.userName }}
            </view>
            <view class="table-cell" style="width: 100rpx">
              {{ item.userProviderName }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 分类视图 -->
    <view v-else class="category-view">
      <view class="content-wrapper">
        <!-- 左侧分类导航 -->
        <view class="custom-sidebar">
          <view
            v-for="(item, index) in categories"
            :key="item.id"
            class="custom-sidebar-item"
            :class="{ 'custom-sidebar-item--active': activeCategory === index }"
            @click="onCategoryChange(index)"
          >
            <text class="custom-sidebar-item__text">{{ item.name }}</text>
          </view>
        </view>

        <!-- 右侧列表 -->
        <view class="list-container">
          <!-- 统计数据 -->
          <!-- <view class="statistics">
            <view class="stat-item">
              <view class="stat-title">货品种类</view>
              <view class="stat-value">{{ stockStatData.groupCount }}</view>
            </view>
            <view class="stat-item">
              <view class="stat-title">使用数</view>
              <view class="stat-value">{{ stockStatData.useQuantity }}</view>
            </view>
          </view> -->
          <view class="stat-desc">货品列表({{ currentCategoryItems.length }})</view>
          <view class="stock-items">
            <view v-if="currentCategoryItems.length === 0" class="empty-state">
              <uv-empty text="暂无货品数据" />
            </view>
            <view
              v-else
              v-for="item in currentCategoryItems"
              :key="item.equipmentName"
              class="stock-item"
              :class="{ 'clickable-item': pageType === 'used' && item.useQuantity > 0 }"
              @click="handleItemClick(item)"
            >
              <text class="name" :class="{ 'clickable-text': pageType === 'used' && item.useQuantity > 0 }">{{ item.equipmentName || '--' }}</text>
              <text class="model">{{ item.modelNumber || 0 }}</text>
              <view class="item-brand">{{ item.brand || '--' }}</view>
              <view class="item-stock">
                <text class="stock-info" v-if="pageType == 'canUsed'">
                  <text class="label">总数：</text>
                  <text class="in-stock">{{ item.canUsedQuantity || 0 }}{{ item.unit }}</text>
                </text>
                <text class="stock-info" v-if="pageType == 'used'">
                  <text class="label">使用：</text>
                  <text class="in-stock">{{ item.useQuantity || 0 }}{{ item.unit }}</text>
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { httpPost, httpGet } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 响应式数据
const searchKeyword = ref('')
const activeTab = ref(0) // 0: 列表视图, 1: 分类视图
const activeCategory = ref(0)

// 库存统计数据
const stockStatData = ref({
  groupCount: 0,        // 货品种类
  storeQuantity: 0,     // 货品库存
  useQuantity: 0,        // 使用数
  canUsedQuantity: 0,
})

// 器材库存列表数据
const equipmentList = ref([])

// 分类数据
const categories = ref([
  { id: '', name: '全部' }
])

// 当前选中的分类ID
const selectedGroupId = ref('')

// 页面参数
const pageType = ref('') // 'canUsed' 或 'used'

// 获取用户信息
const userInfo = computed(() => {
  const userStore = useUserStore()
  return userStore.userInfo
})

// 当前分类的设备列表
const currentCategoryItems = computed(() => {
  return equipmentList.value || []
})

// 获取库存统计信息
const getStockStat = async () => {
  // 在函数内部获取用户信息
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)

  const params = {
    // userId: userInfo.value.userId
    providerId: storeUserInfo.value.orgId
  }

  // 根据页面类型添加对应的查询标志
  if (pageType.value === 'canUsed') {
    params.canUsedQueryFlag = true
  } else if (pageType.value === 'used') {
    params.usedQueryFlag = true
  }

  const res = await httpPost('/drsp_elf/equipment/stock/stat', params)

  if (res.code === 0 && res.data) {
    stockStatData.value = {
      groupCount: res.data.groupCount || 0,
      storeQuantity: res.data.storeQuantity || 0,
      useQuantity: res.data.useQuantity || 0,
      canUsedQuantity: res.data.canUsedQuantity || 0
    }
  }
}

// 获取器材分类列表
const getCategories = async () => {
  const response = await httpGet('/drsp_elf/equipment/group/list', {
    tenantId: userInfo.value.tenantId
  })

  if (response.code === 0 && response.data) {
    // 添加"全部"选项
    categories.value = [
      { id: '', name: '全部' },
      ...response.data.result.map((item) => ({
        id: item.groupId,
        name: item.groupName,
      })),
    ]
  }
}

// 获取器材库存列表
const getEquipmentList = async () => {
  // 在函数内部获取用户信息
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)

  console.log('userInfo', userInfo)
  const params = {
    // userId: userInfo.value.userId
    includeChildAllUser:true,
    providerId: storeUserInfo.value.orgId
  }

  // 根据页面类型添加对应的查询标志
  if (pageType.value === 'canUsed') {
    params.canUsedQueryFlag = true
  } else if (pageType.value === 'used') {
    params.usedQueryFlag = true
  }

  // 如果选中了具体分类，添加groupId参数
  if (selectedGroupId.value) {
    params.groupId = selectedGroupId.value
  }

  // 如果有搜索关键字，添加keyword参数
  if (searchKeyword.value) {
    params.keyword = searchKeyword.value
  }

  const res = await httpPost('/drsp_elf/equipment/stock/detail/list', params)

  if (res.code === 0 && res.data) {
    equipmentList.value = res.data.result || []
  }
}

// 搜索功能
const onSearch = () => {
  console.log('搜索:', searchKeyword.value)
  getEquipmentList()
}

const onClear = () => {
  searchKeyword.value = ''
  getEquipmentList()
}

// Tab切换
const switchTab = (tabIndex) => {
  activeTab.value = tabIndex
  if (tabIndex === 1) {
    // 切换到分类视图时，获取分类列表
    getCategories()
  }
  // 重新获取设备列表
  getEquipmentList()
}

// 分类切换
const onCategoryChange = (index) => {
  activeCategory.value = index
  selectedGroupId.value = categories.value[index].id
  getEquipmentList()
}

// 处理项目点击
const handleItemClick = (item) => {
  // 只有在使用数页面且有使用数量时才可点击
  if (pageType.value === 'used' && item.useQuantity > 0) {
    uni.navigateTo({
      url: `/pages-server/sparePartsManager/useGoodsDetail?equipmentId=${item.equipmentId}&equipmentName=${encodeURIComponent(item.equipmentName)}&modelNumber=${encodeURIComponent(item.modelNumber)}&useQuantity=${item.useQuantity}`
    })
  }
}

// 页面加载时处理参数
onLoad((options) => {
  if (options.type) {
    pageType.value = options.type

    // 根据类型设置页面标题
    let title = '机构持有库存'
    if (options.type === 'canUsed') {
      title = '机构持有库存'
    } else if (options.type === 'used') {
      title = '机构使用库存'
    }

    uni.setNavigationBarTitle({
      title: title
    })
  }
})

// 页面显示时获取数据
onShow(() => {
  getStockStat()
  getEquipmentList()
})
</script>

<style lang="scss" scoped>
.container {
  background-color: #f5f5f5;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Tab切换器样式 */
.page-header {
  background: white;
  padding: 0;
  border-bottom: 2rpx solid #e9ecef;
  position: sticky;
  top: 0;
  z-index: 100;
}

.tab-switcher {
  display: flex;
  background: white;
}

.tab-item {
  flex: 1;
  padding: 27rpx;
  text-align: center;
  font-size: 27rpx;
  font-weight: 500;
  color: #666;
  border-bottom: 3rpx solid transparent;
  transition: all 0.3s ease;
}

.tab-item.active {
  color: #007aff;
  border-bottom-color: #007aff;
  background: rgba(0, 122, 255, 0.05);
}

.tab-item:hover {
  background: rgba(0, 122, 255, 0.05);
}

// 复用订单标题样式
.order-title {
  height: 100rpx;
  width: 100%;
  background: linear-gradient(180deg, #e6f1ff 0%, #f6faff 50%, rgba(249, 250, 251, 0) 100%);
  border-radius: 10rpx 10rpx 0rpx 0rpx;
  padding: 0 30rpx;
  box-sizing: border-box;
  position: relative;

  .line {
    position: absolute;
    width: 100%;
    height: 2rpx;
    bottom: 2rpx;
    left: 0;
    background: #ededed;
  }

  .order-title-text {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 32rpx;
    color: #000000;
    line-height: 44rpx;
    text-align: left;
  }

  .order-title-text-line {
    width: 8rpx;
    height: 40rpx;
    background: #1d7bf8;
    border-radius: 4rpx;
    margin-right: 12rpx;
  }
}

// 统计卡片容器
.stats-container {
  display: flex;
  justify-content: space-between;
  padding: 20rpx;
  gap: 15rpx;
}

// 统计卡片样式
.stats-card {
  flex: 1;
  background: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

  .stats-label {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 28rpx;
    color: #666666;
    line-height: 40rpx;
  }

  .stats-number {
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 36rpx;
    color: #1d7bf8;
    line-height: 50rpx;
  }
}

// 列表视图样式
.list-view {
  padding: 0 20rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-header {
  padding: 20rpx 0;

  .list-title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 32rpx;
    color: #333333;
    line-height: 44rpx;
  }
}

// 表格样式
.apply-list-table {
  background: #ffffff;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-header {
  display: flex;
  background: #f8f9fa;
  border-bottom: 2rpx solid #e9ecef;
}

.table-content {
  flex: 1;
  overflow-y: auto;
}

.table-row {
  display: flex;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: #f8f9fa;
  }
}

.table-cell {
  padding: 20rpx 16rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  word-break: break-all;
  display: flex;
  align-items: center;
  border-right: 1rpx solid #f0f0f0;

  &:last-child {
    border-right: none;
  }
}

.clickable-cell {
  color: #007aff;
  cursor: pointer;

  &:hover {
    background-color: #f0f8ff;
  }
}

.header-cell {
  font-weight: 600;
  color: #333333;
  background: #f8f9fa;
}

// 通用flex样式
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

// 分类视图样式
.category-view {
  padding: 0 20rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content-wrapper {
  display: flex;
  background: #ffffff;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  flex: 1;
  height: 0; // 强制flex子元素计算高度
}

// 左侧分类导航样式
.custom-sidebar {
  width: 200rpx;
  background: #f8f9fa;
  border-right: 2rpx solid #e9ecef;
  overflow-y: auto;
  flex-shrink: 0; // 防止被压缩
}

.custom-sidebar-item {
  padding: 24rpx 20rpx;
  border-bottom: 1rpx solid #e9ecef;
  cursor: pointer;
  transition: all 0.3s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #e9ecef;
  }

  &--active {
    background: #007aff;
    color: #ffffff;

    .custom-sidebar-item__text {
      color: #ffffff;
      font-weight: 600;
    }
  }
}

.custom-sidebar-item__text {
  font-size: 26rpx;
  color: #333333;
  line-height: 36rpx;
  transition: all 0.3s ease;
}

// 右侧列表容器样式
.list-container {
  flex: 1;
  padding: 30rpx;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.statistics {
  display: flex;
  gap: 40rpx;
  margin-bottom: 30rpx;
}

.stat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8f9fa;
  border-radius: 8rpx;
  padding: 16rpx 20rpx;
  min-width: 160rpx;
}

.stat-title {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #1d7bf8;
  line-height: 44rpx;
}

.stat-desc {
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
  margin-bottom: 20rpx;
  font-weight: 500;
}

.stock-items {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  padding: 60rpx 0;
  text-align: center;
}

.stock-item {
  background: #f0f8ff;
  border-radius: 12rpx;
  padding: 24rpx;
  border: 2rpx solid #e6f1ff;
  transition: all 0.3s ease;

  &:hover {
    border-color: #1d7bf8;
    box-shadow: 0 4rpx 12rpx rgba(29, 123, 248, 0.15);
  }
}

.clickable-item {
  cursor: pointer;

  &:active {
    transform: scale(0.98);
  }
}

.clickable-text {
  color: #007aff;
}

.name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  line-height: 42rpx;
  display: block;
  margin-bottom: 8rpx;
}

.model {
  font-size: 26rpx;
  color: #666666;
  line-height: 36rpx;
  display: block;
  margin-bottom: 12rpx;
}

.item-brand {
  font-size: 24rpx;
  color: #999999;
  line-height: 34rpx;
  margin-bottom: 16rpx;
}

.item-stock {
  display: flex;
  justify-content: flex-end;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.label {
  font-size: 24rpx;
  color: #666666;
  line-height: 34rpx;
}

.in-stock {
  font-size: 28rpx;
  font-weight: 600;
  color: #1d7bf8;
  line-height: 40rpx;
}
</style>