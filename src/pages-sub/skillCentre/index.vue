<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '技能中心',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-col flex-1 w-full">
      <view class="w-full p-[0rpx_32rpx_0_32rpx] box-border">
        <HeaderItem></HeaderItem>
      </view>
      <view class="mt-20rpx flex flex-col flex-1 w-full">
        <view class="flex flex-col w-full p-[0rpx_32rpx_0_32rpx] box-border">
          <view class="flex flex-col w-full bg-[#ffffff] rounded-[20rpx_20rpx_0_0]">
            <uv-tabs :list="tabbarList" @click="onTabItemClick" :current="pageIndex"></uv-tabs>
            <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
          </view>
        </view>
        <view class="flex flex-col flex-1 w-full">
          <swiper
            class="w-full h-full"
            skip-hidden-item-layout
            :current="pageIndex"
            @change="pageChange"
          >
            <swiper-item v-for="(item, index) in tabbarList" :key="index">
              <view class="flex flex-col w-full h-full overflow-hidden">
                <VerifiedPage
                  :ref="(el) => setVerifiedRef(el, index)"
                  class="w-full h-full"
                  v-if="index === 0"
                  :dataList="usableTechniqueTree"
                  :dataRightList="unusableTechniqueTree"
                  @refresh="refresh"
                ></VerifiedPage>
                <WaitVerifiedPage
                  :ref="(el) => setWaitRef(el, index)"
                  class="w-full h-full"
                  v-else
                  :dataList="unusableTechniqueTree"
                  @refresh="refresh"
                ></WaitVerifiedPage>
              </view>
            </swiper-item>
          </swiper>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import HeaderItem from '@/pages-sub/skillCentre/components/headerItem.vue'
import VerifiedPage from '@/pages-sub/skillCentre/components/verifiedPage.vue'
import WaitVerifiedPage from '@/pages-sub/skillCentre/components/waitVerifiedPage.vue'
import { usesKillCentreModel } from './viewModel/indexModel'

const verifiedPage = ref<any>(null)
const waitVerifiedPage = ref<any>(null)

const state = reactive({
  tabbarList: [{ name: '已验证可接单(0)' }, { name: '待验证/审核不可接单(0)' }],
  pageIndex: 0,
  unusableTechniqueTree: [],
  usableTechniqueTree: [],
})

const { tabbarList, pageIndex, unusableTechniqueTree, usableTechniqueTree } = toRefs(state)

const { techniqueEngineerTree } = usesKillCentreModel(
  tabbarList,
  unusableTechniqueTree,
  usableTechniqueTree,
  verifiedPage,
  waitVerifiedPage,
)

const setVerifiedRef = (el: any, i: number) => {
  if (i === 0) verifiedPage.value = el
}
const setWaitRef = (el: any, i: number) => {
  if (i === 1) waitVerifiedPage.value = el
}

function onTabItemClick(item) {
  const index = item.index
  pageIndex.value = index

  verifiedPage.value?.updateData()
  waitVerifiedPage.value?.updateData()
}

function pageChange(e) {
  const detail = e.detail
  const current = detail.current
  pageIndex.value = current
}

function refresh() {
  techniqueEngineerTree()
}

onShow(() => {
  techniqueEngineerTree()
})
</script>

<style lang="scss" scoped></style>
