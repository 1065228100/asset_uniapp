<route lang="json5">
{
  style: {
    navigationBarTitleText: '服务',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="service-page">
    <!-- 未登录状态展示 -->
    <view v-if="!isUserLoggedIn" class="login-prompt-container">
      <view class="login-prompt-content">
        <view class="login-icon">
          <text class="iconfont icon-user">👤</text>
        </view>
        <text class="login-title">请先登录</text>
        <text class="login-desc">登录后即可使用服务功能</text>
        <view class="login-btn" @tap="goToLogin">
          <text>立即登录</text>
        </view>
      </view>
    </view>

    <!-- 已登录状态展示 -->
    <template v-else>
      <!-- Tab切换区域 -->
      <view class="page-header">
        <view class="tab-switcher">
          <view
            class="tab-item"
            :class="{ active: activeTab === 'engineer' }"
            @click="switchTab('engineer')"
          >
            工程师服务
          </view>
          <view
            class="tab-item"
            :class="{ active: activeTab === 'enterprise' }"
            @click="switchTab('enterprise')"
          >
            我的企业
          </view>
        </view>
      </view>

      <!-- 工程师服务模块 -->
      <view v-if="activeTab === 'engineer'" class="tab-content">
        <view class="engineer-service-module">
          <!-- Banner轮播 -->
          <view class="banner-carousel">
            <view class="carousel-container">
              <view
                class="carousel-slide"
                v-for="(banner, index) in banners"
                :key="index"
                :class="{ active: currentBannerIndex === index }"
                @click="goToBanner(banner)"
              >
                <view class="banner-content">
                  <view class="banner-text">
                    <text class="banner-title">{{ banner.title }}</text>
                    <text class="banner-subtitle">{{ banner.subtitle }}</text>
                  </view>
                  <view class="banner-illustration">
                    <!-- 轮播图插图占位 -->
                    <view class="illustration-placeholder"></view>
                  </view>
                </view>
              </view>
              <!-- 轮播指示器 -->
              <view class="carousel-indicators">
                <view
                  v-for="(banner, index) in banners"
                  :key="index"
                  class="indicator"
                  :class="{ active: currentBannerIndex === index }"
                  @click="currentBannerIndex = index"
                ></view>
              </view>
            </view>
          </view>

          <!-- 工程师服务应用 -->
          <view class="service-section">
            <view class="section-header">
              <view class="section-title">工程师服务</view>
            </view>
            <view class="service-grid">
              <view
                v-for="service in engineerServices"
                :key="service.id"
                class="service-item"
                @click="openService(service)"
              >
                <view class="service-icon" :style="{ backgroundColor: service.color }">
                  <view :class="service.iconClass" class="icon"></view>
                </view>
                <view class="service-name">{{ service.name }}</view>
              </view>
            </view>
          </view>

          <!-- 更多功能 -->
          <view class="more-functions-section">
            <view class="section-header">
              <view class="section-title">更多功能</view>
            </view>
            <view class="functions-grid">
              <view
                v-for="func in moreFunctions"
                :key="func.id"
                class="function-item"
                @click="openFunction(func)"
              >
                <view class="function-icon" :style="{ backgroundColor: func.color }">
                  <view :class="func.iconClass" class="icon"></view>
                </view>
                <view class="function-name">{{ func.name }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 我的企业模块 -->
      <view v-if="activeTab === 'enterprise'" class="tab-content">
        <!-- 企业切换区域 -->
        <view class="enterprise-header">
          <CompanySelector @company-changed="onCompanyChanged" />
        </view>

        <view class="my-enterprise-module">
          <!-- 搜索框区域 -->
          <!-- <view class="search-section">
          <view class="search-box">
            <view class="i-carbon-search search-icon"></view>
            <input
              type="text"
              placeholder="请输入搜索内容"
              v-model="searchKeyword"
              @confirm="performSearch"
              @focus="onSearchFocus"
              @blur="onSearchBlur"
              :class="{ focused: isSearchFocused }"
            />
          </view>
        </view> -->

          <!-- 数字化工具标题 -->
          <!-- <view class="tools-header">
          <text class="tools-title">数字化工具</text>
        </view> -->

          <!-- 工具九宫格 -->
          <view class="tools-grid">
            <view class="noticeList">
              <msgList v-if="noticeList && noticeList.length > 0" :list="noticeList"></msgList>
              <view v-else class="no-data">
                <image class="img" :src="`${IMG_BASE_URL}/nodata1.png`" mode="aspectFit" />
                <view class="text">暂无应用</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { IMG_BASE_URL } from '@/utils/constants'
import CompanySelector from './components/CompanySelector.vue'
import msgList from './components/msgList.vue'

// 状态管理
const activeTab = ref('enterprise') // 默认显示工程师服务tab
const searchKeyword = ref('')
const isSearchFocused = ref(false)
const currentBannerIndex = ref(0)
const noticeList = ref([])
let carouselTimer: any = null

// 用户信息
const userStore = useUserStore()
const storeUserInfo = computed(() => userStore.userInfo)

// 检查用户登录状态
const isUserLoggedIn = computed(() => {
  return userStore?.isLogined || false
})

// 跳转到登录页面
const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/newIndex',
    success: () => {
      console.log('跳转到登录页面成功')
    },
    fail: (err) => {
      console.error('跳转到登录页面失败:', err)
      uni.showToast({
        title: '页面跳转失败',
        icon: 'none',
      })
    },
  })
}

