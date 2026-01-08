<route lang="json5">
{
  style: {
    navigationBarTitleText: '消息列表',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <Refresh
        class="w-full h-full"
        :isEmpty="isEmpty"
        :refreshing="isRefreshing"
        :loadingMore="loadingMore"
        :hasMore="hasMore"
        @onRefresh="onRefresh"
        @onLoadMore="onLoadMore"
      >
        <view
          class="flex flex-col w-full h-full p-[0_30rpx_30rpx_30rpx] box-border shrink-0 bg-[#ffffff]"
        >
          <ListItem
            v-for="(item, index) in dataList"
            :key="index"
            :dataObj="item"
            :showLine="index !== dataList.length - 1"
            @onItemClick="onClickOrder"
          />
        </view>
      </Refresh>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive, toRefs, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import Refresh from '@/components/scrollView/refresh.vue'
import ListItem from '@/pages-sub/messagePage/components/listItem.vue'

import { useUserStore } from '@/store/user'
import { httpPost } from '@/utils/http'
import { MessageListResponse, MessageItem } from '@/pages-sub/1/models/messageListModel'
import dayjs from 'dayjs'

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}
const orgId = getUserInfo()?.orgId || ''
const endTime = dayjs().format('YYYY-MM-DD')
const beginTime = dayjs().subtract(1, 'year').format('YYYY-MM-DD')
const params = {
  pageNo: 1,
  pageSize: 10,
  msgtype: '',
  beginTime,
  endTime,
}
const state = reactive({
  isRefreshing: false,
  loadingMore: false,
  hasMore: false,
  total: 0,
  dataList: [] as MessageItem[],
})
const { isRefreshing, loadingMore, hasMore, total, dataList } = toRefs(state)
const isEmpty = computed(() => {
  return dataList.value.length === 0
})
// function paramsChange(obj) {
//   params.providerId = obj.providerId
//   params.keyword = obj.keyword
//   params.includeChildAll = obj.includeChildAll
//   params.status = obj.status
//   params.beginTime = obj.beginTime
//   params.endTime = obj.endTime
//   params.pageNo = 1
//   getInspectOrderPage(true)
// }
function onRefresh() {
  isRefreshing.value = true
  params.pageNo = 1
  getInspectOrderPage(false)
}

function onLoadMore() {
  loadingMore.value = true
  getInspectOrderPage(false)
}

function onClickOrder(item) {
  const pcUrl = item.pcUrl || ''
  if (pcUrl.length === 0) {
    return
  }
  const match = pcUrl.match(/[?&]orderNo=([^&]+)/)
  const orderNo = match ? match[1] : ''
  console.log('orderNo', orderNo)

  let url = ''
  if (orderNo.startsWith('WX')) {
    const query = `orderNo=${orderNo}&status=&mode=preview`
    url = `/pages/order/repair/repairOrderDetail?${query}`
  } else if (orderNo.startsWith('XJ')) {
    const query = `orderNo=${orderNo}&status=&mode=preview`
    url = `/pages/order/inspection/orderDetail?${query}`
  }
  if (url.length === 0) {
    uni.showToast({ title: '暂不支持此订单', icon: 'none' })
    return
  }
  uni.navigateTo({ url })
  if (!item.isRead) {
    readMessageStatus([item.id])
  }
}

async function readMessageStatus(recordIds) {
  const url = '/drsp_operation/message/record/modify/read_status'
  await httpPost<any>(url, { recordIds })
}
async function getInspectOrderPage(showLoading = false) {
  if (showLoading) {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: () => {
        networking(showLoading)
      },
    })
    return
  }
  networking(showLoading)
}

async function networking(showLoading = true) {
  try {
    const url = '/drsp_operation/message/record/page'
    const res = await httpPost<any>(url, params)
    if (res?.code !== 0) {
      return
    }
    const model = new MessageListResponse(res || {})
    total.value = model.data?.total || 0
    const result = model.data?.result || []

    if (params.pageNo === 1) {
      dataList.value.length = 0
    }
    dataList.value.push(...result)
    params.pageNo = params.pageNo + 1
    if (dataList.value.length >= total.value) {
      hasMore.value = true
    } else {
      hasMore.value = false
    }
  } catch (error) {
  } finally {
    isRefreshing.value = false
    loadingMore.value = false
    if (showLoading) {
      uni.hideLoading()
    }
  }
}

onShow(() => {
  params.pageNo = 1
  getInspectOrderPage(true)
})
</script>

<style lang="scss"></style>
