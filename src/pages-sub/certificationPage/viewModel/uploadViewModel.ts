import { httpPost } from '@/utils/http'
import { singleUploadFiles } from '@/hooks/useUpload'
export function usesUploadViewModel(dataObj) {
  const { singleUpload } = singleUploadFiles()
  function obverseSideClick() {
    uni.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      camera: 'front',
      success: (res) => {
        const list = res.tempFiles || []
        const obverseSide = dataObj.value.exampleObj.obverseSide || {}
        if (list.length > 0) {
          const item = list[0]
          obverseSide.isLocal = true
          obverseSide.engineerImgUrl = item.tempFilePath
        }
      },
      fail: () => {},
    })
  }

  function reverseSideClick() {
    uni.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      camera: 'front',
      success: (res) => {
        const list = res.tempFiles || []
        const reverseSide = dataObj.value.exampleObj.reverseSide || {}
        if (list.length > 0) {
          const item = list[0]
          reverseSide.isLocal = true
          reverseSide.engineerImgUrl = item.tempFilePath
        }
      },
      fail: () => {},
    })
  }
  //   function techniqueCertEngineerList() {
  //     uni.showLoading({
  //       title: '加载数据...',
  //       mask: true,
  //       complete: async () => {
  //         try {
  //           const res = await httpPost<any>('/drsp_operation/technique/cert/engineer/list')
  //           uni.hideLoading()
  //           //   if (res?.code !== 0) {
  //           //     return
  //           //   }
  //           //   dataList.value = res.data || []
  //         } catch (error) {
  //         } finally {
  //           uni.hideLoading()
  //         }
  //       },
  //     })
  //   }

  async function onSubmit() {
    const obverseSide = dataObj.value.exampleObj.obverseSide || {}
    const reverseSide = dataObj.value.exampleObj.reverseSide || {}
    if (!obverseSide.isLocal && !obverseSide.engineerImgUrl) {
      uni.showToast({ title: '请上传正面图片', icon: 'none' })
      return
    }
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          let obverseSideImgUrl = obverseSide.engineerImgUrl
          if (obverseSide.isLocal) {
            obverseSideImgUrl = await uploadPromise(obverseSide.engineerImgUrl)
          }
          let reverseSideImgUrl = reverseSide.engineerImgUrl
          if (reverseSide.isLocal) {
            reverseSideImgUrl = await uploadPromise(reverseSide.engineerImgUrl)
          }
          const res = await httpPost<any>('/drsp_operation/technique/cert/engineer/submit', {
            certId: dataObj.value.certId,
            obverseSideImgUrl,
            reverseSideImgUrl,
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

  return { obverseSideClick, reverseSideClick, onSubmit }
}
