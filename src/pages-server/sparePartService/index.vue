<!-- 备件-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '备件管理',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="home">
    <view class="banner" :style="{ backgroundImage: `url(${IMG_BASE_URL}/apply/banner_bgc.png)` }">
      <view class="ipt">
        <view class="i-carbon-search"></view>
        <input v-model="orderNo" type="text" placeholder="请输入单号进行查询" />
        <view class="btn" @click="onSubmit">搜索</view>
      </view>
      <image :src="`${IMG_BASE_URL}/apply/sparePartService_banner.png`" mode="aspectFill" />
    </view>

    <!-- iconlist -->
    <view class="icon-list" v-if="iconItems.length > 0">
      <view
        v-for="item in iconItems"
        :key="item.page"
        class="icon-item"
        @click="goPage1(item.page)"
      >
        <image :src="item.iconSrc" :mode="aspectFit" :alt="item.label + '图标'" />
        <view class="label">{{ item.label }}</view>
      </view>
    </view>

    <!-- 备件流转单标题 -->
    <view class="order-title flex justify-between items-center">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">备件流转单</view>
      </view>
      <view class="order-title-more" @click="goPage('CollaborativeApplication', 'moreOrder')">
        查看更多
      </view>
      <view class="line"></view>
    </view>

    <!-- 标签页 -->
    <view class="order-tablist">
      <uv-tabs
        v-model="active"
        sticky
        :list="tabList"
        lineWidth="40"
        @change="beforeChange"
      ></uv-tabs>
      <!-- itemStyle="height: 60rpx; padding: 20rpx;" -->
      <!-- activeStyle="background: #e2eeff; border-radius: 10rpx; color: #207df5; font-weight: bold;" -->
    </view>

    <!-- 列表内容 -->
    <ScrollView
      class="w-full flex-1"
      :key="`scroll-${active}-${params.status}`"
      :data="orderList"
      :loadStatus="loadMoreStatus"
      :hasMore="hasMore"
      :height="'auto'"
      :emptyText="'暂无备件流转单'"
      :isFirstLoading="isFirstLoading"
      @loadMore="loadMoreData"
      @refresh="onRefresh"
      ref="scrollViewRef"
    >
      <template #default>
        <SparePartItem :list="orderList" goto="flowOrderDetail" from="sparePartsManager" />
      </template>
    </ScrollView>

    <!-- 底部返回按钮 -->
    <!-- <view class="bottom-btn">
      <view class="btn" @click="goBack">返回</view>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick } from 'vue'
import { onShow } from '@dcloudio/uni-app'
// 导入新的ScrollView组件
import ScrollView from '@/components/scrollView/index.vue'
// 导入SparePartItem组件
import SparePartItem from '@/pages-server/sparePartsManager/components/SparePartItem.vue'
// 导入 http 请求函数
import { httpGet, httpPost } from '@/utils/http'
import { formatDate } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 筛选条件
// const filters = ref({
//   beginTime: '',
//   endTime: '',
//   warehouseType: '',
//   customerOrgId: '',
//   customerTenantId: '',
//   subType: '',
//   productId: '',
// })

// 图标项
const iconItems = ref([])
// 搜索单号
const orderNo = ref('')
// 当前选中的标签
const active = ref(0)
// 订单列表
const orderList = ref([])
// 标签列表
const tabList = ref([])
// 加载状态
const loading = ref(false)
// 当前索引
const index = ref(0)

// 滚动加载相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)
const hasMore = ref(true)
const loadMoreStatus = ref('loadmore')
const isFirstLoading = ref(true)

// ScrollView 组件引用
const scrollViewRef = ref(null)

// 分页参数
const params = ref({
  pageNo: 1,
  pageSize: 10,
  status: '',
})

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 加载更多数据
const loadMoreData = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  getOrderList(false)
}

// 下拉刷新
const onRefresh = async () => {
  try {
    // 重置页码和加载状态
    currentPage.value = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await getOrderList()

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
  }
}

