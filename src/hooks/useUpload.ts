// TODO: 别忘加更改环境变量的 VITE_UPLOAD_BASEURL 地址。
import { getEnvBaseUploadUrl, getUploadAvatarUrl, getUploadSingleUrl } from '@/utils'
import { useUserStore } from '@/store'

const VITE_UPLOAD_BASEURL = `${getEnvBaseUploadUrl()}`

const VITE_UPLOAD_BASEURL_AVATAR = `${getUploadAvatarUrl()}`

const VITE_UPLOAD_BASEURL_SINGLE = `${getUploadSingleUrl()}`

/**
 * useUpload 是一个定制化的请求钩子，用于处理上传图片。
 * @param formData 额外传递给后台的数据，如{name: '菲鸽'}。
 * @returns 返回一个对象{loading, error, data, run}，包含请求的加载状态、错误信息、响应数据和手动触发请求的函数。
 */
export default function useUpload<T = string>(formData: Record<string, any> = {}) {
  const loading = ref(false)
  const error = ref(false)
  const data = ref<T>()
  const run = () => {
    // #ifdef MP-WEIXIN
    // 微信小程序从基础库 2.21.0 开始， wx.chooseImage 停止维护，请使用 uni.chooseMedia 代替。
    // 微信小程序在2023年10月17日之后，使用本API需要配置隐私协议
    uni.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        console.log('选择图片成功，返回数据：', res)
        loading.value = true
        const tempFilePath = res.tempFiles[0].tempFilePath
        uploadFile<T>({ tempFilePath, formData, data, error, loading })
      },
      fail: (err) => {
        console.error('uni.chooseMedia err->', err)
        error.value = true
      },
    })
    // #endif
    // #ifndef MP-WEIXIN
    uni.chooseImage({
      count: 1,
      success: (res) => {
        console.log('选择图片成功，返回数据：', res)
        loading.value = true
        const tempFilePath = res.tempFilePaths[0]
        uploadFile<T>({ tempFilePath, formData, data, error, loading })
      },
      fail: (err) => {
        console.error('uni.chooseImage err->', err)
        error.value = true
      },
    })
    // #endif
  }

  return { loading, error, data, run }
}

