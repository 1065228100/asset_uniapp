import { httpPost } from '@/utils/http'
import md5 from 'js-md5'

export function useLoginModel(userStore, codeInfos, accountInfos) {
  function userLoginSms() {
    uni.showLoading({
      title: '登录中...',
      mask: true,
      complete: async () => {
        try {
          const reqData = {
            phone: codeInfos.value.phone,
            client: 'WECHAT',
            platformType: 'ENGINEER',
            verifyCode: codeInfos.value.code,
          }
          const res = await httpPost('/drsp_operation/user/login/sms', reqData)
          uni.hideLoading()
          if (res?.code === 0) {
            const tokenValue =
              typeof res.data === 'string' ? res.data : (res.data as any).token || res.data
            userStore.setUserInfo({ token: tokenValue })
            await userStore.fetchUserInfo()
            uni.showToast({
              title: '登录成功',
              icon: 'success',
              duration: 1500,
              complete: () => {
                uni.switchTab({ url: '/pages/order/index' })
              },
            })
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  async function userLogin() {
    const reqData = {
      account: accountInfos.value.account,
      password: (md5 as any)(accountInfos.value.password),
      client: 'WECHAT',
      platformType: 'ENGINEER',
    }
    const res = await httpPost('/drsp_operation/user/login', reqData)

    if (res.code === 0 && res.data) {
      const tokenValue =
        typeof res.data === 'string' ? res.data : (res.data as any).token || res.data
      userStore.setUserInfo({ token: tokenValue })
      await userStore.fetchUserInfo()
      uni.setStorageSync('ACCOUNT', accountInfos.value.account)
      uni.setStorageSync('PASSWORD', accountInfos.value.password)
      uni.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500,
        complete: () => {
          uni.switchTab({ url: '/pages/order/index' })
        },
      })
    }
  }

  function userLoginWechat(code) {
    uni.showLoading({
      title: '登录中...',
      mask: true,
      complete: async () => {
        try {
          const reqData = { code, client: 'WECHAT', platformType: 'ENGINEER' }
          const res = await httpPost('/drsp_operation/user/login/wechat', reqData)
          uni.hideLoading()
          if (res?.code === 0) {
            const tokenValue =
              typeof res.data === 'string' ? res.data : (res.data as any).token || res.data
            userStore.setUserInfo({ token: tokenValue })
            await userStore.fetchUserInfo()
            uni.showToast({
              title: '登录成功',
              icon: 'success',
              duration: 1500,
              complete: () => {
                uni.switchTab({ url: '/pages/order/index' })
              },
            })
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  return { userLoginSms, userLogin, userLoginWechat }
}
