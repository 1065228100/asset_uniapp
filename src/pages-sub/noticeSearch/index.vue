<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '搜索',
    enablePullDownRefresh: false, //禁止下滑刷屏
  },
}
</route>

<template>
  <view class="search">
    <view class="notice-search flex justify-between items-center">
      <!-- <form class="searchForm" @submit.prevent="formSubmit" action="javascript:return true"> -->
      <uv-search
        v-model="value"
        placeholder="请输入搜索内容"
        @blur="searchBlur"
        :autofocus="true"
        @change="search"
        :showAction="false"
      />
      <!-- </form> -->
      <view class="goBack flex items-center justify-center" @click="goBack">取消</view>
    </view>

    <view class="noticeList" v-if="value">
      <ScrollView
        class="w-full h-full"
        :data="noticeList"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        :height="'auto'"
        :emptyText="'暂无公告'"
        :isFirstLoading="isFirstLoading"
        @loadMore="loadMoreData"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in noticeList" :key="item.orderNo || item.id || index">
            <!-- 通知列表项 -->
            <view
            class="notice-item-card mt-[20rpx] mx-[16rpx] p-[32rpx] bg-white rounded-[8rpx]"
            @click="goToDetail(item.id)"
          >
            <!-- 公告标题和时间 -->
            <view class="flex justify-between items-center mb-[12rpx]">
              <view
                class="notice-title text-[30rpx] font-medium text-[#222] line-clamp-1 flex-1 mr-[14rpx]"
              >
                {{ item.noticeTitle || '--' }}
              </view>
              <view class="notice-time text-[22rpx] text-[#999]">
                {{ formatDate(item.publishTime, 'yyyy.MM.dd hh:mm') || '--' }}
              </view>
            </view>

            <!-- 公告内容和图片 -->
            <view class="flex justify-between items-start pt-[12rpx]">
              <view class="notice-content text-[26rpx] text-[#666] line-clamp-2 flex-1 mr-[14rpx]">
                {{ item.noticeInfo || '--' }}
              </view>
              <uv-image
                class="notice-img rounded-[8rpx]"
                width="196rpx"
                height="72rpx"
                :src="getNoticeBgImage(item.backgroundImg)"
                mode="aspectCover"
              />
            </view>
          </view>
          </view>
        </template>
        <template #empty>
          <view class="no-data">
            <image class="img" :src="`${IMG_BASE_URL}/nodata1.png`"></image>
            <view class="text">暂无公告</view>
          </view>
        </template>
        <template #finished>
          <view v-show="noticeList && noticeList.length > 0" class="finished">没有更多了</view>
        </template>
      </ScrollView>
    </view>
    <view class="history" v-else>
      <view class="history-titleBox flex justify-between items-center">
        <view class="history-title">历史搜索</view>
        <view class="i-carbon-trash-can text-[36rpx]" @click="historyDelete"></view>
      </view>
      <view class="history-list">
        <view
          class="history-item"
          v-for="(item, index) in historyList"
          :key="index"
          @click="changeValue(item)"
        >
          {{ item }}
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
// import { formatDate, isEmpty } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import ScrollView from '@/components/scrollView/index.vue'

// 搜索值
const value = ref('')
const lastSearchValue = ref('') // 失焦前最后一个搜索的内容
const historyList = ref([])
const noticeList = ref([])
const isFirstLoading = ref(true)

// 分页信息
const pageInfo = ref({
  pageNo: 1,
  pageSize: 10,
  total: 0,
})

// 加载状态
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const hasMore = ref(true)
const scrollViewRef = ref(null)

// 初始化
onLoad(() => {
  // 加载历史搜索记录
  if (uni.getStorageSync('noticeHistoryList')) {
    historyList.value = JSON.parse(uni.getStorageSync('noticeHistoryList'))
  }
})

// 防抖搜索函数
let searchTimer = null
const search = () => {
  if (!value.value) return false

  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(() => {
    onRefresh()
  }, 500)
}

// 搜索框失去焦点
const searchBlur = () => {
  // 没文字就不要加了
  if (!lastSearchValue.value) {
    return
  }
  // 有了就不要加了
  if (historyList.value.indexOf(lastSearchValue.value) !== -1) {
    return
  }
  if (historyList.value.length >= 10) {
    historyList.value.pop()
  }
  historyList.value.unshift(lastSearchValue.value)
  uni.setStorageSync('noticeHistoryList', JSON.stringify(historyList.value))
}

