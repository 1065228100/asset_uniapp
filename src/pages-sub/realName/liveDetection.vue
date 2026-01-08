<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '人脸检测',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full bg-[#ffffff]">
    <web-view
      v-if="webUrl.length > 0"
      class="w-full h-full bg-[#ffffff]"
      :src="webUrl"
      @message="message"
    />
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive } from 'vue'

const webUrl = computed(() => {
  const res = uni.getAccountInfoSync()
  const { envVersion } = res.miniProgram
  let webUrl = ''
  switch (envVersion) {
    case 'release':
      webUrl = 'https://drsp-wechat.imyxg.com/#/miniProgram'
      break
    default:
      webUrl = 'https://tdrsp-wechat.imyxg.com/#/miniProgram'
  }
  return webUrl
})

const state = reactive({ bizId: '', eventChannel: null })
const { bizId, eventChannel } = toRefs(state)

function message(e) {
  const detail = e.detail || []
  let verifyToken = ''
  let fail = true
  let error = null
  const detailData = detail.data || []
  if (detailData.length > 0) {
    const item = detailData[0]
    fail = item.fail
    verifyToken = item.verifyToken || ''
    error = item.error
  }
  eventChannel.value.emit('liveDetectionVerifyData', { verifyData: { verifyToken, fail, error } })
}

onLoad((options) => {
  bizId.value = options.bizId || ''
  const vm = getCurrentInstance()!.proxy as any
  eventChannel.value = vm.getOpenerEventChannel()
})
</script>

<style lang="scss" scoped></style>
