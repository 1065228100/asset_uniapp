import { pages, subPackages, tabBar } from '@/pages.json'
import { isMpWeixin } from './platform'
import dayjs from 'dayjs'
import { useUserStore } from '@/store/user'
const getLastPage = () => {
  // getCurrentPages() 至少有1个元素，所以不再额外判断
  // const lastPage = getCurrentPages().at(-1)
  // 上面那个在低版本安卓中打包会报错，所以改用下面这个【虽然我加了 src/interceptions/prototype.ts，但依然报错】
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}

/** 判断当前页面是否是 tabbar 页  */
export const getIsTabbar = () => {
  if (!tabBar) {
    return false
  }
  if (!tabBar.list.length) {
    // 通常有 tabBar 的话，list 不能有空，且至少有2个元素，这里其实不用处理
    return false
  }
  const lastPage = getLastPage()
  const currPath = lastPage.route
  return !!tabBar.list.find((e) => e.pagePath === currPath)
}

/**
 * 获取当前页面路由的 path 路径和 redirectPath 路径
 * path 如 '/pages/login/index'
 * redirectPath 如 '/pages/demo/base/route-interceptor'
 */
export const currRoute = () => {
  const lastPage = getLastPage()
  const currRoute = (lastPage as any).$page
  // console.log('lastPage.$page:', currRoute)
  // console.log('lastPage.$page.fullpath:', currRoute.fullPath)
  // console.log('lastPage.$page.options:', currRoute.options)
  // console.log('lastPage.options:', (lastPage as any).options)
  // 经过多端测试，只有 fullPath 靠谱，其他都不靠谱
  const { fullPath } = currRoute as { fullPath: string }
  // console.log(fullPath)
  // eg: /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor (小程序)
  // eg: /pages/login/index?redirect=%2Fpages%2Froute-interceptor%2Findex%3Fname%3Dfeige%26age%3D30(h5)
  return getUrlObj(fullPath)
}

const ensureDecodeURIComponent = (url: string) => {
  if (url.startsWith('%')) {
    return ensureDecodeURIComponent(decodeURIComponent(url))
  }
  return url
}
/**
 * 解析 url 得到 path 和 query
 * 比如输入url: /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor
 * 输出: {path: /pages/login/index, query: {redirect: /pages/demo/base/route-interceptor}}
 */
export const getUrlObj = (url: string) => {
  const [path, queryStr] = url.split('?')
  // console.log(path, queryStr)

  if (!queryStr) {
    return {
      path,
      query: {},
    }
  }
  const query: Record<string, string> = {}
  queryStr.split('&').forEach((item) => {
    const [key, value] = item.split('=')
    // console.log(key, value)
    query[key] = ensureDecodeURIComponent(value) // 这里需要统一 decodeURIComponent 一下，可以兼容h5和微信y
  })
  return { path, query }
}
/**
 * 得到所有的需要登录的 pages，包括主包和分包的
 * 这里设计得通用一点，可以传递 key 作为判断依据，默认是 needLogin, 与 route-block 配对使用
 * 如果没有传 key，则表示所有的 pages，如果传递了 key, 则表示通过 key 过滤
 */
export const getAllPages = (key = 'unNeedLogin') => {
  // 这里处理主包
  const mainPages = [
    ...pages
      .filter((page) => !key || page[key])
      .map((page) => ({
        ...page,
        path: `/${page.path}`,
      })),
  ]
  // 这里处理分包
  const subPages: any[] = []
  subPackages.forEach((subPageObj) => {
    // console.log(subPageObj)
    const { root } = subPageObj

    subPageObj.pages
      .filter((page) => !key || page[key])
      .forEach((page: { path: string } & Record<string, any>) => {
        subPages.push({
          ...page,
          path: `/${root}/${page.path}`,
        })
      })
  })
  const result = [...mainPages, ...subPages]
  // console.log(`getAllPages by ${key} result: `, result)
  return result
}

