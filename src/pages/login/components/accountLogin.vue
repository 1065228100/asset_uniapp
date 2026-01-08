<template>
  <view class="flex flex-col w-full">
    <AccountInput
      :placeholder="'请输入账号'"
      v-model="accountInfos.account"
      @textChange="accountChange"
    ></AccountInput>
    <PsdInput
      class="w-full"
      v-model="accountInfos.password"
      @textChange="psdChange"
      @verificationEvent="verificationPassword"
    ></PsdInput>
    <view class="text-[28rpx] text-transparent mt-20rpx">未注册手机号验证后自动创建工程师账号</view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import AccountInput from '@/components/input/accountInput.vue'
import PsdInput from '@/components/input/psdInput.vue'

export default defineComponent({
  name: 'AccountLogin',
  components: { AccountInput, PsdInput },

  setup(props, { emit }) {
    const state = reactive({
      inputValue: '',
      codeBtn: '获取验证码',
      isGetCode: false,
      isValid: true,
      accountInfos: { account: '', accountError: true, password: '', passwordError: true },
    })

    const { inputValue, codeBtn, isGetCode, isValid, accountInfos } = toRefs(state)

    function verificationPassword(val) {
      accountInfos.value.passwordError = val.err
    }

    function accountChange(val) {
      // accountInfos.value.account = val
      emit('accountInfosChange', accountInfos.value)
    }

    function psdChange(val) {
      // accountInfos.value.password = val
      emit('accountInfosChange', accountInfos.value)
    }

    onMounted(() => {
      accountInfos.value.account = uni.getStorageSync('ACCOUNT') || ''
      accountInfos.value.accountError = false
      accountInfos.value.password = uni.getStorageSync('PASSWORD') || ''
      accountInfos.value.passwordError = false
      emit('accountInfosChange', accountInfos.value)
    })
    return { accountInfos, accountChange, verificationPassword, psdChange }
  },
})
</script>

<style lang="scss" scoped></style>
