<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '公告通知',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="relative bg-[#f4f7fc] text-[#1e293b] flex flex-col w-full h-full">
    <!-- 搜索框区域 -->
    <view class="notice-search px-[32rpx] py-[24rpx] bg-white border-b border-[#e5e5e5]">
      <view
        class="search-box flex items-center bg-[#F4F5F6] rounded-[36rpx] h-[68rpx] px-[24rpx]"
        @click="goToSearch"
      >
        <view class="i-carbon-search text-[36rpx] text-[#666] mr-[12rpx]"></view>
        <text class="text-[28rpx] text-[#999]">请输入搜索内容</text>
      </view>
    </view>

    <!-- 公告列表区域 -->
    <view class="flex-1 flex flex-col w-full h-full overflow-hidden">
      <ScrollView
        class="w-full h-full"
        :data="noticeList"
        :loadStatus="loadMoreStatus"
        :hasMore="hasMore"
        :height="'auto'"
        :emptyText="'暂无公告'"
        :emptyButtonText="''"
        :isFirstLoading="isFirstLoading"
        @loadMore="loadMoreData"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in noticeList" :key="item.orderNo || item.id || index">
            <!-- 每个公告项 -->
            <view
            class="notice-item-card mt-[20rpx] mx-[16rpx] p-[32rpx] bg-white rounded-[8rpx]"
            v-if="item"
            @click="viewNoticeDetail(item)"
          >
            <!-- 公告标题和时间 -->
            <view class="flex justify-between items-center mb-[12rpx]">
              <view
                class="notice-title text-[30rpx] font-medium text-[#222] line-clamp-1 flex-1 mr-[14rpx]"
              >
                {{ item.noticeTitle || '--' }}
              </view>
              <view class="notice-time text-[22rpx] text-[#999]">
                {{ formatDate(item.publishTime, 'yyyy.MM.dd hh:mm') }}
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

        <!-- 加载完成提示 -->
        <template #finished>
          <view
            v-if="noticeList && noticeList.length > 0"
            class="finished-text py-[20rpx] text-center text-[28rpx] text-[#666]"
          >
            没有更多了
          </view>
        </template>
      </ScrollView>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
// 导入新的ScrollView组件
import ScrollView from '@/components/scrollView/index.vue'
// 导入 http 请求函数
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

// 获取公告背景图片
const getNoticeBgImage = (imgName) => {
  // 默认使用1.png
  const defaultImg = '1.png'
  const imgSrc = imgName || defaultImg

  // 在UniApp中使用静态资源需要通过相对路径引用
  return `${IMG_BASE_URL}/home/${imgSrc}`
}

// 格式化日期
const formatDate = (timestamp, format = 'yyyy-MM-dd hh:mm') => {
  if (!timestamp) return '--'

  try {
    const date = new Date(Number(timestamp))
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    if (format === 'yyyy.MM.dd hh:mm') {
      return `${year}.${month}.${day} ${hours}:${minutes}`
    }

    return `${year}-${month}-${day} ${hours}:${minutes}`
  } catch (e) {
    return '--'
  }
}

// 公告列表
const noticeList = ref([])

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)
const hasMore = ref(true)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const isFirstLoading = ref(true)

// 滚动视图引用
const scrollViewRef = ref(null)

// 跳转到搜索页面
const goToSearch = () => {
  uni.navigateTo({
    url: '/pages-sub/noticeSearch/index',
  })
}

// 查看公告详情
const viewNoticeDetail = (item) => {
  uni.navigateTo({
    url: `/pages-sub/noticeDetail/index?id=${item.noticeId || item.id}`,
  })
}

// 加载更多数据
const loadMoreData = () => {
  if (!hasMore.value) return

  loadMoreStatus.value = 'loading'
  currentPage.value += 1

  // 调用API获取更多数据
  loadNoticeData(false)
}

// 下拉刷新
const onRefresh = async () => {
  try {
    // 重置页码和加载状态
    currentPage.value = 1
    hasMore.value = true
    loadMoreStatus.value = 'loadmore'

    // 调用接口加载数据
    await loadNoticeData()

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

// 加载公告数据
const loadNoticeData = async (reset = true) => {
  try {
    loadMoreStatus.value = 'loading'

    // 准备请求参数
    const params = {
      pageNo: reset ? 1 : currentPage.value,
      pageSize: pageSize.value,
    }

    // 发送API请求
    const res = await httpPost('/drsp_operation/notice/page', params)

    if (res.code === 0) {
      const { result, total } = res.data

      // 更新数据
      if (reset) {
        noticeList.value = result || []
      } else {
        // 追加数据
        noticeList.value = [...noticeList.value, ...(result || [])]
      }

      // 更新总记录数
      totalRecords.value = total || 0

      // 判断是否还有更多数据
      hasMore.value = noticeList.value.length < totalRecords.value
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
    console.log('加载公告失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    loadMoreStatus.value = 'loadmore'
    isFirstLoading.value = false
  }
}

// 页面显示时加载数据
onShow(() => {
  loadNoticeData()
})
</script>

<style lang="scss" scoped>
.notice-search {
  flex-shrink: 0;
  height: auto;
  //   min-height: 114rpx;
}

.search-box {
  transition: all 0.2s ease;

  &:active {
    background-color: #e9ebec;
  }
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
</style>
