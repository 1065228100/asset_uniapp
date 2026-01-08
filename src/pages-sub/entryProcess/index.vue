<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '工程师入驻',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <scroll-view enable-flex scroll-y class="flex flex-col w-full h-full">
        <view class="flex flex-col w-full p-[32rpx] box-border">
          <TopStatus v-if="showStatus" class="mb-[20rpx]" :dataObj="userInfo"></TopStatus>
          <view class="flex flex-col w-full bg-[#fff] rounded-[20rpx] p-[30rpx] box-border">
            <view class="flex flex-row w-full mb-30rpx">
              <image class="w-40rpx h-40rpx shrink-0 mr-16rpx" :src="processIcon" />
              <text class="text-[#333] text-[32rpx] font-medium">工程师入驻流程</text>
            </view>
            <ListItem
              v-for="(item, index) in dataList"
              :key="index"
              :dataObj="item"
              :currentStep="currentStep"
              @onItemClick="onItemClick"
            ></ListItem>
          </view>
          <TipItem class="mt-[30rpx]"></TipItem>
        </view>
      </scroll-view>
    </view>
    <view
      class="flex shrink-0 flex-col-reverse w-full box-border"
      :class="[
        '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
        'pl-[32rpx]',
        'pr-[32rpx]',
      ]"
    >
      <CustomButton
        class="mb-[20rpx]"
        :title="btnTitle"
        @onClick="handleClick"
        :disabled="btnDisabled"
      ></CustomButton>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import ListItem from './components/listItem.vue'
import TipItem from './components/tipItem.vue'
import TopStatus from './components/topStatus.vue'
import CustomButton from '@/components/button/custom_button.vue'
import { usesEntryProcessViewModel } from './viewModel/entryProcessViewModel'
import { useUserStore } from '@/store/user'
import { Icons } from '@/utils/iconGroups'

const processIcon = Icons.mineIcons.processIcon
const userStore = useUserStore()

const state = reactive({
  dataList: [],
  currentStep: 1,
  userInfo: {} as any,
  onboardingObj: {} as any,
})
const { dataList, currentStep, userInfo, onboardingObj } = toRefs(state)
const { fetchUserInfo, handleClick } = usesEntryProcessViewModel(
  dataList,
  userStore,
  userInfo,
  currentStep,
  onboardingObj,
)

const btnDisabled = computed(() => {
  if (
    userInfo.value.verifiedFlag &&
    userInfo.value.serviceScopeFlag &&
    userInfo.value.techniqueFlag &&
    userInfo.value.noProofCrimeUploadFlag
  ) {
    return false
  }
  return true
})

const btnTitle = computed(() => {
  if (userInfo.value.userType === 'ENGINEER') {
    return '重新申请'
  }
  return '提交审核'
})
const showStatus = computed(() => {
  if (userInfo.value.userType === 'ENGINEER') {
    return true
  }
  return false
})
function onItemClick(obj) {
  const type = obj.type
  if (type === 'verifiedFlag') {
    uni.navigateTo({ url: '/pages-sub/realName/index' })
  } else if (type === 'noProofCrimeUploadFlag') {
    uni.navigateTo({ url: '/pages-sub/noCriminal/index' })
  } else if (type === 'serviceScopeFlag') {
    uni.navigateTo({ url: '/pages-sub/serviceAddress/serviceArea' })
  } else if (type === 'techniqueFlag') {
    uni.navigateTo({ url: '/pages-sub/skillCentre/index' })
  }
}

onShow(() => {
  userInfo.value = userStore.userInfo
  fetchUserInfo()
})
</script>

<style lang="scss" scoped></style>
