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
      <text class="text-[#1C1C1C] text-[44rpx] font-bold">提现密码设置</text>

      <PsdItem
        class="mt-[20rpx]"
        v-model="params.newPassword"
        placeholder="请输入提现密码"
        @change="newPasswordChange"
      ></PsdItem>
      <PsdItem
        v-model="params.judePassword"
        placeholder="请再次输入提现密码"
        @change="judePasswordChange"
      ></PsdItem>

      <text class="w-full pb-[10rpx] mt-[10rpx] text-[20rpx] text-[#ee0a24]">
        {{ errMsg }}
      </text>
      <view
        class="flex flex-1 flex-col-reverse w-full [padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]"
      >
        <CustomButton
          class="mb-[20rpx]"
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
import PsdItem from './components/psdItem.vue'
import CustomButton from '@/components/button/custom_button.vue'
import md5 from 'js-md5'
import { extractPasswordSalt } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'

const newRuleItem = reactive({ err: true })
const judeRuleItem = reactive({ err: true })
const params = reactive({ newPassword: '', judePassword: '' })
const errMsg = ref('')
const bizId = ref('')
const btnDisabled = computed(() => {
  return !(params.newPassword && params.judePassword)
})
function newPasswordChange(value) {
  params.newPassword = value
  if (params.judePassword.length > 0 && params.newPassword !== params.judePassword) {
    errMsg.value = '两次输入的密码不一致'
  } else {
    errMsg.value = ''
  }
}
function judePasswordChange(value) {
  params.judePassword = value
  if (params.newPassword.length > 0 && params.newPassword !== params.judePassword) {
    errMsg.value = '两次输入的密码不一致'
  } else {
    errMsg.value = ''
  }
}

const handleClick = async () => {
  if (params.newPassword !== params.judePassword) {
    errMsg.value = '两次输入的密码不一致'
    return
  }
  const newPassword = (md5 as any)(params.newPassword + extractPasswordSalt)
  uni.showLoading({
    title: '正在加载...',
    mask: true,
    complete: async () => {
      try {
        const res = await httpGet('/drsp_pay/api/password/setting', {
          password: newPassword,
          bizId: bizId.value,
        })
        uni.hideLoading()
        if (res?.code === 0) {
          uni.showToast({ title: '修改成功', icon: 'success', mask: true })
          setTimeout(() => {
            uni.navigateBack()
          }, 1400)
          return
        }
        uni.showToast({ title: '修改失败', icon: 'error', mask: true })
        setTimeout(() => {
          uni.navigateBack()
        }, 1400)
      } catch (error) {
        uni.navigateBack()
      } finally {
        uni.hideLoading()
      }
    },
  })
}

onLoad((options) => {
  bizId.value = options.bizId || ''
  const vm = getCurrentInstance()!.proxy as any
})
</script>

<style></style>
