<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '从业资格证书',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-1 flex-col w-full overflow-hidden p-[20rpx_32rpx_0_32rpx] box-border">
      <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
        <view
          class="flex flex-col w-full bg-[#ffffff] rounded-20rpx p-[0rpx_20rpx_20rpx_20rpx] box-border"
        >
          <ListView title="技能证书" :dataList="dataList" @onItemClick="onItemClick"></ListView>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import ListView from './components/listView.vue'
import { usesCertificationModel } from './viewModel/indexViewModel'
const state = reactive({ dataList: [] })

const { dataList } = toRefs(state)
const { techniqueCertEngineerList } = usesCertificationModel(dataList)
function onItemClick(item) {
  const name = item.name || ''
  uni.navigateTo({
    url: `/pages-sub/certificationPage/upload?pageTitle=${name}`,
    success: (res) => {
      res.eventChannel.emit('certificationItem', item)
    },
  })
}

onShow(() => {
  techniqueCertEngineerList()
})
</script>

<style lang="scss" scoped></style>
