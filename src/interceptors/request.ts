/* eslint-disable no-param-reassign */
import qs from 'qs'
import { useUserStore } from '@/store'
import { platform } from '@/utils/platform'
import { getEnvBaseUrl } from '@/utils'
import { isEmpty } from '@/utils/validate'
export type CustomRequestOptions = UniApp.RequestOptions & {
  query?: Record<string, any>
  /** 出错时是否隐藏错误提示 */
  hideErrorToast?: boolean
  // /** 标识是否为文件上传 */
  // isFiles?: boolean
  // /** 文件上传的表单数据 */
  // formData?: any
} & IUniUploadFileOptions // 添加uni.uploadFile参数类型

// 扩展IUserInfo接口，添加可能需要的属性
interface ExtendedUserInfo extends IUserInfo {
  tenantKey?: string
  tenantId?: string
}

// 请求基准地址
const baseUrl = getEnvBaseUrl()

/**
 * 错误响应处理函数
 * @param error 错误信息
 */
const errorResponse = (error: any) => {
  let response: any = {}

  if (Object.prototype.hasOwnProperty.call(error, 'response')) {
    if (error.response.data === 200) {
      console.log('error.response.data', error)
      response = error.response.data
    } else {
      response.status = 'error'
      if (!Object.prototype.hasOwnProperty.call(response, 'code'))
        response.code = error.response.status
      if (!Object.prototype.hasOwnProperty.call(response, 'message'))
        response.message = '系统开小差~'
    }
  } else {
    response = error
  }

  responseRoute(response)
}

/**
 * 根据错误码处理响应
 * @param response 响应对象
 */
const responseRoute = (response: any) => {
  // 统一处理错误消息
  response.message = response.message || response.msg || response.errorMsg || '系统开小差~'

  // 如果不需要显示错误提示，则直接返回
  if (response.hideErrorToast) return
  // console.log('response', response)
  // 显示错误消息
  uni.showToast({
    title: response.message,
    icon: 'none',
    duration: 2000,
  })

  // 根据错误码处理特定情况
  switch (response.code) {
    // case 601:
    case 600:
      uni.showToast({
        title: '登录已过期',
        icon: 'none',
        duration: 2000,
      })
      // 清空登录状态
      setTimeout(() => {
        const userStore = useUserStore()
        userStore.clearUserInfo()
        uni.reLaunch({
          url: '/pages/message/index',
        })
      }, 1000)
      break
    case 3216:
      uni.clearStorageSync()
      uni.reLaunch({
        url: '/pages/message/index',
      })
      uni.showToast({
        title: '该用户已被删除',
        icon: 'none',
        duration: 2000,
      })
      break
    case 404:
      // 已经在上面显示了错误消息
      break
    default:
      // 已经在上面显示了错误消息
      break
  }
}

// 拦截器配置
const httpInterceptor = {
  // 拦截前触发
  invoke(options: CustomRequestOptions) {
    // 接口请求支持通过 query 参数配置 queryString
    if (options.query) {
      const queryStr = qs.stringify(options.query)
      if (options.url.includes('?')) {
        options.url += `&${queryStr}`
      } else {
        options.url += `?${queryStr}`
      }
    }
    // 非 http 开头需拼接地址
    if (!options.url.startsWith('http')) {
      // #ifdef H5
      // console.log(__VITE_APP_PROXY__)
      if (JSON.parse(__VITE_APP_PROXY__)) {
        // 啥都不需要做
      } else {
        options.url = baseUrl + options.url
      }
      // #endif
      // 非H5正常拼接
      // #ifndef H5
      options.url = baseUrl + options.url
      // #endif
      // TIPS: 如果需要对接多个后端服务，也可以在这里处理，拼接成所需要的地址
    }
    // 1. 请求超时
    options.timeout = 40000 // 40s
    // 2. （可选）添加小程序端请求头标识
    options.header = {
      platform, // 可选，与 uniapp 定义的平台一致，告诉后台来源
      // Accept: 'application/json',
      ...options.header,
    }

    // // 3. 文件上传处理
    // if (options.isFiles) {
    //   options.header['Content-Type'] = 'multipart/form-data'
    //   options.data = options.formData
    // }

    // 4. 添加身份验证和租户信息
    const userStore = useUserStore()
    const userInfo = userStore.userInfo as unknown as ExtendedUserInfo
    const { token } = userInfo

    if (token) {
      options.header.Authorization = `Bearer ${token}`
      options.header.Auth = token
      options.header.Token = token

      if (userInfo.tenantKey) {
        options.header['tenant-key'] = userInfo.tenantKey
      }
    }

    // 5. 添加租户ID
    if (userInfo.tenantId) {
      options.header['Tenant-Id'] = userInfo.tenantId
    }
  },
}

// 响应拦截器配置
const responseInterceptor = {
  success(response: any) {
    // console.log('response', response)
    // 获取响应数据
    const res = response.data

    // 处理文件上传的特殊响应格式
    if (typeof res === 'string') {
      return res
    }

    // 1. 成功响应处理 - 白名单状态码处理
    const whiteCode = [200, 201, 0, 20010002] // 20010002 ：用户未绑定微信！ 不提示
    // console.log('code', res, res?.code, parseInt(res?.code), parseInt(res?.code) || res?.statusCode)
    // console.log('codeIncludes1111', whiteCode.includes(parseInt(res?.code) || res?.statusCode))
    // 判断res.code是否存在(包括值为0)，如果存在则使用res.code，否则使用res.statusCode
    const statusCode = !isEmpty(res?.code) ? parseInt(res?.code) : res?.statusCode
    // console.log('codeIncludes', statusCode, res)
    // res?.info === 'OK'是高德地图接口
    if (whiteCode.includes(statusCode) || res?.info === 'OK') {
      // console.log('success', res)
      return res
    } else {
      // 2. 错误响应处理 - 非白名单状态码
      errorResponse(res)
      return res
    }
  },

  fail(error: any) {
    console.log('fail', error)
    // 3. 网络错误处理
    errorResponse(error)
    return Promise.reject(error)
  },
}

export const requestInterceptor = {
  install() {
    // 拦截 request 请求
    uni.addInterceptor('request', {
      invoke: httpInterceptor.invoke,
      success: responseInterceptor.success,
      fail: responseInterceptor.fail,
    })

    // 拦截 uploadFile 文件上传
    uni.addInterceptor('uploadFile', {
      invoke: httpInterceptor.invoke,
      success: responseInterceptor.success,
      fail: responseInterceptor.fail,
    })
  },
}