// 路由参数
const routeParams = ref<any>({})

// 企业信息 - 现在由CompanySelector组件管理

// Banner轮播数据
const banners = ref([
  {
    title: '用工服务数字系统',
    subtitle: '强力满足您所有的工作应用',
    illustration: `
      <!-- 电脑屏幕 -->
      <rect x="20" y="15" width="60" height="40" rx="4" fill="#fff" stroke="#e0e0e0" stroke-width="2"/>
      <rect x="25" y="20" width="50" height="30" fill="#f0f8ff"/>
      <!-- 屏幕内容 -->
      <rect x="30" y="25" width="15" height="8" rx="2" fill="#007aff"/>
      <rect x="30" y="35" width="20" height="2" fill="#ddd"/>
      <rect x="30" y="40" width="15" height="2" fill="#ddd"/>
      <!-- 电脑底座 -->
      <rect x="35" y="55" width="30" height="3" rx="1.5" fill="#ddd"/>
      <rect x="45" y="58" width="10" height="8" rx="2" fill="#ccc"/>
      <!-- 人物 -->
      <circle cx="90" cy="25" r="8" fill="#ffb366"/>
      <rect x="82" y="33" width="16" height="20" rx="8" fill="#007aff"/>
      <rect x="78" y="40" width="8" height="15" rx="4" fill="#ffb366"/>
      <rect x="94" y="40" width="8" height="15" rx="4" fill="#ffb366"/>
      <!-- 装饰元素 -->
      <circle cx="15" cy="65" r="3" fill="#4caf50"/>
      <circle cx="105" cy="70" r="2" fill="#ff9800"/>
      <path d="M10 20 L15 15 L20 20" stroke="#4caf50" stroke-width="2" fill="none"/>
    `,
  },
  {
    title: '智能工程管理',
    subtitle: '提升工程效率，优化资源配置',
    illustration: `
      <!-- 齿轮 -->
      <circle cx="40" cy="40" r="20" fill="#4CAF50" stroke="#fff" stroke-width="2"/>
      <circle cx="40" cy="40" r="8" fill="#fff"/>
      <rect x="35" y="20" width="10" height="40" fill="#fff"/>
      <rect x="20" y="35" width="40" height="10" fill="#fff"/>
      <!-- 图表 -->
      <rect x="70" y="30" width="30" height="20" fill="#2196F3" rx="4"/>
      <rect x="75" y="35" width="5" height="10" fill="#fff"/>
      <rect x="82" y="32" width="5" height="13" fill="#fff"/>
      <rect x="89" y="37" width="5" height="8" fill="#fff"/>
    `,
  },
  {
    title: '专业技术支持',
    subtitle: '7x24小时在线服务保障',
    illustration: `
      <!-- 客服头像 -->
      <circle cx="60" cy="30" r="15" fill="#FF9800"/>
      <circle cx="60" cy="25" r="8" fill="#fff"/>
      <rect x="52" y="35" width="16" height="15" rx="8" fill="#fff"/>
      <!-- 对话框 -->
      <rect x="20" y="50" width="30" height="20" rx="8" fill="#E3F2FD"/>
      <path d="M35 70 L40 65 L45 70" fill="#E3F2FD"/>
      <rect x="70" y="50" width="30" height="20" rx="8" fill="#FFF3E0"/>
      <path d="M85 70 L80 65 L75 70" fill="#FFF3E0"/>
    `,
  },
])