/**
 * 得到所有的需要登录的 pages，包括主包和分包的
 * 只得到 path 数组
 */
export const getUnNeedLoginPages = (): string[] =>
  getAllPages('unNeedLogin').map((page) => page.path)

/**
 * 得到所有的需要登录的 pages，包括主包和分包的
 * 只得到 path 数组
 */
export const unNeedLoginPages: string[] = getAllPages('unNeedLogin').map((page) => page.path)

/**
 * 根据微信小程序当前环境，判断应该获取的 baseUrl
 */
export const getEnvBaseUrl = () => {
  // 请求基准地址
  let baseUrl = import.meta.env.VITE_SERVER_BASEURL

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUrl = import.meta.env.VITE_SERVER_BASEURL__WEIXIN_DEVELOP || baseUrl
        break
      case 'trial':
        baseUrl = import.meta.env.VITE_SERVER_BASEURL__WEIXIN_TRIAL || baseUrl
        break
      case 'release':
        baseUrl = import.meta.env.VITE_SERVER_BASEURL__WEIXIN_RELEASE || baseUrl
        break
    }
  }

  return baseUrl
}

/**
 * 根据微信小程序当前环境，判断应该获取的 UPLOAD_BASEURL
 */
export const getEnvBaseUploadUrl = () => {
  // 请求基准地址
  let baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP || baseUploadUrl
        break
      case 'trial':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__WEIXIN_TRIAL || baseUploadUrl
        break
      case 'release':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__WEIXIN_RELEASE || baseUploadUrl
        break
    }
  }

  return baseUploadUrl
}

/**
 * 根据微信小程序当前环境，判断应该获取的 UPLOAD_BASEURL -- 头像上传
 */
export const getUploadAvatarUrl = () => {
  // 请求基准地址
  let baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__AVATAR_DEVELOP || baseUploadUrl
        break
      case 'trial':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__AVATAR_TRIAL || baseUploadUrl
        break
      case 'release':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL__AVATAR_RELEASE || baseUploadUrl
        break
    }
  }

  return baseUploadUrl
}

/**
 * 根据微信小程序当前环境，判断应该获取的 UPLOAD_BASEURL -- 头像上传
 */
export const getUploadSingleUrl = () => {
  // 请求基准地址
  let baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL_SINGLE_DEVELOP || baseUploadUrl
        break
      case 'trial':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL_SINGLE_TRIAL || baseUploadUrl
        break
      case 'release':
        baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL_SINGLE_RELEASE || baseUploadUrl
        break
    }
  }

  return baseUploadUrl
}

export const getLiveDetectionWebUrl = () => {
  // 请求基准地址
  let webUrl = ''
  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        webUrl = import.meta.env.LIVE_DETECTION_WEB_URL_DEV || ''
        break
      case 'trial':
        webUrl = import.meta.env.LIVE_DETECTION_WEB_URL_TEST || ''
        break
      case 'release':
        webUrl = import.meta.env.LIVE_DETECTION_WEB_URL_PRO || ''
        break
      default:
        return import.meta.env.LIVE_DETECTION_WEB_URL_TEST || ''
    }
  }

  return webUrl
}

/**
 * 格式化日期
 * @param date 日期
 * @param format 格式
 * @returns 格式化后的日期
 */
// 年月日格式转换 yyyy-MM-dd-hh-mm-ss
export function formatDate(indate: string, fmt: string) {
  // console.log('indate:', indate)
  if (!indate) {
    return ''
  }
  const date = new Date(Number(indate))
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
  }
  const o = {
    'M+': date.getMonth() + 1,
    'd+': date.getDate(),
    'h+': date.getHours(),
    'm+': date.getMinutes(),
    's+': date.getSeconds(),
  }
  for (const k in o) {
    if (new RegExp(`(${k})`).test(fmt)) {
      const str = o[k] + ''
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length === 1 ? str : padLeftZero(str))
    }
  }
  return fmt
}

