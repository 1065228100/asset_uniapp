<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '无犯罪记录',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-1 flex-col w-full overflow-hidden p-[20rpx_32rpx_0_32rpx] box-border">
      <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
        <view class="flex flex-col w-full pb-[60rpx] box-border">
          <view
            class="flex flex-col w-full bg-[#ffffff] rounded-20rpx p-[0rpx_20rpx_20rpx_20rpx] box-border"
          >
            <UploadItem
              title="无犯罪记录证明电子版"
              :noProofCrime="noProofCrimeLocal || noProofCrime"
              @onItemClick="onUploadClick"
            ></UploadItem>
          </view>
          <view
            v-if="noProofCrime"
            class="flex flex-col w-full bg-[#ffffff] mt-20rpx rounded-20rpx p-[0rpx_20rpx_20rpx_20rpx] box-border"
          >
            <UploadedItem :noProofCrime="noProofCrimeLocal || noProofCrime"></UploadedItem>
          </view>
          <view
            class="flex flex-col w-full bg-[#ffffff] mt-20rpx rounded-20rpx p-[0rpx_20rpx_20rpx_20rpx] box-border"
          >
            <ExampleItem title="示例"></ExampleItem>
          </view>
        </view>
      </scroll-view>
    </view>
    <BottomButton title="提交" @click="onSubmit"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import BottomButton from '@/components/button/bottom_button.vue'
import UploadItem from './components/uploadItem.vue'
import ExampleItem from './components/exampleItem.vue'
import UploadedItem from './components/uploadedItem.vue'

import { usesNoCriminalVIewModel } from './viewModel/noCriminalVIewModel'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const state = reactive({ noProofCrime: '', noProofCrimeLocal: '', userInfo: {} as any })
const { noProofCrime, noProofCrimeLocal, userInfo } = toRefs(state)
const { fetchUserInfo, onUploadClick, onSubmit } = usesNoCriminalVIewModel(
  userStore,
  userInfo,
  noProofCrime,
  noProofCrimeLocal,
)

onLoad((options) => {
  userInfo.value = userStore.userInfo
  fetchUserInfo()
})
onShow(() => {})
</script>

<style lang="scss" scoped></style>
