<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '通知详情',
    enablePullDownRefresh: false, //禁止下滑刷屏
  },
}
</route>

<template>
  <view
    class="noticeDetail bg-white flex flex-col h-full"
    style="padding-right: 30rpx; padding-left: 30rpx"
  >
    <view class="title text-[48rpx] font-medium text-[#222222] text-left">
      {{ detailInfo.noticeTitle || '--' }}
    </view>
    <view class="publish text-[28rpx] font-normal text-[#999999] text-left pt-[32rpx]">
      发布人：{{ detailInfo.publisherName || '--' }}
    </view>
    <view class="time text-[24rpx] font-normal text-[#999999] text-left">
      发布时间：{{ formatDate(detailInfo.publishTime, 'yyyy.MM.dd hh:mm') || '--' }}
    </view>
    <view
      class="container flex-1 w-full overflow-scroll mt-[36rpx] pb-[40rpx] leading-[48rpx] break-all"
    >
      <!-- <rich-text :nodes="detailInfo.noticeInfo"></rich-text> -->
      <uv-parse :content="detailInfo.noticeInfo"></uv-parse>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
// import { formatDate, isEmpty } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 通知详情数据
const detailInfo = ref({
  noticeTitle: '',
  publisherName: '',
  publishTime: '',
  noticeInfo: '',
})

// 获取路由参数
const id = ref('')

// 获取通知详情
const getDetailInfo = async () => {
  try {
    const res = await httpGet('/drsp_operation/notice/detail', { noticeId: id.value })
    if (res.code === 0) {
      detailInfo.value = res.data
    } else {
      uni.showToast({
        title: res.msg || '获取详情失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取通知详情失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  }
}

// 页面加载
onLoad((options) => {
  if (options.id) {
    id.value = options.id
    getDetailInfo()
  } else {
    uni.showToast({
      title: '参数错误',
      icon: 'none',
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
})
</script>

<style lang="scss" scoped>
.noticeDetail {
  min-height: 100vh;
  padding: 0 30rpx;
}

.container {
  //   :deep(img) {
  //     max-width: 100%;
  //   }
}
</style>