// 工程师服务数据
const engineerServices = ref([
  {
    id: 'settled-in',
    name: '入驻邀请',
    iconClass: 'i-carbon-user-follow',
    color: '#2196F3',
  },
  {
    id: 'mall',
    name: '商城采购',
    iconClass: 'i-carbon-shopping-cart',
    color: '#FF9800',
  },
  {
    id: 'training',
    name: '培训中心',
    iconClass: 'i-carbon-education',
    color: '#4CAF50',
  },
  {
    id: 'customer-service',
    name: '客服中心',
    iconClass: 'i-carbon-chat',
    color: '#9C27B0',
  },
  {
    id: 'agreement',
    name: '协议规则',
    iconClass: 'i-carbon-document',
    color: '#FF5722',
  },
  {
    id: 'punishment',
    name: '平台处罚',
    iconClass: 'i-carbon-warning',
    color: '#F44336',
  },
])

// 更多功能数据
const moreFunctions = ref([
  {
    id: 'parts',
    name: '配件管理',
    iconClass: 'i-carbon-settings',
    color: '#607D8B',
  },
  {
    id: 'workwear',
    name: '工装规范',
    iconClass: 'i-carbon-user-certification',
    color: '#795548',
  },
])

// 数字化工具数据
const tools = ref([
  {
    id: 'maintenance',
    name: '维修工单',
    iconClass: 'i-carbon-tools',
    color: '#2196F3',
    description: '设备维修工单管理',
  },
  {
    id: 'personnel',
    name: '人件管家',
    iconClass: 'i-carbon-user-multiple',
    color: '#FF9800',
    description: '人员档案管理系统',
  },
  {
    id: 'statistics',
    name: '统计管理',
    iconClass: 'i-carbon-analytics',
    color: '#FF5722',
    description: '数据统计分析工具',
  },
  {
    id: 'inspection',
    name: '巡检工具',
    iconClass: 'i-carbon-checkmark-outline',
    color: '#9C27B0',
    description: '设备巡检记录工具',
  },
  {
    id: 'project',
    name: '事项工单',
    iconClass: 'i-carbon-document-tasks',
    color: '#FF5722',
    description: '项目事项管理工单',
  },
  {
    id: 'payment',
    name: '工程支付',
    iconClass: 'i-carbon-currency-dollar',
    color: '#2196F3',
    description: '工程款项支付管理',
  },
  {
    id: 'result',
    name: '结算中心',
    iconClass: 'i-carbon-calculator',
    color: '#4CAF50',
    description: '财务结算管理中心',
  },
  {
    id: 'security',
    name: '安防资产管理',
    iconClass: 'i-carbon-security',
    color: '#2196F3',
    description: '安防设备资产管理',
  },
  {
    id: 'asset',
    name: '资产统计',
    iconClass: 'i-carbon-chart-bar',
    color: '#4CAF50',
    description: '企业资产统计分析',
  },
  {
    id: 'customer',
    name: '众包管理',
    iconClass: 'i-carbon-group',
    color: '#9C27B0',
    description: '众包项目管理平台',
  },
  {
    id: 'service',
    name: '业务中心',
    iconClass: 'i-carbon-business-processes',
    color: '#2196F3',
    description: '核心业务管理中心',
  },
])

// 方法定义
const switchTab = (tab: string) => {
  activeTab.value = tab
}

const startBannerCarousel = () => {
  carouselTimer = setInterval(() => {
    currentBannerIndex.value = (currentBannerIndex.value + 1) % banners.value.length
  }, 4000) // 每4秒切换一次
}

const performSearch = async () => {
  if (searchKeyword.value.trim()) {
    console.log('搜索关键词:', searchKeyword.value)
    try {
      // 这里可以添加实际的搜索接口调用
      // const result = await httpGet('/api/search', { keyword: searchKeyword.value })
      uni.showToast({
        title: `搜索: ${searchKeyword.value}`,
        icon: 'none',
      })
    } catch (error) {
      console.error('搜索失败:', error)
      uni.showToast({
        title: '搜索失败',
        icon: 'none',
      })
    }
  }
}