function padLeftZero(str) {
  return ('00' + str).substr(str.length)
}

/**
 * 根据节点id查找节点
 * @param list 节点列表
 * @param key 节点id字段名
 * @param value 节点id值
 * @returns 节点
 */
export function findNodeByField(list, key, value) {
  const findItemById = (list, id) => {
    for (const item of list) {
      if (item[key] === id) {
        return item
      }
      if (item.children && item.children.length > 0) {
        const res = findItemById(item.children, id)
        if (res) {
          return res
        }
      }
    }
    return null // 如果没有找到对应的项，返回null
  }

  if (!list || list.length === 0) {
    return null // 处理空列表的情况
  }

  const result = findItemById(list, value)
  return result || null // 返回找到的项或null
}

/**
 * 封装uni.scanCode方法，提供统一的二维码/条形码扫描功能
 * @param {Object} options - 扫码配置选项
 * @param {Boolean} options.onlyFromCamera - 是否只能从相机扫码，不允许从相册选择图片
 * @param {Array} options.scanType - 扫码类型，可选值：['barCode', 'qrCode', 'datamatrix', 'pdf417']
 * @param {Boolean} options.autoDecodeCharSet - 是否启用自动识别字符编码功能
 * @param {Boolean} options.autoZoom - 是否启用自动放大
 * @param {Function} options.success - 成功回调函数，返回扫码结果
 * @param {Function} options.fail - 失败回调函数
 * @param {Function} options.complete - 结束回调函数
 * @returns {Promise} 返回Promise对象，可使用async/await语法
 */
export const scanCode = (options: UniApp.ScanCodeOptions = {}) => {
  return new Promise<UniApp.ScanCodeSuccessRes>((resolve, reject) => {
    uni.scanCode({
      // 默认配置
      scanType: ['qrCode', 'barCode'], // 同时支持二维码和条形码
      autoDecodeCharSet: true, // 启用自动识别字符编码功能
      ...options, // 用户传入的配置会覆盖默认配置
      success: (res) => {
        if (options.success) {
          options.success(res)
        }
        resolve(res)
      },
      fail: (err) => {
        if (options.fail) {
          options.fail(err)
        }
        reject(err)
      },
      complete: () => {
        if (options.complete) {
          options.complete(null as any)
        }
      },
    })
  })
}

/**
 * 封装uni.chooseImage方法，提供统一的图片选择功能
 * @param {Object} options - 图片选择配置选项
 * @param {Number} options.count - 最多可以选择的图片张数，默认为1
 * @param {Array} options.sizeType - 所选的图片的尺寸，默认为['original', 'compressed']
 * @param {Array} options.sourceType - 选择图片的来源，默认为['album', 'camera']
 * @param {Function} options.success - 成功回调函数
 * @param {Function} options.fail - 失败回调函数
 * @param {Function} options.complete - 结束回调函数
 * @returns {Promise} 返回Promise对象，成功时返回图片信息对象
 */
export const chooseImage = (options: UniApp.ChooseImageOptions = {}) => {
  return new Promise<UniApp.ChooseImageSuccessCallbackResult>((resolve, reject) => {
    uni.chooseImage({
      // 默认配置
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      ...options, // 用户传入的配置会覆盖默认配置
      success: (res) => {
        if (options.success) {
          options.success(res)
        }
        resolve(res)
      },
      fail: (err) => {
        if (options.fail) {
          options.fail(err)
        }
        reject(err)
      },
      complete: () => {
        if (options.complete) {
          options.complete(null as any)
        }
      },
    })
  })
}

