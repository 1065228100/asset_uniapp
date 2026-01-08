import { BatchUploadService } from '@/hooks/batchUpload'
import { httpPost } from '@/utils/http'

interface IdentityCardUploadCallbacks {
  success(data: any): void
  fail(err: any): void
}
export function useRealName(frontUrl, backUrl) {
  const uploader = new BatchUploadService()
  async function verificationInfos(callbacks: IdentityCardUploadCallbacks) {
    try {
      const urls = await uploader.batchUploadPromise([backUrl.value, frontUrl.value], '正在上传...')
      console.log('urls', urls)
      const data = {
        backUrl: urls[0],
        frontUrl: urls[1],
      }
      verificationIdCard(data, callbacks)
    } catch (err) {
      console.error('上传过程中出错', err)
      callbacks.fail(err)
      // 这里可以抛出或在页面提示
      throw err
    }
  }

  async function verificationIdCard(obj, callbacks: IdentityCardUploadCallbacks) {
    uni.showLoading({
      title: '正在识别用户信息...',
      mask: true,
      complete: async () => {
        try {
          const url = '/drsp_operation/verification/id_card/ocr'
          const params = {
            backPicture: obj.backUrl,
            frontPicture: obj.frontUrl,
          }
          const res = await httpPost<any>(url, params)
          // 测试不校验是否是真实身份证
          // if (res?.code === 0) {
          //   const param = {
          //     backUrl: obj.backUrl,
          //     frontUrl: obj.frontUrl,
          //     name: res?.data?.name || '',
          //     number: res?.data?.number || '',
          //     bizId: res?.data?.bizId,
          //   }
          //   callbacks.success(param)
          // } else {
          //   callbacks.fail(res.msg)
          // }

          if (res?.code === 0 && res?.data?.status === 1) {
            const param = {
              backUrl: obj.backUrl,
              frontUrl: obj.frontUrl,
              name: res?.data?.name || '',
              number: res?.data?.number || '',
              bizId: res?.data?.bizId,
            }
            callbacks.success(param)
          } else {
            callbacks.fail(res.msg)
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  async function verificationLivePersonAudit(bizId, verifyToken) {
    uni.showLoading({
      title: '正在验证信息...',
      mask: true,
      complete: async () => {
        try {
          const url = '/drsp_operation/verification/live_person/audit'
          const res = await httpPost(url, { bizId, token: verifyToken })
          uni.hideLoading()
          if (res?.code !== 0) {
            uni.showToast({ title: '验证失败', icon: 'error', mask: true })
            return
          }
          uni.showToast({ title: '认证成功', icon: 'success', mask: true })
          setTimeout(() => {
            uni.navigateBack()
          }, 200)
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  return { verificationInfos, verificationLivePersonAudit }
}