// 点击历史记录项
const changeValue = (item) => {
  value.value = item
  onRefresh()
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 删除历史记录
const historyDelete = () => {
  uni.showModal({
    title: '提醒',
    content: '是否删除全部历史搜索',
    success: (res) => {
      if (res.confirm) {
        historyList.value = []
        uni.setStorageSync('noticeHistoryList', JSON.stringify([]))
      }
    },
  })
}

// 跳转到详情页
const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages-sub/noticeDetail/index?id=${id}`,
  })
}

// 表单提交
const formSubmit = () => {
  search()
}

// 下拉刷新
const onRefresh = async () => {
  try {
    // 重置页码和加载状态
    pageInfo.value.pageNo = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'
    lastSearchValue.value = value.value.trim()
    console.log('onRefresh-value.value1', value.value)
    // 调用接口获取数据
    const res = await httpPost('/drsp_operation/notice/page', {
      pageNo: pageInfo.value.pageNo,
      pageSize: pageInfo.value.pageSize,
      noticeTitle: value.value,
    })
    console.log('onRefresh-value.value2', value.value)
    if (res.code === 0) {
      const noticeData = res.data.result || []
      pageInfo.value.total = res.data.total || 0
      noticeList.value = noticeData

      // 判断是否还有更多数据
      const curDataNum = pageInfo.value.pageNo * pageInfo.value.pageSize
      hasMore.value = curDataNum < pageInfo.value.total
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'
    } else {
      uni.showToast({
        title: res.msg || '获取数据失败',
        icon: 'none',
      })
    }

    // 首次加载完成
    isFirstLoading.value = false

    // 完成刷新
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  } catch (error) {
    console.error('刷新数据失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })

    // 完成刷新
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
    isFirstLoading.value = false
  }
}

// 加载更多数据
const loadMoreData = async () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'

  try {
    const res = await httpPost('/drsp_operation/notice/page', {
      pageNo: pageInfo.value.pageNo + 1,
      pageSize: pageInfo.value.pageSize,
      noticeTitle: value.value,
    })

    if (res.code === 0) {
      const noticeData = res.data.result || []
      noticeList.value = [...noticeList.value, ...noticeData]
      pageInfo.value.pageNo++
      pageInfo.value.total = res.data.total || 0

      // 判断是否还有更多数据
      const curDataNum = pageInfo.value.pageNo * pageInfo.value.pageSize
      hasMore.value = curDataNum < pageInfo.value.total
      loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'
    } else {
      uni.showToast({
        title: res.msg || '获取数据失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('加载更多数据失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  } finally {
    loadMoreStatus.value = hasMore.value ? 'loadmore' : 'nomore'
  }
}

// 获取公告背景图片
const getNoticeBgImage = (imgName) => {
  // 默认使用1.png
  const defaultImg = '1.png'
  const imgSrc = imgName || defaultImg

  // 在UniApp中使用静态资源需要通过相对路径引用
  return `${IMG_BASE_URL}/home/${imgSrc}`
}
</script>

<style lang="scss" scoped>
.search {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #fff;

  .notice-search {
    height: 114rpx;
    padding: 0rpx 32rpx;
    background-color: #fff;
  }

  .searchForm {
    width: calc(100% - 100rpx);
    margin-right: 28rpx;
  }

  .goBack {
    width: 60rpx;
    height: 42rpx;
    margin-left: 12rpx;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 42rpx;
    color: #0366ff;
    text-align: center;
  }

  .noticeList {
    flex: 1;
    overflow-y: auto;
  }

  .notice-item-card {
    transition: all 0.2s ease;

    &:active {
      background-color: #f8fafc;
      transform: scale(0.98);
    }
  }

  .line-clamp-1 {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .notice-title {
    font-size: 32rpx;
    font-weight: 500;
    line-height: 44rpx;
    color: #222222;
    // margin-bottom: 16rpx;
  }

  .notice-info {
    display: -webkit-box;
    margin-bottom: 16rpx;
    overflow: hidden;
    font-size: 28rpx;
    line-height: 40rpx;
    color: #666666;
    text-overflow: ellipsis;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .notice-time {
    font-size: 24rpx;
    line-height: 34rpx;
    color: #999999;
  }

  .history {
    padding: 32rpx;
  }

  .history-titleBox {
    margin-bottom: 20rpx;
  }

  .history-title {
    font-size: 32rpx;
    font-weight: 500;
    line-height: 44rpx;
    color: #222222;
  }

  .history-list {
    display: flex;
    flex-wrap: wrap;
    padding-top: 20rpx;
  }

  .history-item {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 64rpx;
    padding: 0rpx 20rpx;
    margin-right: 24rpx;
    margin-bottom: 24rpx;
    font-size: 28rpx;
    font-weight: 400;
    line-height: 40rpx;
    color: #717b79;
    text-align: center;
    background: #f4f5f6;
    border-radius: 34rpx;
  }

  .no-data {
    margin-top: 180rpx;
    text-align: center;

    .img {
      width: 160rpx;
      height: 160rpx;
      margin-bottom: 24rpx;
    }

    .text {
      font-size: 28rpx;
      font-weight: 400;
      line-height: 40rpx;
      color: #333333;
      text-align: center;
    }
  }

  .finished {
    padding: 20rpx 0;
    font-size: 28rpx;
    font-weight: 400;
    line-height: 40rpx;
    color: #666666;
    text-align: center;
  }
}
</style>
