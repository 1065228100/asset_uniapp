import { httpGet, httpPost } from '@/utils/http'

export function useMyViewModel(userStore, userInfo, accountInfo, validate) {
  async function fetchUserInfo() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const data = await userStore.fetchUserInfo()
          userInfo.value = data
          if (userInfo.value.verified) {
            apiPayRecordAccountInfo()
            apiPasswordSettingValidate()
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  async function onBindWeChat() {
    if (userInfo.value.bindWeChatWa) {
      uni.showModal({
        title: '提示',
        content: '已绑定微信，是否解绑？',
        success: function (res) {
          if (res.confirm) {
            wechatWaUnbindClick()
          }
        },
      })
      return
    }
    uni.showModal({
      title: '提示',
      content: '是否确认绑定当前微信？',
      success: async function (res) {
        if (res.confirm) {
          try {
            const resWx = await uni.login()
            const errMsg = resWx.errMsg || ''
            if (errMsg === 'login:ok') {
              const code = resWx.code
              const res = await httpPost<any>('/drsp_operation/wechat/wa/user_info', { code })
              if (res?.code === 0) {
                uni.showToast({
                  title: '绑定成功',
                  icon: 'success',
                  mask: true,
                  complete: () => {
                    setTimeout(() => {
                      fetchUserInfo()
                    }, 1000)
                  },
                })
              }
              return
            }
            uni.showToast({ title: '绑定失败', icon: 'error', mask: true })
          } catch (error) {}
        }
      },
    })
  }

  async function wechatWaUnbindClick() {
    if (!userInfo.value.verified) {
      uni.showModal({
        title: '提示',
        content: '未进行实名认证，请确定实名认证',
        success: function (res) {
          if (res.confirm) {
            uni.navigateTo({ url: '/pages-sub/realName/index' })
          }
        },
      })
      return
    }
    const pagePath = `/pages-sub/realName/liveDetection`
    uni.navigateTo({
      url: pagePath,
      success: (res) => {
        res.eventChannel.on('liveDetectionVerifyData', (data) => {
          const verifyData = data.verifyData
          const { verifyToken, fail } = verifyData
          if (!fail) {
            wechatWaUnbind(verifyToken)
          } else {
            uni.showToast({ title: '人脸检测失败', icon: 'error' })
          }
        })
      },
    })
  }

  async function wechatWaUnbind(verifyToken) {
    uni.showLoading({
      title: '正在验证...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/verification/start')
          if (res?.code === 0) {
            const bizId = res.data.bizId
            const res1 = await httpPost<any>('/drsp_operation/verification/verify', {
              bizId,
              token: verifyToken,
            })
            const status = res1.data.status
            if (status === 1) {
              const query = `bizId=${bizId}`
              const res2 = await httpGet<any>(`/drsp_operation/wechat/wa/unbind?${query}`)
              if (res2.code === 0) {
                uni.showToast({ title: '解绑成功', icon: 'success', mask: true })
                setTimeout(() => {
                  fetchUserInfo()
                }, 1000)
              } else {
                uni.showToast({ title: '解绑失败', icon: 'error', mask: true })
              }
              return
            }
            const msg = res1.data.msg || '验证失败'
            uni.showToast({ title: msg, icon: 'error', mask: true })
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  async function apiPayRecordAccountInfo() {
    const res = await httpGet<any>('/drsp_pay/api/pay/record/account/info')
    if (res?.code === 0) {
      accountInfo.value = res.data || {}
    }
  }

  async function apiPasswordSettingValidate() {
    const res = await httpGet<any>('/drsp_pay/api/password/setting/validate')
    if (res?.code === 0) {
      validate.value = res.data || false
    }
  }

  // 提现密码设置
  function onWithdrawalPasswordSettings() {
    if (!userInfo.value.verified) {
      uni.showModal({
        title: '提示',
        content: '未进行实名认证，请确定实名认证',
        success: function (res) {
          if (res.confirm) {
            uni.navigateTo({ url: '/pages-sub/realName/index' })
          }
        },
      })
      return
    }
    const pagePath = `/pages-sub/realName/liveDetection`
    uni.navigateTo({
      url: pagePath,
      success: (res) => {
        res.eventChannel.on('liveDetectionVerifyData', (data) => {
          const verifyData = data.verifyData
          const { verifyToken, fail } = verifyData
          if (!fail) {
            verificationStart(verifyToken)
          } else {
            uni.showToast({ title: '人脸检测失败', icon: 'error' })
          }
        })
      },
    })
  }
  async function verificationStart(verifyToken) {
    uni.showLoading({
      title: '正在验证...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/verification/start')
          if (res?.code === 0) {
            const bizId = res.data.bizId
            const res1 = await httpPost<any>('/drsp_operation/verification/verify', {
              bizId,
              token: verifyToken,
            })
            const status = res1.data.status
            if (status === 1) {
              const query = `bizId=${bizId}`
              uni.navigateTo({ url: `/pages-sub/withdrawalPasswordSettings/index?${query}` })
            }
            const msg = res1.data.msg || '验证失败'
            uni.showToast({ title: msg, icon: 'error', mask: true })
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  return { fetchUserInfo, onBindWeChat, apiPayRecordAccountInfo, onWithdrawalPasswordSettings }
}
