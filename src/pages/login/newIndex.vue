<route lang="json5">
{
  type: 'page',
  unNeedLogin: true,
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '登录',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full relative">
    <PageBg class="absolute z-0 w-full h-full" />
    <view class="z-1 flex flex-col w-full h-full">
      <view
        class="mt-420rpx bg-[#ffffff] flex flex-col w-full flex-1 rounded-[32px_32px_0px_0px] p-[60rpx_60rpx_0rpx_60rpx] box-border"
      >
        <LoginType :loginType="loginType" @click="onLoginTypeClick" />
        <CodeLogin v-show="loginType === 'phone'" @codeInfosChange="codeInfosChange" />
        <AccountLogin v-show="loginType === 'account'" @accountInfosChange="accountInfosChange" />

        <view class="flex w-full h-[100rpx] mt-[80rpx] shrink-0">
          <CustomButton class="w-full h-full" :title="'登录'" @click="onLoginClick"></CustomButton>
        </view>
        <view class="flex flex-row w-full h-[100rpx] justify-center shrink-0 items-center">
          <view class="flex-1 h-[2rpx] bg-[#EFEFEF]"></view>
          <view class="shrink-0 m-[0_16rpx_0_16rpx] text-[#999999] text-[28rpx]">或</view>
          <view class="flex-1 h-[2rpx] bg-[#EFEFEF]"></view>
        </view>
        <view class="flex flex-col w-full h-[100rpx] justify-center shrink-0 items-center">
          <button
            type="primary"
            :plain="true"
            size="mini"
            open-type="getPhoneNumber"
            @getphonenumber="getPhoneNumber"
          >
            <view class="flex flex-row items-center h-full p-[10rpx_0rpx_10rpx_0rpx] box-border">
              <!-- <image class="w-60rpx h-60rpx" :src="weChat" /> -->
              <text>手机号快捷登录</text>
            </view>
          </button>
        </view>
        <view
          class="flex-1 flex flex-col-reverse"
          :class="[
            '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
          ]"
        >
          <view class="flex items-center justify-center mt-30rpx mb-30rpx">
            <uv-checkbox-group customStyle="flex: none;" v-model="checkedAgreement">
              <uv-checkbox name="true" shape="circle" @change="checkedAgreementChange" />
            </uv-checkbox-group>
            <view class="ml-2 text-[28rpx] text-[#999999]">
              我已阅读并同意
              <text class="text-[#1770ff]" @click="prewDoc(docUrl1, '免责协议')">免责协议</text>
              和
              <text class="text-[#1770ff]" @click="prewDoc(docUrl2, '个人信息保护声明')">
                个人信息保护声明
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import PageBg from './components/pageBg.vue'
import LoginType from './components/loginType.vue'
import CodeLogin from './components/codeLogin.vue'
import AccountLogin from './components/accountLogin.vue'
import CustomButton from '@/components/button/custom_button.vue'
import { Icons } from '@/utils/iconGroups'
import { useUserStore } from '@/store/user'
import { useLoginModel } from './viewModel/loginModel'
import md5 from 'js-md5'

const checkedAgreement = ref([uni.getStorageSync('checkedAgreement') ? 'true' : ''])
const docUrl1 = ref('https://drsp-operation.imyxg.com/DRSP数字化服务资源共享平台免责协议.docx')
const docUrl2 = ref(
  'https://drsp-operation.imyxg.com/DRSP数字化服务资源共享平台个人信息保护声明.docx',
)

const weChat = Icons.loginIcons.weChat
const userStore = useUserStore()

const state = reactive({
  loginType: 'account',
  codeInfos: { phone: '', phoneError: true, code: '', codeError: true },
  accountInfos: { account: '', accountError: true, password: '', passwordError: true },
})
const { loginType, codeInfos, accountInfos } = toRefs(state)

const { userLoginSms, userLogin, userLoginWechat } = useLoginModel(
  userStore,
  codeInfos,
  accountInfos,
)

const onLoginTypeClick = (type) => {
  loginType.value = type
  uni.setStorageSync('LOGIN_TYPE', loginType.value)
}

// 协议勾选变化
const checkedAgreementChange = (val: any) => {
  uni.setStorageSync('checkedAgreement', val ? '1' : '')
}

const prewDoc = (url: string, title: string) => {
  uni.downloadFile({
    url,
    success: function (res) {
      const filePath = res.tempFilePath
      uni.openDocument({
        filePath,
        fileType: 'docx',
        success: function (res) {
          console.log('打开文档成功')
        },
        fail: function (err) {
          console.log('打开文档失败', err)
        },
      })
    },
    fail: function (err) {
      console.log('下载文档失败', err)
    },
  })
}

function codeInfosChange(obj) {
  codeInfos.value = obj
}

function accountInfosChange(obj) {
  accountInfos.value = obj
}
function onLoginClick() {
  if (!checkedAgreement.value.includes('true')) {
    uni.showToast({ title: '请阅读并同意免责协议和个人信息保护声明', icon: 'none' })
    return
  }
  if (loginType.value === 'phone') {
    if (!codeInfos.value.phone) {
      console.log('请输入手机号：', codeInfos.value)
      uni.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (codeInfos.value.phone.length > 0 && codeInfos.value.phoneError) {
      uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!codeInfos.value.code) {
      uni.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    userLoginSms()
    return
  }

  if (loginType.value === 'account') {
    if (!accountInfos.value.account) {
      uni.showToast({ title: '请输入账号', icon: 'none' })
      return
    }
    if (!accountInfos.value.password) {
      uni.showToast({ title: '请输入密码', icon: 'none' })
      return
    }
    if (!accountInfos.value.password && accountInfos.value.passwordError) {
      uni.showToast({ title: '密码必须包括英文字母、数字，长度限制8~30个字符', icon: 'none' })
      return
    }
    userLogin()
  }
}

function getPhoneNumber(e) {
  if (e.detail.errMsg === 'getPhoneNumber:ok') {
    if (!checkedAgreement.value.includes('true')) {
      uni.showToast({ title: '请阅读并同意免责协议和个人信息保护声明', icon: 'none' })
      return
    }
    const code = e.detail.code || ''
    if (code.length === 0) {
      uni.showToast({ title: '获取手机号失败', icon: 'none' })
      return
    }
    userLoginWechat(code)
  } else {
    uni.showToast({ title: '用户拒绝授权', icon: 'none' })
  }
}

onShow(() => {
  loginType.value = uni.getStorageSync('LOGIN_TYPE') || 'account'
})
</script>

<style lang="scss" scoped></style>