function uploadFile<T>({ tempFilePath, formData, data, error, loading }) {
  // 在函数内部获取用户信息
  const userStore = useUserStore()
  const userInfo = userStore.userInfo
  const { token, tenantId } = userInfo

  uni.showLoading({
    title: '图片上传中...',
  })
  uni.uploadFile({
    url: VITE_UPLOAD_BASEURL,
    filePath: tempFilePath,
    name: 'file',
    formData,
    header: {
      'Tenant-Id': tenantId,
      Token: token,
    },
    success: (uploadFileRes) => {
      // data.value = uploadFileRes.data as T
      // 将双引号替换为单引号后再解析
      const processedStr = uploadFileRes.data.replace(/^"/, "'").replace(/"$/, "'")
      const res = JSON.parse(processedStr)
      // res.url = tempFilePath
      data.value = res

      console.log('上传成功，返回数据：', data.value)
    },
    fail: (err) => {
      console.log('上传失败，返回数据：', err)
      console.error('uni.uploadFile err->', err)
      error.value = true
    },
    complete: () => {
      console.log('上传完成')
      loading.value = false
      uni.hideLoading()
    },
  })
}

export function useAvatarUpload() {
  const loading = ref(false)
  const error = ref<any>(null)
  const avatarUrl = ref<string>('')

  /**
   * 上传头像
   * @param filePath 本地文件路径
   * @param callbacks.success 上传成功回调，返回 url
   * @param callbacks.fail 上传失败回调，返回错误信息
   */
  function uploadAvatar(
    filePath: string,
    callbacks: {
      success?: (url: string) => void
      fail?: (err: any) => void
    } = {},
  ) {
    // 在函数内部获取用户信息
    const userStore = useUserStore()
    const { token, tenantId } = userStore.userInfo

    loading.value = true
    uni.uploadFile({
      url: VITE_UPLOAD_BASEURL_AVATAR,
      filePath,
      name: 'file',
      header: {
        Token: token,
        'Tenant-Id': tenantId,
      },
      success: (uploadRes) => {
        try {
          const res = JSON.parse(uploadRes.data)
          const url = res?.data?.url || ''
          console.log('uploadRes', uploadRes)
          if (!url) {
            callbacks.fail?.({ msg: '上传失败' })
          } else {
            avatarUrl.value = url
            callbacks.success?.(url)
          }
        } catch (e) {
          callbacks.fail?.(e)
        }
      },
      fail: (err) => {
        callbacks.fail?.(err)
      },
      complete: () => {
        loading.value = false
        uni.hideLoading()
      },
    })
  }

  return {
    loading,
    error,
    avatarUrl,
    uploadAvatar,
  }
}

export function singleUploadFiles() {
  const loading = ref(false)
  const error = ref<any>(null)

  /**
   * 上传图片
   * @param filePath 本地文件路径
   * @param callbacks.success 上传成功回调，返回 url
   * @param callbacks.fail 上传失败回调，返回错误信息
   */
  function singleUpload(
    filePath: string,
    callbacks: {
      success?: (url: string) => void
      fail?: (err: any) => void
    } = {},
  ) {
    // 在函数内部获取用户信息
    const userStore = useUserStore()
    const { token, tenantId } = userStore.userInfo

    loading.value = true
    uni.uploadFile({
      url: VITE_UPLOAD_BASEURL_SINGLE,
      filePath,
      name: 'file',
      header: {
        Token: token,
        'Tenant-Id': tenantId,
      },
      success: (uploadRes) => {
        try {
          const res = JSON.parse(uploadRes.data)
          const url = res?.data?.url || ''
          if (!url) {
            callbacks.fail?.({ msg: '上传失败' })
          } else {
            callbacks.success?.(url)
          }
        } catch (e) {
          callbacks.fail?.(e)
        }
      },
      fail: (err) => {
        callbacks.fail?.(err)
      },
      complete: () => {
        loading.value = false
      },
    })
  }

  return {
    loading,
    error,
    singleUpload,
  }
}

/**
 * useUpload 是一个定制化的请求钩子，用于处理上传图片。
 * @param formData 额外传递给后台的数据，如{name: '菲鸽'}。
 * @returns 返回一个对象{loading, error, data, dataList, run}，包含请求的加载状态、错误信息、响应数据和手动触发请求的函数。
 */
export function drspUpload<T = string>(formData: Record<string, any> = {}) {
  const loading = ref(false)
  const error = ref(false)
  const data = ref<T>()
  const dataList = ref<T[]>([])

  const run = (count: number = 1) => {
    // 重置dataList
    dataList.value = []

    // #ifdef MP-WEIXIN
    // 微信小程序从基础库 2.21.0 开始， wx.chooseImage 停止维护，请使用 uni.chooseMedia 代替。
    // 微信小程序在2023年10月17日之后，使用本API需要配置隐私协议
    uni.chooseMedia({
      count,
      mediaType: ['image'],
      success: (res) => {
        console.log('选择图片成功，返回数据：', res)
        loading.value = true
        const tempFiles = res.tempFiles
        if (tempFiles.length === 1) {
          // 单张图片，保持原有逻辑
          drspUploadFile<T>({ tempFilePath: tempFiles[0].tempFilePath, formData, data, error, loading })
        } else {
          // 多张图片，批量上传
          drspUploadMultipleFiles<T>({ tempFiles: tempFiles.map((f) => f.tempFilePath), formData, dataList, error, loading })
        }
      },
      fail: (err) => {
        console.error('uni.chooseMedia err->', err)
        error.value = true
      },
    })
    // #endif
    // #ifndef MP-WEIXIN
    uni.chooseImage({
      count,
      success: (res) => {
        console.log('选择图片成功，返回数据：', res)
        loading.value = true
        const tempFilePaths = res.tempFilePaths
        if (tempFilePaths.length === 1) {
          // 单张图片，保持原有逻辑
          drspUploadFile<T>({ tempFilePath: tempFilePaths[0], formData, data, error, loading })
        } else {
          // 多张图片，批量上传
          drspUploadMultipleFiles<T>({ tempFiles: tempFilePaths, formData, dataList, error, loading })
        }
      },
      fail: (err) => {
        console.error('uni.chooseImage err->', err)
        error.value = true
      },
    })
    // #endif
  }

  return { loading, error, data, dataList, run }
}

function drspUploadFile<T>({ tempFilePath, formData, data, error, loading }) {
  // 在函数内部获取用户信息
  const userStore = useUserStore()
  const userInfo = userStore.userInfo
  const { token, tenantId } = userInfo

  uni.showLoading({
    title: '图片上传中...',
  })
  uni.uploadFile({
    url: VITE_UPLOAD_BASEURL_SINGLE,
    filePath: tempFilePath,
    name: 'file',
    formData,
    header: {
      'Tenant-Id': tenantId,
      Token: token,
    },
    success: (uploadFileRes) => {
      // data.value = uploadFileRes.data as T
      // 将双引号替换为单引号后再解析
      // const processedStr = uploadFileRes.data.replace(/^"/, "'").replace(/"$/, "'")
      // const res = JSON.parse(processedStr)
      const res = JSON.parse(uploadFileRes.data)
      // res.url = tempFilePath
      data.value = res

      console.log('上传成功，返回数据：', data.value)
    },
    fail: (err) => {
      console.log('上传失败，返回数据：', err)
      console.error('uni.uploadFile err->', err)
      error.value = true
    },
    complete: () => {
      console.log('上传完成')
      loading.value = false
      uni.hideLoading()
    },
  })
}

function drspUploadMultipleFiles<T>({ tempFiles, formData, dataList, error, loading }) {
  // 在函数内部获取用户信息
  const userStore = useUserStore()
  const userInfo = userStore.userInfo
  const { token, tenantId } = userInfo

  uni.showLoading({
    title: `图片上传中(0/${tempFiles.length})...`,
  })

  let completedCount = 0
  let failedCount = 0

  tempFiles.forEach((tempFilePath: string) => {
    uni.uploadFile({
      url: VITE_UPLOAD_BASEURL_SINGLE,
      filePath: tempFilePath,
      name: 'file',
      formData,
      header: {
        'Tenant-Id': tenantId,
        Token: token,
      },
      success: (uploadFileRes) => {
        try {
          const res = JSON.parse(uploadFileRes.data)
          dataList.value.push(res)
          console.log('上传成功，返回数据：', res)
        } catch (e) {
          console.error('解析上传结果失败：', e)
          failedCount++
        }
      },
      fail: (err) => {
        console.log('上传失败，返回数据：', err)
        console.error('uni.uploadFile err->', err)
        failedCount++
      },
      complete: () => {
        completedCount++
        uni.showLoading({
          title: `图片上传中(${completedCount}/${tempFiles.length})...`,
        })

        // 所有图片上传完成
        if (completedCount === tempFiles.length) {
          loading.value = false
          uni.hideLoading()

          if (failedCount > 0) {
            error.value = true
            uni.showToast({
              title: `${failedCount}张图片上传失败`,
              icon: 'none',
            })
          }
          console.log('所有图片上传完成，成功：', dataList.value.length, '，失败：', failedCount)
        }
      },
    })
  })
}

/**
 * 文件上传hook - 用于上传各种类型的文件（非图片）
 * @param formData 额外传递给后台的数据
 * @returns 返回一个对象{loading, error, uploadFile}，包含请求的加载状态、错误信息和上传函数
 */
export function useFileUpload<T = any>(formData: Record<string, any> = {}) {
  const loading = ref(false)
  const error = ref(false)

  const uploadFile = (filePath: string): Promise<T> => {
    return new Promise((resolve, reject) => {
      // 在函数内部获取用户信息
      const userStore = useUserStore()
      const userInfo = userStore.userInfo
      const { token, tenantId } = userInfo

      loading.value = true
      error.value = false

      uni.uploadFile({
        url: VITE_UPLOAD_BASEURL_SINGLE, // 使用相同的上传地址
        filePath,
        name: 'file',
        formData,
        header: {
          'Tenant-Id': tenantId,
          Token: token,
          Auth: token,
        },
        success: (uploadRes) => {
          try {
            const res = JSON.parse(uploadRes.data)
            if (res.code === 0 || res.success) {
              resolve(res.data || res)
            } else {
              uni.showToast({
                title: res.msg || '上传失败',
                icon: 'none',
              })
              error.value = true
              reject(res)
            }
          } catch (e) {
            console.error('解析上传结果失败：', e)
            uni.showToast({
              title: '上传失败',
              icon: 'none',
            })
            error.value = true
            reject(e)
          }
        },
        fail: (err) => {
          console.error('上传失败：', err)
          uni.showToast({
            title: '上传失败',
            icon: 'none',
          })
          error.value = true
          reject(err)
        },
        complete: () => {
          loading.value = false
        },
      })
    })
  }

  return { loading, error, uploadFile }
}
