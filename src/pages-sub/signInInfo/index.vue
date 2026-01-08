<route lang="json5">
{
  style: {
    navigationBarTitleText: '签到信息',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="flex flex-col w-full h-full overflow-hidden">
    <pullRefresh class="w-full h-full" :isEmpty="isEmpty" :disabled="true">
      <view class="flex flex-col w-full p-[20rpx_20rpx_0rpx_20rpx] box-border">
        <view
          class="flex flex-col w-full rounded-[20rpx] bg-[#ffffff] p-[30rpx_20rpx_30rpx_20rpx] box-border"
        >
          <SignInInfoListItem
            v-for="(item, index) in dataList"
            :key="index"
            :dataObj="item"
            :isFirst="index === 0"
            :isLast="index === dataList.length - 1"
          ></SignInInfoListItem>
          <!-- <WorkflowListItem
            class="w-full"
            v-for="(item, index) in dataList"
            :key="index"
            :dataObj="item"
            :isFirst="index === 0"
            :orderEvents="orderEvents"
          ></WorkflowListItem> -->
        </view>
      </view>
    </pullRefresh>
  </view>
</template>

<script setup lang="ts">
import { getCurrentInstance, ref } from 'vue'
import PullRefresh from '@/components/scrollView/pullRefresh.vue'
import SignInInfoListItem from '@/pages-sub/signInInfo/components/signInInfoListItem.vue'

const dataList = ref([])

const isEmpty = computed(() => {
  return dataList.value.length === 0
})

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('orderDetailSignRecordList', (data) => {
    dataList.value = data.signRecordList
  })
})

onShow(() => {})

onReady(() => {})
</script>

<style lang="scss"></style>