const onSearchFocus = () => {
  isSearchFocused.value = true
}

const onSearchBlur = () => {
  isSearchFocused.value = false
}

const openTool = (tool: any) => {
  console.log('打开工具:', tool.name)

  // 根据工具ID进行路由跳转
  const routeMap: Record<string, string> = {
    maintenance: '/pages-order/maintenance/index',
    personnel: '/pages-assets/personnel/index',
    statistics: '/pages-assets/statistics/index',
    inspection: '/pages-order/inspection/index',
    project: '/pages-order/project/index',
    payment: '/pages-order/payment/index',
    result: '/pages-order/result/index',
    security: '/pages-assets/security/index',
    asset: '/pages-assets/asset/index',
    customer: '/pages-order/customer/index',
    service: '/pages-order/service/index',
  }

  const route = routeMap[tool.id]
  if (route) {
    uni.navigateTo({
      url: route,
      fail: () => {
        uni.showToast({
          title: `功能开发中: ${tool.name}`,
          icon: 'none',
        })
      },
    })
  } else {
    uni.showToast({
      title: `打开工具: ${tool.name}`,
      icon: 'none',
    })
  }
}

// showCompanySelector方法已移除，现在由CompanySelector组件处理

const onCompanyChanged = (company: any) => {
  console.log('企业切换:', company)

  // 检查登录状态
  if (!isUserLoggedIn.value) {
    console.log('用户未登录，跳过数据加载')
    return
  }

  // 根据选择的企业重新加载工具和数据
  // 可以在这里调用接口重新获取企业相关的工具列表
  getNoticeList()
}

// 获取通知列表数据
async function getNoticeList(showLoading = true) {
  // 检查登录状态
  if (!isUserLoggedIn.value) {
    console.log('用户未登录，跳过获取通知列表')
    return
  }

  try {
    if (showLoading) {
      uni.showLoading({
        title: '正在加载...',
        mask: true,
      })
    }
    const res = await httpGet('/drsp_operation/user/module/list_group', { clientType: 'APP' })
    if (res?.code === 0) {
      noticeList.value = res.data || []
      console.log('noticeList.value', noticeList.value)
      // 缓存数据，防止切换闪烁
      uni.setStorageSync('apply-appList', JSON.stringify(noticeList.value))
    } else {
      uni.showToast({ title: res.msg || '加载失败', icon: 'none' })
    }
  } catch (error) {
    console.error('获取通知列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    if (showLoading) {
      uni.hideLoading()
    }
  }
}

const goToBanner = (banner: any) => {
  console.log('点击banner:', banner.title)
  // 根据banner内容进行相应跳转
  uni.showToast({
    title: `跳转到: ${banner.title}`,
    icon: 'none',
  })
}

const openService = (service: any) => {
  console.log('打开工程师服务:', service.name)

  // 根据服务ID进行路由跳转
  const serviceRouteMap: Record<string, string> = {
    'settled-in': '/pages-settledin/apply/index',
    mall: '/pages-service/mall/index',
    training: '/pages-service/training/index',
    'customer-service': '/pages-service/customer-service/index',
    agreement: '/pages-service/agreement/index',
    punishment: '/pages-service/punishment/index',
  }

  const route = serviceRouteMap[service.id]
  console.log('route', service, service.id, serviceRouteMap, route)
  if (route) {
    uni.navigateTo({
      url: route,
      fail: (err) => {
        console.log('err', err)
        uni.showToast({
          title: `功能开发中: ${service.name}`,
          icon: 'none',
        })
      },
    })
  } else {
    uni.showToast({
      title: `打开工程师服务: ${service.name}`,
      icon: 'none',
    })
  }
}

const openFunction = (func: any) => {
  console.log('打开更多功能:', func.name)

  // 根据功能ID进行路由跳转
  const functionRouteMap: Record<string, string> = {
    parts: '/pages-service/parts/index',
    workwear: '/pages-service/workwear/index',
  }

  const route = functionRouteMap[func.id]
  if (route) {
    uni.navigateTo({
      url: route,
      fail: () => {
        uni.showToast({
          title: `功能开发中: ${func.name}`,
          icon: 'none',
        })
      },
    })
  } else {
    uni.showToast({
      title: `打开更多功能: ${func.name}`,
      icon: 'none',
    })
  }
}

