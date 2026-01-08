<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '请选择服务范围',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
        <view class="flex flex-col w-full p-[20rpx_32rpx_30rpx_32rpx] box-border shrink-0">
          <UsualAddress :dataObj="dataObj" @change="changeAddress"></UsualAddress>
          <OtherAddress
            class="mt-[20rpx]"
            :coreAreaList="coreAreaList"
            :priorityAreaList="priorityAreaList"
            :otherAreaList="otherAreaList"
            @onClickCoreArea="onClickCoreArea"
            @onClickPriorityArea="onClickPriorityArea"
            @onClickOtherArea="onClickOtherArea"
            @onReselectCoreArea="onClickCoreArea"
            @onReselectPriorityArea="onReselectPriorityArea"
            @onReselectOtherArea="onReselectOtherArea"
            @onDeleteCoreArea="onDeleteCoreArea"
            @onDeletePriorityArea="onDeletePriorityArea"
            @onDeleteOtherArea="onDeleteOtherArea"
          ></OtherAddress>
          <view
            class="flex flex-col w-full p-[20rpx] box-border bg-[#fff] rounded-20rpx mt-[20rpx]"
          >
            <text class="text-[32rpx] font-medium text-[#333333] mb-20rpx">个人介绍</text>
            <uv-textarea
              v-model="dataObj.memo"
              count
              :maxlength="200"
              placeholder="请输入您的专业背景、个人优势"
            ></uv-textarea>
          </view>
        </view>
      </scroll-view>
    </view>
    <BottomButton title="提交" @click="onSubmit"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import UsualAddress from '@/pages-sub/serviceAddress/components/serviceArea/usualAddress.vue'
import OtherAddress from '@/pages-sub/serviceAddress/components/serviceArea/otherAddress.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { usesServiceAreaViewModel } from './viewModel/serviceAreaViewModel'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const state = reactive({
  userInfo: {} as any,
  dataObj: {
    address: '',
    provinceId: '',
    cityId: '',
    countyId: '',
    location: { fullAddress: '', location: { lat: '', lng: '' } },
    scopeInfos: [],
    serviceDistance: 0,
    userId: '',
    memo: '',
  },
  coreAreaList: [],
  priorityAreaList: [],
  otherAreaList: [],
})
const { userInfo, dataObj, coreAreaList, priorityAreaList, otherAreaList } = toRefs(state)
const {
  userServiceScopeList,
  changeAddress,
  onClickCoreArea,
  onClickPriorityArea,
  onClickOtherArea,
  onReselectPriorityArea,
  onReselectOtherArea,
  onDeleteCoreArea,
  onDeletePriorityArea,
  onDeleteOtherArea,
  onSubmit,
} = usesServiceAreaViewModel(dataObj, coreAreaList, priorityAreaList, otherAreaList)

onLoad((options) => {
  userInfo.value = userStore.userInfo
  dataObj.value.userId = userInfo.value.userId
  userServiceScopeList()
})

onShow(() => {})
</script>

<style lang="scss" scoped></style>
