/**
 * by 菲鸽 on 2024-03-06
 * 路由拦截，通常也是登录拦截
 * 可以设置路由白名单，或者黑名单，看业务需要选哪一个
 * 我这里应为大部分都可以随便进入，所以使用黑名单
 */
import { useUserStore } from '@/store/user'
// import { useOrderStore } from '@/store/order'
import { unNeedLoginPages as _unNeedLoginPages, getUnNeedLoginPages } from '@/utils'

// TODO Check
const loginRoute = '/pages/login/newIndex'

// 排查单相关页面
// const checkOrderPages = ['/pages-sub/checkOrderAdd/index', '/pages-sub/checkOrderDetail/index']

/**
 * 判断是否是排查单页面
 * 只要路径中包含checkOrderPages数组中的任一元素即可
 * 这样可以匹配带参数的路径，如：/pages/checkOrderDetail/index?id=123
 */
// const isCheckOrderPage = (path) => {
//   if (!path) return false
//   return checkOrderPages.some((page) => path.includes(page))
// }

const isLogined = () => {
  // 从store获取用户信息
  const userStore = useUserStore()
  const storeUserInfo = computed(() => userStore.userInfo)
  // console.log('storeUserInfo123123', storeUserInfo.value)
  return storeUserInfo.value.token
}

const isDev = import.meta.env.DEV

// 黑名单登录拦截器 - （适用于大部分页面不需要登录，少部分页面需要登录）
const navigateToInterceptor = {
  // 注意，这里的url是 '/' 开头的，如 '/pages/order/index'，跟 'pages.json' 里面的 path 不同
  invoke({ url }: { url: string }) {
    // console.log('navigateToInterceptor', url) // /pages/route-interceptor/index?name=feige&age=30
    const path = url.split('?')[0]
    let unNeedLoginPages: string[] = []
    // 为了防止开发时出现BUG，这里每次都获取一下。生产环境可以移到函数外，性能更好
    if (isDev) {
      unNeedLoginPages = getUnNeedLoginPages()
    } else {
      unNeedLoginPages = _unNeedLoginPages
    }
    const isUnNeedLogin = unNeedLoginPages.includes(path)
    // console.log('isNeedLogin', isNeedLogin)
    if (isUnNeedLogin) {
      return true
    }
    const hasLogin = isLogined()
    if (hasLogin) {
      return true
    }
    console.log('未登录，请先登录: ', loginRoute)
    const redirectRoute = `${loginRoute}?redirect=${encodeURIComponent(url)}`
    uni.navigateTo({ url: redirectRoute })
    return false
  },
}

// 清理排查单store拦截器 - 在离开排查单页面时清空store
// const checkOrderStoreCleanupInterceptor = {
//   invoke({ url }: { url: string; fromUrl?: string }) {
//     // 获取当前页面路径
//     const currentPages = getCurrentPages()
//     const currentPage = currentPages[currentPages.length - 1]
//     const fromPath = currentPage?.route ? `/${currentPage.route}` : ''
//     console.log('checkOrderStoreCleanupInterceptor', url, fromPath)

//     // 获取目标页面路径
//     const toPath = url.split('?')[0]

//     // 如果从排查单页面导航到非排查单页面，清空排查单设备列表
//     // if (isCheckOrderPage(fromPath) && !isCheckOrderPage(toPath)) {
//     if (!isCheckOrderPage(toPath)) {
//       const orderStore = useOrderStore()
//       console.log('离开排查单页面，清空设备列表', { from: fromPath, to: toPath })
//       orderStore.clearDeviceList()
//     }

//     return true
//   },
// }

export const routeInterceptor = {
  install() {
    // 登录拦截
    uni.addInterceptor('navigateTo', navigateToInterceptor)
    uni.addInterceptor('reLaunch', navigateToInterceptor)
    uni.addInterceptor('redirectTo', navigateToInterceptor)
    uni.addInterceptor('switchTab', navigateToInterceptor)

    // 排查单store清理拦截
    // uni.addInterceptor('navigateTo', checkOrderStoreCleanupInterceptor)
    // uni.addInterceptor('redirectTo', checkOrderStoreCleanupInterceptor)
    // uni.addInterceptor('reLaunch', checkOrderStoreCleanupInterceptor)
    // uni.addInterceptor('switchTab', checkOrderStoreCleanupInterceptor)
    // // 处理返回按钮的情况
    // uni.addInterceptor('navigateBack', {
    //   invoke() {
    //     const pages = getCurrentPages()
    //     if (pages.length >= 2) {
    //       const currentPage = pages[pages.length - 1]
    //       const goPage = pages[pages.length - 2]
    //       console.log('navigateBack', `/${currentPage.route}`, `/${goPage.route}`)
    //       // 如果当前页是排查单页面，但前一个页面不是排查单页面
    //       if (
    //         // currentPage &&
    //         // isCheckOrderPage(`/${currentPage.route}`) &&
    //         goPage &&
    //         !isCheckOrderPage(`/${goPage.route}`)
    //       ) {
    //         const orderStore = useOrderStore()
    //         console.log('通过返回离开排查单页面，清空设备列表')
    //         orderStore.clearDeviceList()
    //       }
    //     }
    //   },
    // })
  },
}