// 获取用户模块访问信息
const getUserModuleAccessInfo = async () => {
  try {
    const moduleId = uni.getStorageSync('moduleId')
    if (!moduleId) return replaceIndex()

    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId,
      clientType: 'APP',
    })

    if (res.code === 0 && res.data) {
      // 如果权限为空，则跳转到首页
      if (res.data.accessTreeList.length === 0) {
        replaceIndex()
      }

      uni.setStorageSync('oneMenuAccessInfo', JSON.stringify(res.data.accessTreeList || []))

      iconItems.value = res.data.accessTreeList?.map((item) => ({
        page: item.accessCode,
        label: item.accessName,
        iconSrc: `${IMG_BASE_URL}/apply/${item.accessCode}.png`,
      }))
    }
  } catch (error) {
    console.log(error)
    replaceIndex()
  }
}

// 无权限时跳转首页
const replaceIndex = () => {
  uni.showToast({
    title: '您暂无权限',
    icon: 'none',
  })
  setTimeout(() => {
    uni.redirectTo({
      url: '/pages/order/index',
    })
  }, 1000)
}

// 获取订单列表
const getOrderList = async (reset = true) => {
  try {
    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const requestParams = {
      ...params.value,
      includeChildAll: true,
    }

    // 发送API请求
    const res = await httpPost('/drsp_elf/warehouse/stock/flow/order/page', requestParams)

    if (res.code === 0) {
      const { result, total } = res.data

      // 更新数据
      if (reset) {
        // 使用展开运算符创建新数组，确保响应式更新
        orderList.value = [...(result || [])]
      } else {
        // 追加数据
        orderList.value = [...orderList.value, ...(result || [])]
      }

      // 更新总记录数
      totalRecords.value = total || 0

      // 判断是否还有更多数据
      hasMore.value = orderList.value.length < totalRecords.value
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
    console.log('加载备件流转单失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}

// 获取订单状态统计
const getOrderStatusStat = async () => {
  try {
    const res = await httpPost('/drsp_elf/warehouse/stock/flow/order/status/stat', {
      includeChildAll: true,
    })

    if (res.code === 0 && res.data) {
      // 过滤掉已完成的状态
      const filteredResult = res.data.result.filter((item) => item.status !== 'FINISH')

      tabList.value = filteredResult.map((item) => ({
        key: item.status,
        name: `${item.statusDesc} ${item.num || 0}`,
      }))

      if (tabList.value.length > 0) {
        params.value.status = tabList.value[0].key
        getOrderList()
      }
    }
  } catch (error) {
    console.error('获取状态统计失败:', error)
    uni.showToast({
      title: '获取状态统计失败',
      icon: 'none',
    })
  }
}

// 搜索工单
const onSubmit = async () => {
  if (!orderNo.value) return

  try {
    const res = await httpGet('/drsp_elf/warehouse/stock/flow/order/detail', {
      orderNo: orderNo.value,
    })

    if (res.code === 0) {
      uni.navigateTo({
        url: `/pages-server/sparePartsManager/flowOrderDetail/index?orderNo=${orderNo.value}`,
      })
      return
    }

    uni.showToast({
      title: '不存在该工单',
      icon: 'none',
    })
  } catch (error) {
    console.error('搜索工单失败:', error)
    uni.showToast({
      title: error.msg || '搜索失败',
      icon: 'none',
    })
  }
}

// 切换标签
const beforeChange = async (item) => {
  if (item.index === index.value || loading.value) return

  index.value = item.index
  console.log('tabList.value[index]', tabList.value, item.index, tabList.value[item.index].key)
  params.value.status = tabList.value[item.index].key
  params.value.pageNo = 1

  // 强制清空数据并触发响应式更新
  orderList.value = []
  hasMore.value = true
  loadMoreStatus.value = 'loadmore'

  // 使用 nextTick 确保 DOM 更新后再获取数据
  await nextTick()
  await getOrderList()

  // 强制刷新 ScrollView 组件
  if (scrollViewRef.value) {
    scrollViewRef.value.$forceUpdate?.()
  }
}

// 跳转页面
const goPage = (name, from) => {
  uni.navigateTo({
    url: `/pages-server/sparePartService/flowOrderManagement`,
  })
}
const goPage1 = (name) => {
  uni.navigateTo({
    url: `/pages-server/sparePartService/${name}`,
  })
}

// 查看详情
const viewDetail = (item) => {
  uni.navigateTo({
    url: `/pages-server/sparePartsManager/flowOrderDetail/index?orderNo=${item.orderNo}`,
  })
}

// 初始化
onShow(() => {
  getUserModuleAccessInfo()
  getOrderStatusStat()
})
</script>

<style lang="scss" scoped>
.home {
  height: 100%;
  box-sizing: border-box;
}

.banner {
  width: 750rpx;
  height: 408rpx;
  background-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 16rpx;

  .ipt {
    width: 690rpx;
    height: 70rpx;
    background: #ffffff;
    box-shadow: 0rpx 0rpx 8rpx 0rpx rgba(89, 154, 255, 0.1);
    border-radius: 40rpx;
    border: 2rpx solid rgba(0, 100, 255, 0.06);
    margin-top: 32rpx;
    margin-bottom: 40rpx;
    display: flex;
    align-items: center;
    padding-left: 30rpx;

    input {
      border: unset;
      width: 80%;

      &::placeholder {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 24rpx;
        color: #999999;
        line-height: 34rpx;
        text-align: left;
        font-style: normal;
      }
    }

    .btn {
      width: 104rpx;
      height: 54rpx;
      margin-right: 10rpx;
      background: linear-gradient(83deg, #70a8ff 0%, #0366ff 100%);
      border-radius: 32rpx;
      text-align: center;
      line-height: 54rpx;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 28rpx;
      color: #ffffff;
      font-style: normal;
    }
  }

  image {
    width: 690rpx;
    height: 242rpx;
  }
}

.icon-list {
  width: 690rpx;
  background: #ffffff;
  border-radius: 10rpx;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 10rpx 0;
  place-items: center;
  box-sizing: border-box;

  .icon-item {
    margin-bottom: 10rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    white-space: nowrap;

    image {
      width: 88rpx;
      height: 88rpx;
    }

    .label {
      margin-top: 8rpx;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 24rpx;
      color: #000000;
      line-height: 34rpx;
      text-align: left;
      font-style: normal;
    }
  }
}

.order-title {
  margin-top: 32rpx;
  height: 100rpx;
  width: 750rpx;
  background: linear-gradient(180deg, #e6f1ff 0%, #f6faff 50%, rgba(249, 250, 251, 0) 100%);
  border-radius: 10rpx 10rpx 0rpx 0rpx;
  padding: 0 30rpx;
  box-sizing: border-box;
  position: relative;

  .line {
    position: absolute;
    width: 690rpx;
    height: 2rpx;
    bottom: 2rpx;
    background: #ededed;
  }

  .order-title-more {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 28rpx;
    color: #0a63f2;
    line-height: 40rpx;
    text-align: center;
    font-style: normal;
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

.order-tablist {
  margin: 0rpx 20rpx;
  position: sticky;
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #fff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;

  .btn {
    height: 88rpx;
    background: #4080ff;
    border-radius: 44rpx;
    text-align: center;
    line-height: 88rpx;
    color: #ffffff;
    font-size: 32rpx;
    font-weight: 500;
  }
}

.view-btn {
  transition: all 0.2s ease;

  &:active {
    opacity: 0.8;
    transform: scale(0.95);
  }
}

.info-label {
  flex-shrink: 0;
  white-space: nowrap;
  margin-right: 16rpx;
}

.info-value {
  word-break: break-all;
  overflow-wrap: break-word;
}
</style>