// 生命周期
onLoad((options) => {
  // 获取路由参数
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

onMounted(() => {
  // 启动banner轮播
  startBannerCarousel()

  // 获取路由参数（备用方法）
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  if (Object.keys(options).length > 0) {
    routeParams.value = options
  }
})

onUnmounted(() => {
  // 清除轮播定时器
  if (carouselTimer) {
    clearInterval(carouselTimer)
  }
})

onShow(() => {
  // 页面显示时的逻辑
  console.log('用户信息:', storeUserInfo.value)

  // 检查登录状态
  if (!isUserLoggedIn.value) {
    console.log('用户未登录，显示登录提示')
    return
  }

  // 从缓存获取数据，防止切换闪烁
  const applyList = uni.getStorageSync('apply-appList')
  if (applyList) {
    noticeList.value = JSON.parse(applyList)
  }
  // 获取最新数据
  getNoticeList()
})
</script>

<style lang="scss" scoped>
@import '@/uni.scss';

.service-page {
  background-color: $color-bg-secondary;
  min-height: 100vh;
  padding: 0;
}

/* 工程师服务模块 */
.engineer-service-module {
  background: $color-bg-primary;
  margin-bottom: $spacing-md;
}

/* Banner轮播样式 */
.banner-carousel {
  position: relative;
  overflow: hidden;
  border-radius: $radius-lg $radius-lg 0 0;
}

.carousel-container {
  position: relative;
  height: 280rpx;
}

.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.carousel-slide.active {
  opacity: 1;
}

.carousel-slide .banner-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: $radius-lg $radius-lg 0 0;
  padding: $spacing-xl;
  color: white;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
}

.banner-text {
  flex: 1;
}

.banner-title {
  font-size: $font-lg;
  font-weight: 600;
  margin-bottom: $spacing-sm;
  display: block;
  line-height: 1.4;
}

.banner-subtitle {
  font-size: $font-sm;
  opacity: 0.9;
  display: block;
  line-height: 1.5;
}

.banner-illustration {
  flex-shrink: 0;
  margin-left: $spacing-xl;
}

.illustration-placeholder {
  width: 200rpx;
  height: 140rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: $font-xs;
  backdrop-filter: blur(10rpx);
}

.carousel-indicators {
  position: absolute;
  bottom: $spacing-lg;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: $spacing-sm;
}

.indicator {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.indicator.active {
  background: white;
  transform: scale(1.2);
}

/* Tab切换器样式 */
.page-header {
  background: $color-bg-primary;
  padding: 0;
  border-bottom: 1rpx solid $color-border;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: $shadow-xs;
}

.tab-switcher {
  display: flex;
  background: $color-bg-primary;
}

.tab-item {
  flex: 1;
  padding: $spacing-lg $spacing-md;
  text-align: center;
  font-size: $font-md;
  font-weight: 500;
  color: $color-text-secondary;
  border-bottom: 3rpx solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.tab-item.active {
  color: $color-primary;
  border-bottom-color: $color-primary;
  background: $color-primary-light;
  font-weight: 600;
}

.tab-item:hover {
  background: $color-primary-light;
  color: $color-primary;
}

.tab-content {
  background: $color-bg-secondary;
}

/* 服务区域样式 */
.service-section,
.more-functions-section {
  padding: $spacing-xl $spacing-lg;
}

.section-header {
  margin-bottom: $spacing-lg;
}

.section-title {
  font-family: PingFangSC-Bold;
  font-size: 32rpx;
  font-style: normal;
  line-height: 32rpx;
  color: #222222;
}

.service-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-lg;
  margin-bottom: $spacing-xl;
}

.service-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-lg $spacing-md;
  background: $color-bg-secondary;
  border-radius: $radius-lg;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1rpx solid $color-border-light;
}

.service-item:hover {
  transform: translateY(-4rpx);
  box-shadow: $shadow-lg;
  background: $color-bg-primary;
  border-color: transparent;
}

.service-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-sm;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-xs;
}

.service-item:hover .service-icon {
  transform: scale(1.05);
  box-shadow: $shadow-sm;
}