// 计算两个时间之间的时间差 多少天时分秒
// JS 计算两个时间戳相差年月日时分秒
export const intervalTime = (startTime: number, endTime: number) => {
  let runTime = parseInt(`${(endTime - startTime) / 1000}`)
  const year = Math.floor(runTime / 86400 / 365)
  runTime = runTime % (86400 * 365)
  const month = Math.floor(runTime / 86400 / 30)
  runTime = runTime % (86400 * 30)
  const day = Math.floor(runTime / 86400)
  runTime = runTime % 86400
  const hour = Math.floor(runTime / 3600)
  runTime = runTime % 3600
  const minute = Math.floor(runTime / 60)
  runTime = runTime % 60
  const second = runTime
  const result = {
    year,
    month,
    day,
    hour,
    minute,
    second,
  }
  // console.log(`相差${year}年${month}月${day}天${hour}小时${minute}分${second}秒`);
  return result
}

// 复制文本内容方法
export function copyToClipboard(textToCopy: string): Promise<void> {
  // 使用uni的剪贴板API，适用于所有平台
  return new Promise<void>((resolve, reject) => {
    uni.setClipboardData({
      data: textToCopy,
      success: () => {
        uni.showToast({
          title: '已复制该单号',
          icon: 'none',
          duration: 1500,
        })
        resolve()
      },
      fail: (error) => {
        uni.showToast({
          title: '单号复制失败',
          icon: 'none',
          duration: 1500,
        })
        reject(error)
      },
    })
  })
}

/**
 * 数据深拷贝
 * @param obj
 * @returns {any}
 */
export const deepCopy = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * @param: time reg
 * @description: 该方法用于任何时间（字符串，dayjs对象 date对象 转成特定格式）
 */
const DEFAULT_TIME_REG = 'YYYY-MM-DD HH:mm:ss'
export const timeFormat = (time, reg = DEFAULT_TIME_REG) => {
  if (Number(time)) {
    time = Number(time)
  }
  if (!time) {
    return ''
  }
  return dayjs(time).isValid() ? dayjs(time).format(reg) : ''
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// 判断是否是空值
export function isEmpty(value) {
  return (
    value === '' ||
    value === null ||
    value === undefined ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  )
}

/**
 * 获取用户是否进行过实名认证
 * @returns {boolean} 是否已实名认证
 */
export const getFaceVerified = (): boolean => {
  const userStore = useUserStore()
  const verified = userStore.userInfo?.verified

  if (!verified) {
    uni.showModal({
      title: '提示',
      content: '该账户未完成实名认证，无法接单，是否前往实名认证页面？',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({ url: '/pages-sub/realName/index' })
        }
      },
    })
  }

  return verified || false
}

/**
 * 深拷贝
 * @param {*} obj
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}
export const extractPasswordSalt = 'ZHYS!@#$%^&*()_+'

/**
 * 防抖函数
 * @param func 需要防抖的函数
 * @param delay 延迟时间（毫秒），默认300ms
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number = 300,
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return function (this: any, ...args: Parameters<T>): Promise<ReturnType<T>> {
    return new Promise((resolve, reject) => {
      // 清除之前的定时器
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
      }

      // 设置新的定时器
      timeoutId = setTimeout(async () => {
        try {
          const result = await func.apply(this, args)
          resolve(result)
          timeoutId = null
        } catch (error) {
          reject(error)
          timeoutId = null
        }
      }, delay)
    })
  }
}

// uuid
export function uuid() {
  const s = []
  const hexDigits = '0123456789abcdef'
  for (let i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1)
  }
  s[14] = '4'
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1)
  s[8] = s[13] = s[18] = s[23] = '-'

  const uuid = s.join('')

  return uuid
}

export function getNavHeight() {
  const systemInfo = uni.getSystemInfoSync()
  const menu = uni.getMenuButtonBoundingClientRect()

  const statusBarHeight = systemInfo.statusBarHeight
  const navBarHeight = menu.height + (menu.top - statusBarHeight) * 2
  const totalNavHeight = statusBarHeight + navBarHeight

  return {
    statusBarHeight,
    navBarHeight,
    totalNavHeight,
    menu,
  }
}
