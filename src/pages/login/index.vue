<!-- 使用 type="login" 属性设置登录页，其他页面不需要设置，默认为page；推荐使用json5，更强大，且允许注释 -->
<route lang="json5">
{
  type: 'page',
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '登录页',
  },
}
</route>
<template>
  <view class="login-page">
    <!-- 顶部背景区域 -->
    <view class="bg-area flex">
      <image class="bg-image" :src="loginBgPeople" mode="aspectFill"></image>
      <view class="pt-10 flex-3" :style="{ paddingTop: safeAreaInsets?.top + 'px' }">
        <image class="bg-logo" :src="logo" mode="aspectFit"></image>
        <view class="bg-welcome mt-2">欢迎使用</view>
        <view class="bg-title mt-1">资产管理系统</view>
      </view>
      <view class="bg-icon-box flex-2 flex justify-end">
        <image class="bg-icon" :src="loginBg" mode="aspectFit"></image>
      </view>
    </view>

    <!-- 表单区域 -->
    <view class="form-area">
      <uv-form ref="formRef" :model="params" :rules="rules">
        <FormInput
          ref="accountRef"
          v-model="params.account"
          prop="account"
          :maxlength="30"
          placeholder="请输入手机号/账号"
          inputAlign="left"
          label-position="top"
          labelWidth="0"
          y-padding="20rpx"
        />
        <FormInput
          ref="passwordRef"
          v-model="params.password"
          prop="password"
          placeholder="请输入密码"
          inputAlign="left"
          label-position="top"
          :show-password="true"
          labelWidth="0"
          @blur="blur"
          y-padding="20rpx"
        />
        <view class="actions flex justify-between items-center mb-10">
          <uv-checkbox-group v-model="isRemember">
            <uv-checkbox
              shape="square"
              name="true"
              :customStyle="{ color: '#303133', fontSize: '32rpx' }"
            >
              记住密码
            </uv-checkbox>
          </uv-checkbox-group>
          <!-- <text class="forget-btn" @click="goPage('/pages/forget/index')">忘记密码?</text> -->
        </view>

        <view class="px-0">
          <uv-button
            block
            shape="circle"
            type="primary"
            :custom-style="{ height: '88rpx' }"
            @click="onSubmit"
            :loading="loading"
          >
            登录
          </uv-button>
        </view>
      </uv-form>

      <view class="agreement flex items-center justify-center mt-6 px-4">
        <uv-checkbox-group customStyle="flex: none;" v-model="checkedAgreement">
          <uv-checkbox name="true" shape="circle" @change="checkedAgreementChange" />
        </uv-checkbox-group>
        <view class="ml-2 text-[28rpx]">
          我已阅读并同意
          <text class="link-text" @click="prewDoc(docUrl1, '免责协议')">免责协议</text>
          和
          <text class="link-text" @click="prewDoc(docUrl2, '个人信息保护声明')">
            个人信息保护声明
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import FormInput from '@/components/form/formInput.vue'
import { validAccount, validPassword } from '@/utils/validate'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
import { Icons } from '@/utils/iconGroups'
defineOptions({
  name: 'LoginPage',
})

const loginBgPeople = Icons.loginIcons.loginBgPeople
const loginBg = Icons.loginIcons.loginBg
const logo = Icons.loginIcons.logo

// 获取安全区域距离
const { safeAreaInsets } = uni.getWindowInfo()

const loading = ref(false)

// 表单引用
const accountRef = ref<InstanceType<typeof FormInput> | null>(null)
const passwordRef = ref<InstanceType<typeof FormInput> | null>(null)
const formRef = ref(null)

// 表单数据
const params = reactive({
  account: '',
  password: '',
})

