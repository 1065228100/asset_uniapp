<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单分享',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="order-share">
    <view class="order-share-content">
      <view class="card">
        <DetailCardTitle title="工单预览二维码" />
        <view class="flex-center">
          <image v-if="imgUrl" class="qr-code" :src="imgUrl" mode="aspectFit" />
          <uv-empty v-else class="qr-code" text="暂无二维码" />
        </view>
        <view class="tip">
          说明：二维码可用于工单验收，通过截图分享或打印二维码，实现其它用户完成工单验收。
        </view>
      </view>
    </view>
    <view class="bottomBtn fcc">
      <view class="btn" @click="goBack">返回</view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'

defineOptions({
  name: 'OrderShare',
})

// 响应式数据
const imgUrl = ref('')

// 获取路由参数
const getRouteParams = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 页面加载时获取路由参数
onMounted(() => {
  const routeParams = getRouteParams()
  imgUrl.value = routeParams.qrcode || ''
})
</script>

<style scoped lang="scss">
.order-share {
  .order-share-content {
    padding: 32rpx;
    height: calc(100vh - 220rpx);
  }

  .card {
    height: 700rpx;
    background: #fff;
    padding: 32rpx;
    border-radius: 16rpx;

    .qr-code {
      height: 400rpx;
      width: 70%;
      margin: 40rpx 0;
      border-radius: 16rpx;
    }

    .tip {
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 24rpx;
      color: #999999;
    }
  }
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120rpx;
  background: #fff;
  border-top: 1rpx solid #eee;

  .btn {
    width: 600rpx;
    height: 80rpx;
    background: #1770ff;
    color: #fff;
    border-radius: 40rpx;
    font-size: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
