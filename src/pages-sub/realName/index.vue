<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '实名认证',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full bg-[#ffffff]">
      <FirstStep v-if="step === 'first'" @change="firstActiveChange"></FirstStep>
      <SecondStep v-if="step === 'second'"></SecondStep>
      <ThirdStep
        v-if="step === 'third'"
        ref="thirdStep"
        :error="validationError"
        @dataChange="picChange"
      ></ThirdStep>
    </view>
    <BottomButton :title="btnTitle" :disabled="btnDisabled" @click="onHandleClick"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import FirstStep from '@/pages-sub/realName/components/firstStep.vue'
import SecondStep from '@/pages-sub/realName/components/secondStep.vue'
import ThirdStep from '@/pages-sub/realName/components/thirdStep.vue'
import BottomButton from '@/components/button/bottom_button.vue'

import { useRealName } from '@/pages-sub/realName/viewModel/realName'

const state = reactive({
  thirdStep: null,

  step: 'first',
  firstActive: false,
  validationError: false,
  frontUrl: '',
  backUrl: '',
  bizId: '',
})

const { thirdStep, step, firstActive, validationError, frontUrl, backUrl, bizId } = toRefs(state)

const { verificationInfos, verificationLivePersonAudit } = useRealName(frontUrl, backUrl)
function firstActiveChange(val) {
  state.firstActive = val
}
const btnDisabled = computed(() => {
  if (step.value === 'first') {
    return !firstActive.value
  }
  return false
})

const btnTitle = computed(() => {
  if (step.value === 'first') {
    return '开始认证'
  }
  if (step.value === 'second') {
    return '同意'
  }
  if (step.value === 'third') {
    if (validationError.value) {
      return '重新拍照'
    }
    return '去人脸认证'
  }
  return '开始认证'
})
function picChange(obj) {
  backUrl.value = obj.backUrl
  frontUrl.value = obj.frontUrl
  validationError.value = false
}
function onHandleClick() {
  if (step.value === 'first') {
    state.step = 'second'
    uni.setNavigationBarTitle({ title: '授权声明' })
    return
  }
  if (step.value === 'second') {
    state.step = 'third'
    uni.setNavigationBarTitle({ title: '人脸认证' })
    return
  }
  if (step.value === 'third') {
    if (backUrl.value.length === 0) {
      uni.showToast({ title: '请上传身份证人像面', icon: 'none' })
      return
    }
    if (frontUrl.value.length === 0) {
      uni.showToast({ title: '请上传身份证国徽面', icon: 'none' })
      return
    }
    if (validationError.value) {
      thirdStep.value.cleanPic()
      return
    }
    if (bizId.value.length > 0) {
      goToPage()
      return
    }
    verificationInfos({
      success: (data) => {
        validationError.value = false
        bizId.value = data.bizId
        goToPage()
      },
      fail: () => {
        validationError.value = true
      },
    })
  }
}
function goToPage() {
  const query = `bizId=${bizId.value}`
  const pagePath = `/pages-sub/realName/liveDetection?${query}`
  uni.navigateTo({
    url: pagePath,
    success: (res) => {
      res.eventChannel.on('liveDetectionVerifyData', (data) => {
        const verifyData = data.verifyData
        const { verifyToken, fail } = verifyData
        if (!fail) {
          verificationLivePersonAudit(bizId.value, verifyToken)
        } else {
          uni.showToast({ title: '人脸检测失败', icon: 'error' })
        }
      })
    },
  })
}
</script>

<style lang="scss" scoped></style>
