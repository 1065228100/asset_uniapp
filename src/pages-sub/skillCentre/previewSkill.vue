<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '确认技能',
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
            <text class="text-[#333333] text-[32rpx] font-medium mb-30rpx">请选确认已选择明细</text>
            <view class="flex flex-col w-full" v-for="(item, index) in dataList" :key="index">
              <view class="flex flex-col w-full">
                <text class="text-[#333333] text-[32rpx] font-medium mb-[8rpx]">
                  {{ item.name }}
                </text>
                <text class="text-[#666666] text-[30rpx] font-medium mb-[20rpx]">
                  {{ item.content }}
                </text>
              </view>
              <view
                v-if="index !== dataList.length - 1"
                class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mb-[20rpx]"
              ></view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
    <view class="flex flex-row w-full mt-30rpx shrink-0">
      <BottomDoubleBtn
        class="flex-1"
        left-title="上一步"
        right-title="确认添加技能"
        @left-click="onLeftClick"
        @right-click="addSkills"
      ></BottomDoubleBtn>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import BottomDoubleBtn from '@/components/button/bottomDoubleBtn.vue'
import { httpPost } from '@/utils/http'

const state = reactive({ dataList: [], checkTitle: '已选 0/0' })

const { dataList } = toRefs(state)
function onLeftClick() {
  uni.navigateBack()
}

async function addSkills() {
  const techniqueIds = dataList.value.map((i) => i.techniqueId)
  const params = { techniqueIds }

  uni.showLoading({
    title: '加载数据...',
    mask: true,
    complete: async () => {
      try {
        const res = await httpPost<any>('/drsp_operation/technique/engineer/add', params)
        uni.hideLoading()
        if (res?.code !== 0) {
          uni.showToast({ title: '添加失败', icon: 'none', mask: true })
          return
        }
        uni.showToast({
          title: '添加成功',
          icon: 'success',
          mask: true,
          complete: () => {
            setTimeout(() => {
              uni.navigateBack({ delta: 3 })
            }, 1000)
          },
        })
      } catch (error) {
        uni.hideLoading()
      }
    },
  })
}

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('previewSkill', (data) => {
    dataList.value = data || []
  })
})
</script>

<style lang="scss" scoped></style>
