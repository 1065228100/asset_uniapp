<route lang="json5">
{
  style: {
    navigationBarTitleText: '完成信息',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="page-container">
    <view class="contentCard">
      <DetailCardTitle title="完成信息" />
      <ItemLine label="工程描述" :content="orderDetail.finishInfo?.finishDescription" />
      <ImageItemLine label="施工前" :imgs="orderDetail.finishInfo?.beforeFileUrls" />
      <ImageItemLine label="施工后" :imgs="orderDetail.finishInfo?.afterFileUrls" />
      <ImageItemLine label="凭证" :imgs="orderDetail.finishInfo?.voucherFileUrls" />
      <ItemLine label="完成时间" :content="orderDetail.finishTimeDesc" />
    </view>
    <bottomBtn class="bottom-btn" label="返回" @click="navigateBack()" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'FinishInfo',
})



// 响应式数据
const orderDetail = ref({})
const orderNo = ref('')

// 页面加载
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  getProjectDetail()
})

// 获取工程详情
const getProjectDetail = async () => {
  try {
    // 先从缓存获取
    const cachedDetail = uni.getStorageSync('engineerDetail')
    if (cachedDetail) {
      const detail = JSON.parse(cachedDetail)
      // 格式化时间
      if (detail.finishTime) {
        detail.finishTimeDesc = timeFormat(detail.finishTime, 'YYYY-MM-DD HH:mm:ss')
      }
      orderDetail.value = detail
    }

    // 再从API获取最新数据
    const { data } = await httpGet('/drsp_elf/engineering/project/detail', {
      orderNo: orderNo.value,
    })

    // 格式化时间
    if (data.finishTime) {
      data.finishTimeDesc = timeFormat(data.finishTime, 'YYYY-MM-DD HH:mm:ss')
    }

    orderDetail.value = data
  } catch (error) {
    console.error('获取工程详情失败:', error)
  }
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page-container {
  width: 100%;
  height: 100vh;
  background-color: #f4f7fc;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

.contentCard {
  margin-top: 32rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;
  margin-left: 24rpx;
  margin-right: 24rpx;
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 999;
}
</style>
