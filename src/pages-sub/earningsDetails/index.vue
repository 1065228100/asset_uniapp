<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '收益明细',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-col w-full h-full overflow-hidden">
      <Refresh
        class="w-full h-full"
        :isEmpty="isEmpty"
        :refreshing="isRefreshing"
        :loadingMore="loadingMore"
        :hasMore="hasMore"
        @onRefresh="onRefresh"
        @onLoadMore="onLoadMore"
      >
        <view class="flex flex-col w-full p-[0rpx_32rpx_0rpx_32rpx] box-border">
          <view
            class="flex flex-col w-full p-[20rpx] box-border bg-[#ffffff] rounded-20rpx mt-20rpx"
          >
            <ListItem
              v-for="(item, index) in dataList"
              :key="index"
              :showLine="index !== dataList.length - 1"
              :dataObj="item"
            ></ListItem>
          </view>
        </view>
      </Refresh>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import Refresh from '@/components/scrollView/refresh.vue'
import ListItem from './components/listItem.vue'
import { httpPost } from '@/utils/http'

const state = reactive({
  dataList: [],
  isRefreshing: false,
  loadingMore: false,
  total: 0,
  hasMore: false,
  params: { pageNo: 1, pageSize: 10 },
})
const { dataList, isRefreshing, loadingMore, total, hasMore, params } = toRefs(state)
const isEmpty = computed(() => {
  return dataList.value.length === 0
})
function onRefresh() {
  isRefreshing.value = true
  params.value.pageNo = 1
  apiPayRecordAccountRecordPage(false)
}
function onLoadMore() {
  loadingMore.value = true
  apiPayRecordAccountRecordPage(false)
}

function apiPayRecordAccountRecordPage(showLoading) {
  if (showLoading) {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: () => {
        networking()
      },
    })
    return
  }
  networking()
}

async function networking() {
  try {
    const url = '/drsp_pay/api/pay/record/account/record/page'
    const res = await httpPost<any>(url, params)
    if (res?.code !== 0) {
      return
    }
    total.value = res?.data?.total || 0
    if (params.value.pageNo === 1) {
      dataList.value.length = 0
    }
    const result = res?.data?.result || []
    dataList.value.push(...result)
    params.value.pageNo = params.value.pageNo + 1
    if (dataList.value.length >= total.value) {
      hasMore.value = true
    } else {
      hasMore.value = false
    }
  } catch (error) {
  } finally {
    isRefreshing.value = false
    loadingMore.value = false
    uni.hideLoading()
  }
}

onLoad((options) => {
  apiPayRecordAccountRecordPage(true)
})
</script>

<style lang="scss" scoped></style>
