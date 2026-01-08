<route lang="json5">
{
  style: {
    navigationBarTitleText: '消息详情',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="noticeDetail">
    <text class="title">{{ msgDetail.title || '--' }}</text>
    <text class="publish">来源应用：{{ msgDetail.moduleName || '--' }}</text>
    <text class="time">接收时间：{{ formatTime(msgDetail.time) }}</text>
    <view class="container" v-html="msgDetail.content"></view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { httpPost } from '@/utils/http'
import { timeFormat, isEmpty } from '@/utils/index'

// 响应式数据
const msgDetail = ref<any>({})

// 格式化时间
const formatTime = (time: any) => {
  if (!isEmpty(time)) {
    return timeFormat(time, 'YYYY.MM.DD HH:mm')
  }
  return '--'
}

// 获取详情信息
const getDetailInfo = () => {
  try {
    const msgDetailStr = uni.getStorageSync('msgDetail')
    if (msgDetailStr) {
      msgDetail.value = JSON.parse(msgDetailStr)
      console.log('msgDetail', msgDetail.value)
    } else {
      uni.showToast({
        title: '详情异常',
        icon: 'none',
      })
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    }
  } catch (error) {
    console.error('获取消息详情失败:', error)
    uni.showToast({
      title: '详情异常',
      icon: 'none',
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1000)
  }
}

// 标记消息为已读
// const readedMsg = async () => {
//   try {
//     const pages = getCurrentPages()
//     const currentPage = pages[pages.length - 1]
//     const options = (currentPage as any)?.options || {}
//     const messageId = options.id

//     if (messageId) {
//       await httpPost('/drsp_operation/message/record/modify/read_status', {
//         recordIds: [messageId],
//       })
//     }
//   } catch (error) {
//     console.error('标记已读失败:', error)
//   }
// }

// 页面加载时执行
onMounted(() => {
  // readedMsg()
  getDetailInfo()
})
</script>

<style lang="scss" scoped>
.noticeDetail {
  display: flex;
  flex-direction: column;
  padding: 0 30rpx;
  height: 100vh;
  background-color: #fff;

  .title {
    font-family: PingFangSC-Medium;
    font-size: 36rpx;
    color: #222222;
    line-height: 50rpx;
    text-align: left;
    font-style: normal;
    padding-top: 44rpx;
  }

  .publish {
    font-weight: 400;
    font-size: 28rpx;
    color: #999999;
    line-height: 40rpx;
    text-align: left;
    font-style: normal;
    padding-top: 32rpx;
  }

  .time {
    font-weight: 400;
    font-size: 24rpx;
    color: #999999;
    line-height: 34rpx;
    text-align: left;
    font-style: normal;
  }

  .container {
    flex: 1;
    width: 100%;
    overflow: scroll;
    margin-top: 36rpx;
    padding-bottom: 40rpx;
    flex: 1;
    line-height: 48rpx;
    word-break: break-all;
  }
}
</style>