// 验证规则
const rules = reactive({
  account: [
    { required: true, message: '请输入账号', trigger: ['blur', 'change'] },
    {
      validator: (rule: any, value: string, callback: (error?: Error) => void) => {
        if (validAccount(value)) {
          callback()
        } else {
          callback(new Error('账号仅限输入英文、数字、符号(_-@())，长度限制4-30个字符'))
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
    {
      validator: (rule: any, value: string, callback: (error?: Error) => void) => {
        if (validPassword(value)) {
          callback()
        } else {
          callback(new Error('密码必须包括英文字母、数字，长度限制8~30个字符'))
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
})

// 是否记住密码
const isRemember = ref([uni.getStorageSync('REPASSWORD') ? 'true' : ''])
console.log('isRemember', isRemember.value)
// console.log(
//   'checkedAgreement',
//   uni.getStorageSync('checkedAgreement'),
//   !!uni.getStorageSync('checkedAgreement'),
// )
// 是否同意协议
const checkedAgreement = ref([uni.getStorageSync('checkedAgreement') ? 'true' : ''])

const docUrl1 = ref('https://drsp-operation.imyxg.com/DRSP数字化服务资源共享平台免责协议.docx')
const docUrl2 = ref(
  'https://drsp-operation.imyxg.com/DRSP数字化服务资源共享平台个人信息保护声明.docx',
)
const prewDoc = (url: string, title: string) => {
  // console.log('prewDoc', url, title, `${uni.env.USER_DATA_PATH}/${title}.docx`)
  uni.downloadFile({
    url,
    filePath: `${uni.env.USER_DATA_PATH}/${title}.docx`,
    success: function (res) {
      // console.log('下载文档成功', res)
      const filePath = res.filePath
      uni.openDocument({
        filePath,
        fileType: 'docx',
        // showMenu: true,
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

// 监听记住密码变化
watch(
  () => isRemember.value,
  (val) => {
    console.log('isRemember', val)
    uni.setStorageSync('REPASSWORD', val.includes('true') ? '1' : '')
  },
)

// 页面加载
onLoad(() => {
  console.log('onLoad222333')
  // 恢复记住的密码
  if (isRemember.value.includes('true')) {
    params.account = uni.getStorageSync('ACCOUNT') || ''
    params.password = uni.getStorageSync('PASSWORD') || ''
  }
  // 获取缓存的登录参数
  const cachedParams = uni.getStorageSync('loginParams')
  if (cachedParams) {
    try {
      const savedParams = JSON.parse(cachedParams)
      params.account = savedParams.account || params.account
      params.password = savedParams.password || params.password
      uni.removeStorageSync('loginParams')
    } catch (error) {
      console.error('解析缓存登录参数失败', error)
    }
  }
})

// 登录提交
const onSubmit = async () => {
  console.log('onSubmit', checkedAgreement.value)
  if (!checkedAgreement.value.includes('true')) {
    uni.showToast({
      title: '请阅读并同意免责协议和个人信息保护声明',
      icon: 'none',
    })
    return
  }
  console.log('onSubmit2')
  // try {
  // // 确保输入框失去焦点
  // if (passwordRef.value) {
  //   passwordRef.value.field?.blur?.()
  // }
  // if (accountRef.value) {
  //   accountRef.value.field?.blur?.()
  // }
  console.log('this.$refs.formRef', formRef.value.validate)
  // 使用uv-form进行表单验证
  const valid = await formRef.value.validate()

  console.log('onSubmit3', valid)
  if (!valid) {
    uni.hideLoading()
    console.log('表单验证失败:', valid)
    return
  }
  console.log('onSubmit4')

  // 在登录时获取用户状态
  const userStore = useUserStore()

  // 调用登录
  loading.value = true
  uni.showLoading({ title: '登录中...', mask: true })
  try {
    const res = await userStore.login(params)
    console.log('onSubmit5', res)
    if (res.code !== 0) {
      return
    }
    // 登录成功后获取用户详细信息
    await userStore.fetchUserInfo()
    console.log('onSubmit6', userStore.userInfo)

    // 保存用户名密码
    if (isRemember.value.includes('true')) {
      uni.setStorageSync('ACCOUNT', params.account)
      uni.setStorageSync('PASSWORD', params.password)
    }

    uni.hideLoading()
    uni.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500,
    })

    setTimeout(() => {
      uni.switchTab({ url: '/pages/order/index' })
    }, 1500)
  } catch (error: any) {
    uni.hideLoading()
    uni.showToast({
      title: error?.msg || '登录失败，请重试',
      icon: 'none',
    })
  } finally {
    loading.value = false
  }
}

// 页面跳转
const goPage = (url: string) => {
  // 保存当前填写的内容
  uni.setStorageSync('loginParams', JSON.stringify(params))
  uni.navigateTo({ url })
}

// 解决输入框失焦后页面不回弹问题
const blur = () => {
  setTimeout(() => {
    // window可能不存在
    window?.scrollTo?.(0, 0)
  }, 500)
}

// 协议勾选变化
const checkedAgreementChange = (val: any) => {
  console.log('checkedAgreementChange', val)
  uni.setStorageSync('checkedAgreement', val ? '1' : '')
}
</script>

<style lang="scss">
.login-page {
  position: relative;
  min-height: 100vh;
  background-color: #fff;
}

.bg-area {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  height: 400rpx;
  padding-left: 40rpx;

  .bg-image {
    position: absolute;
    top: 0;
    left: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
  }

  .flex-3 {
    flex: 5;
  }

  .flex-2 {
    flex: 2;
  }

  .bg-logo {
    width: 60rpx;
    height: 60rpx;
  }

  .bg-welcome {
    font-size: 48rpx;
    font-weight: 500;
    line-height: 64rpx;
    color: #ffffff;
  }

  .bg-title {
    font-size: 32rpx;
    font-weight: 400;
    line-height: 45rpx;
    color: #ffffff;
  }

  .bg-icon-box {
    width: 100rpx;
  }

  .bg-icon {
    width: 100%;
    // height: 200rpx;
  }
}

.form-area {
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100vh - 400rpx);
  padding: 40rpx 40rpx 0 40rpx;
  margin-top: -40rpx;
  background: #ffffff;
  border-radius: 40rpx 40rpx 0 0;

  .actions {
    margin-top: 20rpx;
    margin-bottom: 60rpx;

    .forget-btn {
      font-size: 28rpx;
      color: var(--uv-color-primary, #4d80f0);
    }
  }

  .agreement {
    padding: 20rpx 0;
    margin-top: 40rpx;

    .link-text {
      color: var(--uv-color-primary, #4d80f0);
    }
  }
}
</style>
