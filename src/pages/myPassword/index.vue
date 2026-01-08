<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
  },
}
</route>

<template>
  <view class="app-container flex flex-col h-full w-full bg-[#ffffff]">
    <view class="flex flex-col w-full flex-1 box-border p-[60rpx] bg-[#ffffff]">
      <text class="text-[#1C1C1C] text-[44rpx] font-bold">修改密码</text>
      <text class="text-[#A2A2A2] text-[26rpx] mt-[12rpx]">
        通过旧密码设置新密码，
        <text class="text-[#0366FF] text-[26rpx]">
          密码必须包括英文字母、数字，长度限制8~30个字符
        </text>
      </text>
      <PsdInput
        class="mt-[20rpx]"
        v-model="params.oldPassword"
        placeholder="请输入旧密码"
        :ruleItem="oldRuleItem"
        @textChange="textChange"
        @verificationEvent="oldVerificationEvent"
      ></PsdInput>
      <PsdInput
        v-model="params.newPassword"
        placeholder="请输入新密码"
        :ruleItem="newRuleItem"
        @textChange="textChange"
        @verificationEvent="newVerificationEvent"
      ></PsdInput>
      <PsdInput
        v-model="params.judePassword"
        placeholder="请再次输入新密码"
        @textChange="textChange"
        @verificationEvent="judeVerificationEvent"
      ></PsdInput>
      <text class="w-full pb-[10rpx] mt-[10rpx] text-[20rpx] text-[#ee0a24]">
        {{ errMsg }}
      </text>
      <view
        class="flex flex-1 flex-col-reverse w-full [padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]"
      >
        <CustomButton
          class="mb-[60rpx]"
          title="确定"
          @onClick="handleClick"
          :disabled="btnDisabled"
        ></CustomButton>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed } from 'vue'
import PsdInput from '@/components/input/psdInput.vue'
import CustomButton from '@/components/button/custom_button.vue'
import md5 from 'js-md5'
import { httpPost } from '@/utils/http'
const oldRuleItem = reactive({ err: true })
const newRuleItem = reactive({ err: true })
const judeRuleItem = reactive({ err: true })
const params = reactive({ oldPassword: '', newPassword: '', judePassword: '' })
const errMsg = ref('')
const btnDisabled = computed(() => {
  return !(params.oldPassword && params.newPassword && params.judePassword)
})
const textChange = (e) => {
  errMsg.value = ''
}
const oldVerificationEvent = (e) => {
  oldRuleItem.err = e.err
}
const newVerificationEvent = (e) => {
  newRuleItem.err = e.err
}
const judeVerificationEvent = (e) => {
  judeRuleItem.err = e.err
}
const handleClick = async () => {
  console.log(oldRuleItem)
  console.log(newRuleItem)
  console.log(judeRuleItem)
  if (oldRuleItem.err || newRuleItem.err || judeRuleItem.err) {
    return
  }
  if (params.newPassword !== params.judePassword) {
    errMsg.value = '两次输入的密码不一致'
    return
  }
  const reqData = {
    oldPassword: (md5 as any)(params.oldPassword),
    newPassword: (md5 as any)(params.newPassword),
  }
  uni.showLoading({
    title: '正在修改...',
    mask: true,
    complete: async () => {
      try {
        const res = await httpPost('/drsp_operation/user/modify_password', reqData)
        uni.hideLoading()
        if (res?.code === 0) {
          uni.showToast({ title: '修改成功', icon: 'none' })
          uni.setStorageSync('PASSWORD', params.newPassword)
          uni.navigateBack()
          return
        }
        uni.showToast({ title: '修改失败', icon: 'none' })
      } catch (error) {
      } finally {
        uni.hideLoading()
      }
    },
  })
}
</script>

<style></style>