.service-name {
  font-size: 26rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 32rpx;
  color: #222222;
  text-align: center;
}

/* 更多功能样式 */
.functions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-lg;
}

.function-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-lg $spacing-md;
  background: $color-bg-secondary;
  border-radius: $radius-lg;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1rpx solid $color-border-light;
}

.function-item:hover {
  transform: translateY(-4rpx);
  box-shadow: $shadow-lg;
  background: $color-bg-primary;
  border-color: transparent;
}

.function-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-sm;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-xs;
}

.function-item:hover .function-icon {
  transform: scale(1.05);
  box-shadow: $shadow-sm;
}

.function-name {
  font-size: 26rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 32rpx;
  color: #222222;
  text-align: center;
}

/* 我的企业模块 */
.my-enterprise-module {
  background: $color-bg-primary;
  border-radius: $radius-lg $radius-lg 0 0;
  margin-top: $spacing-md;
}

/* 企业头部样式 */
.enterprise-header {
  background: $color-bg-primary;
  padding: 0;
  border-bottom: 1rpx solid $color-border;
}

/* 搜索框区域 */
.search-section {
  padding: $spacing-xl;
  background: $color-bg-primary;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: $spacing-lg;
  z-index: 1;
  width: $spacing-lg;
  height: $spacing-lg;
  color: $color-text-tertiary;
}

.search-box input {
  width: 100%;
  height: 72rpx;
  padding: 0 $spacing-lg 0 64rpx;
  border: 1rpx solid $color-border;
  border-radius: 36rpx;
  background: $color-bg-secondary;
  font-size: $font-sm;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-box input:focus,
.search-box input.focused {
  border-color: $color-primary;
  background: $color-bg-primary;
  box-shadow: 0 0 0 4rpx $color-primary-light;
}

.search-box input::placeholder {
  color: $color-text-tertiary;
}

/* 工具标题 */
.tools-header {
  padding: 0 $spacing-lg $spacing-lg;
}

.tools-title {
  font-size: $font-md;
  font-weight: 600;
  color: $color-text-primary;
}

/* 工具九宫格 */
.tools-grid {
  padding: $spacing-lg $spacing-xl;
}

.noticeList {
  width: 100%;
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.no-data .img {
  width: 280rpx;
  height: 280rpx;
  margin-bottom: $spacing-2xl;
  opacity: 0.6;
}

.no-data .text {
  font-size: $font-lg;
  color: $color-text-tertiary;
  font-weight: 500;
}

.tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-lg $spacing-md;
  background: $color-bg-primary;
  border-radius: $radius-lg;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-sm;
  border: 1rpx solid $color-border-light;
}

.tool-item:hover {
  transform: translateY(-4rpx);
  box-shadow: $shadow-lg;
  border-color: transparent;
}

.tool-item:active {
  transform: translateY(-2rpx);
  box-shadow: $shadow-md;
}

.tool-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-sm;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-xs;
}

.tool-item:hover .tool-icon {
  transform: scale(1.05);
  box-shadow: $shadow-sm;
}

.tool-name {
  font-size: $font-xs;
  color: $color-text-primary;
  text-align: center;
  line-height: 1.3;
  font-weight: 500;
}

.icon {
  width: 44rpx;
  height: 44rpx;
  color: #fff;
}

/* 通用样式类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}

/* 登录提示页面样式 */
.login-prompt-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: $color-bg-primary;
  padding: $spacing-lg;
  box-sizing: border-box;
  overflow: hidden;
}

.login-prompt-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 500rpx;
}

.login-icon {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: #f0f8ff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-lg;
  font-size: 60rpx;
}

.login-title {
  font-size: $font-xl;
  font-weight: 600;
  color: $color-text-primary;
  margin-bottom: $spacing-sm;
}

.login-desc {
  font-size: $font-sm;
  color: $color-text-secondary;
  margin-bottom: $spacing-xl;
  line-height: 1.5;
}

.login-btn {
  background: #1890ff;
  color: $uni-text-color-inverse;
  padding: $spacing-md $spacing-xl;
  border-radius: $radius-lg;
  font-size: $font-md;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 200rpx;
  text-align: center;
}

.login-btn:active {
  background: #096dd9;
  transform: scale(0.98);
}
</style>
