<script setup lang="ts">
import { watch } from 'vue'
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import 'abortcontroller-polyfill/dist/abortcontroller-polyfill-only'
import { useUserStore } from '@/store'
import { WechatLocationService } from '@/utils/location-service'

const wechatLocationService = new WechatLocationService((res) => {
  // console.log('实时定位', res)
})
const userStore = useUserStore()

// 标记用户授权状态
wechatLocationService.setAuthStatusListener((status) => {
  // status: 'no_auth' | 'denied' | 'authorized'
  if (status === 'no_auth') {
    console.log('用户尚未授权后台定位')
    wechatLocationService.stopRealtimeLocation()
  } else if (status === 'denied') {
    console.log('用户拒绝后台定位，可引导或记录')
    wechatLocationService.stopRealtimeLocation()
  } else if (status === 'authorized') {
    console.log('用户已授权后台定位')
    // if (userStore?.userInfo?.token) {
    //   wechatLocationService.initRealtimeLocation()
    // }
  }
})

watch(
  () => userStore?.userInfo?.token,
  (token) => {
    if (token) {
      wechatLocationService.initRealtimeLocation()
    } else {
      wechatLocationService.stopRealtimeLocation()
      // console.log('未登录，停止/跳过实时定位')
    }
  },
  { immediate: true },
)

onLaunch(() => {
  // uni.redirectTo({
  //   url: '/pages/order/inspection/orderDetail',
  // })
  const token = userStore?.userInfo?.token

  console.log('App Launch', token)

  // 不再在应用启动时强制跳转，让用户自然进入首页
  // 每个页面会根据自己的登录状态要求来决定是否需要登录
  // 登录状态变更监听已在 watch 中处理
})
onShow(() => {
  wechatLocationService.setLocationType('DESK')
  if (userStore?.userInfo?.token) {
    wechatLocationService.initRealtimeLocation()
  } else {
    wechatLocationService.stopRealtimeLocation()
  }
})
onHide(() => {
  wechatLocationService.setLocationType('BACKGROUND')
})
</script>

<style lang="scss">
/* stylelint-disable selector-type-no-unknown */
/* 全局字体设置 - 使用系统原生字体栈 */
page,
view,
text,
button,
input,
textarea,
label,
navigator,
image {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Arial', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button::after {
  border: none;
}

page {
  width: 100%;
  height: 100%;
  background-color: #f4f5f6;
}

swiper,
scroll-view {
  flex: 1;
  height: 100%;
  overflow: hidden;
}

// image {
//   width: 100%;
//   height: 100%;
//   vertical-align: middle;
// }

// 单行省略，优先使用 unocss: text-ellipsis
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 两行省略
.ellipsis-2 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

// 三行省略
.ellipsis-3 {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.uv-form-item__body__left__content__required {
  top: 0 !important;
  left: -18rpx !important;
  font-size: 28rpx !important;
}
.uv-form-item__body__right__message {
  font-size: 28rpx !important;
}
</style>
