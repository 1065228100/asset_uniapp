<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '选择类目',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
        <view class="flex flex-col w-full p-[20rpx_32rpx_30rpx_32rpx] box-border">
          <view class="flex flex-col w-full bg-[#ffffff] rounded-20rpx p-[20rpx] box-border">
            <text class="text-[#333333] text-[32rpx] font-medium mb-30rpx">请选择您擅长的类目</text>
            <view class="flex flex-row w-full flex-wrap gap-[20rpx]">
              <view
                class="basis-[calc(33.33%-20rpx)] flex flex-col items-center text-[30rpx] justify-center"
                v-for="(item, index) in dataList"
                :key="index"
                :class="[
                  'border border-solid box-border p-[8rpx_16rpx_8rpx_16rpx] rounded-[8rpx]',
                  getItemClasses(item),
                ]"
                @click.stop="handleClick(item)"
              >
                {{ item.name }}
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
    <view
      class="flex flex-row w-full items-center box-border bg-[#ffffff] pt-[30rpx] px-[50rpx]"
      :class="[
        '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
      ]"
    >
      <view class="flex flex-col h-full shrink-0 items-center justify-center mr-30rpx">
        <view class="text-[#999999] text-[28rpx]">{{ checkTitle }}</view>
      </view>
      <CustomButton class="w-full" title="下一步" @click="onNextClick"></CustomButton>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import CustomButton from '@/components/button/custom_button.vue'
import { usesCategoryModel } from '@/pages-sub/skillCentre/viewModel/categoryModel'
import { deepCopy } from '@/utils/index'

const state = reactive({ dataList: [], preList: [], checkTitle: '已选 0/0' })

const { dataList, preList } = toRefs(state)

const { checkTitle, techniqueTree, onNextClick } = usesCategoryModel(dataList, preList)

const getItemClasses = (item: { checkMark: boolean; checked: boolean; disabled: boolean }) => {
  const activeClass = 'border-[#0366FF] bg-[#F5FAFF] text-[#333333]'
  const inactiveClass = 'border-[#FAFAFA] bg-[#FAFAFA] text-[#333333]'
  if (item.disabled) {
    return 'border-[#99CDFF] bg-[#F5FAFF] text-[#666666]'
  }
  return `${item.checkMark ? activeClass : inactiveClass}`
}

function handleClick(obj) {
  if (obj.disabled) {
    return
  }
  obj.checkMark = !obj.checkMark
}

onShow(() => {})

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('verifySkillsCategory', (data) => {
    preList.value = deepCopy(data || [])
    techniqueTree()
  })
})
</script>

<style lang="scss" scoped></style>
