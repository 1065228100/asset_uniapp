import { httpPost } from '@/utils/http'
import { singleUploadFiles } from '@/hooks/useUpload'

export function usesNoCriminalVIewModel(userStore, userInfo, noProofCrime, noProofCrimeLocal) {
  const { singleUpload } = singleUploadFiles()
  async function fetchUserInfo() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const data = await userStore.fetchUserInfo()
          userInfo.value = data
          noProofCrime.value = data.noProofCrime
          noProofCrimeLocal.value = ''
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  function onUploadClick() {
    uni.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      camera: 'front',
      success: (res) => {
        const list = res.tempFiles || []
        if (list.length > 0) {
          const item = list[0]
          noProofCrime.value = item.tempFilePath
          noProofCrimeLocal.value = item.tempFilePath
          console.log('noProofCrimeLocal: ', noProofCrimeLocal.value)
        }
      },
      fail: () => {},
    })
  }

  function onSubmit() {
    if (noProofCrimeLocal.value.length === 0) {
      uni.showToast({ title: '请上传无犯罪记录证明电子版', icon: 'none' })
      return
    }
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const noProofCrimeStr = await uploadPromise(noProofCrimeLocal.value)
          const res = await httpPost<any>('/drsp_operation/user/update_base_info', {
            noProofCrime: noProofCrimeStr,
          })
          uni.hideLoading()
          if (res?.code !== 0) {
            uni.showToast({ title: '提交失败', icon: 'none', mask: true })
            return
          }
          uni.showToast({
            title: '提交成功',
            icon: 'success',
            mask: true,
            complete: () => {
              setTimeout(() => {
                uni.navigateBack()
              }, 1000)
            },
          })
        } catch (error) {
        } finally {
          fetchUserInfo()
          uni.hideLoading()
        }
      },
    })
  }

  function uploadPromise(path: string): Promise<string> {
    return new Promise((resolve, reject) => {
      singleUpload(path, {
        success(url) {
          resolve(url || '')
        },
        fail(err) {
          const error = new Error(`上传图片失败: ${err}`)
          ;(error as any).originalError = err
          reject(error)
        },
      })
    })
  }

  return { fetchUserInfo, onUploadClick, onSubmit }
}
