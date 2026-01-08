<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '证书认证',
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
              title="技能证书"
              :dataObj="dataObj"
              @onItemClick="onUploadClick"
            ></UploadItem>
          </view>
          <view
            class="flex flex-col w-full bg-[#ffffff] mt-20rpx rounded-20rpx p-[0rpx_20rpx_20rpx_20rpx] box-border"
          >
            <ExampleItem title="技能证书" :dataObj="dataObj"></ExampleItem>
          </view>
        </view>
      </scroll-view>
    </view>
    <BottomButton title="提交" @click="onSubmit"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import UploadItem from '@/pages-sub/certificationPage/components/uploadItem.vue'
import ExampleItem from '@/pages-sub/certificationPage/components/exampleItem.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { deepCopy } from '@/utils/index'
import { usesUploadViewModel } from './viewModel/uploadViewModel'

const state = reactive({
  dataObj: { exampleObj: { obverseSide: { isLocal: false }, reverseSide: { isLocal: false } } },
})

const { dataObj } = toRefs(state)

const { obverseSideClick, reverseSideClick, onSubmit } = usesUploadViewModel(dataObj)

function onUploadClick(obj) {
  if (obj.type === 'obverseSide') {
    obverseSideClick()
    return
  }
  if (obj.type === 'reverseSide') {
    reverseSideClick()
  }
}

onLoad((options) => {
  const pageTitle = options.pageTitle || '证书认证'
  uni.setNavigationBarTitle({ title: pageTitle })
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('certificationItem', (data) => {
    dataObj.value = deepCopy(data || {})

    if (dataObj.value.exampleObj?.obverseSide) {
      dataObj.value.exampleObj.obverseSide.isLocal = false
    }
    if (dataObj.value.exampleObj?.reverseSide) {
      dataObj.value.exampleObj.reverseSide.isLocal = false
    }
  })
})
</script>

<style lang="scss" scoped></style>
