// 微信小程序定位服务封装
// 仅在 MP-WEIXIN 环境下启用，其他平台静默跳过

import { httpPost } from '@/utils/http'
export class WechatLocationService {
  private hasListener = false
  private isUpdating = false
  private isStarting = false
  private authModalActive = false
  private locationChangeHandler?: (res: UniApp.OnLocationChangeCallbackResult) => void
  private readonly onChange?: (res: UniApp.OnLocationChangeCallbackResult) => void
  private authStatusListener?: (status: 'no_auth' | 'denied' | 'authorized') => void
  private uploading = false
  private pendingLocations: Array<Record<string, unknown>> = []
  private uploadDebounceTimer?: ReturnType<typeof setTimeout>
  // private lastLat?: number
  // private lastLng?: number
  // private readonly isSame = (a: number, b: number) => Math.abs(a - b) < 1e-7
  private locationType: 'DESK' | 'BACKGROUND' = 'DESK'

  constructor(onChange?: (res: UniApp.OnLocationChangeCallbackResult) => void) {
    this.onChange = onChange
  }

  setAuthStatusListener(listener: (status: 'no_auth' | 'denied' | 'authorized') => void) {
    this.authStatusListener = listener
  }

  setLocationType(type: 'DESK' | 'BACKGROUND') {
    this.locationType = type
    this.uploadBatch()
  }

  checkAuthStatus() {
    // #ifdef MP-WEIXIN
    uni.getSetting({
      success: (res) => {
        const bgAuth = res.authSetting['scope.userLocationBackground']
        if (bgAuth === true) {
          this.authStatusListener?.('authorized')
        } else if (bgAuth === false) {
          this.authStatusListener?.('denied')
          this.stopRealtimeLocation()
        } else {
          this.authStatusListener?.('no_auth')
          this.stopRealtimeLocation()
        }
      },
      fail: (err) => {
        console.warn('检查定位权限失败', err)
      },
    })
    // #endif
  }

  async initRealtimeLocation() {
    // #ifdef MP-WEIXIN
    if (this.isUpdating || this.isStarting) return
    this.isStarting = true
    try {
      await this.ensureAuth()
      // this.startForegroundUpdates()
      this.startBackgroundUpdates()
      this.bindListener()
      this.isUpdating = true
    } catch (err) {
      console.warn('未获得定位权限', err)
      this.showAuthModal({
        title: '定位权限未开启',
        content: '未获得定位权限，请前往设置开启定位权限。',
        showCancel: true,
        success: (modalRes) => {
          if (!modalRes.confirm) {
            return
          }
          uni.openSetting({
            success: (settingData) => {},
            fail: (_err) => {},
          })
        },
      })
    } finally {
      this.isStarting = false
    }
    // #endif
  }

  stopRealtimeLocation() {
    // #ifdef MP-WEIXIN
    try {
      if (this.locationChangeHandler) {
        uni.offLocationChange(this.locationChangeHandler)
      }
      uni.stopLocationUpdate({
        complete: () => {
          // console.log('已停止微信前台实时定位')
        },
      })
    } catch (err) {
      // console.warn('停止实时定位出现异常', err)
    }
    // 后台定位停止同样调用 stopLocationUpdate；API 不区分前后台
    this.hasListener = false
    this.isUpdating = false
    this.isStarting = false
    if (this.uploadDebounceTimer) {
      clearTimeout(this.uploadDebounceTimer)
      this.uploadDebounceTimer = undefined
    }
    // #endif
  }

  private startForegroundUpdates() {
    uni.startLocationUpdate({
      success: () => {
        // console.log('已开启微信前台实时定位')
      },
      fail: (err) => {
        // console.warn('开启前台定位失败', err)
        uni.showToast({ title: '定位开启失败', icon: 'none', duration: 2000 })
      },
    })
  }

  private startBackgroundUpdates() {
    uni.startLocationUpdateBackground({
      success: () => {
        // console.log('已开启微信后台实时定位')
      },
      fail: (err) => {
        console.warn('开启后台定位失败', err)
        uni.showToast({ title: '定位开启失败', icon: 'none', duration: 2000 })
      },
    })
  }

  private ensureAuth() {
    const requestForegroundAuth = () =>
      new Promise<void>((resolve, reject) => {
        uni.authorize({
          scope: 'scope.userLocation',
          success: () => resolve(),
          fail: (err) => reject(err),
        })
      })

    const requestBackgroundAuth = () =>
      new Promise<void>((resolve, reject) => {
        uni.authorize({
          scope: 'scope.userLocationBackground',
          success: () => resolve(),
          fail: () => {
            const shown = this.showAuthModal({
              title: '授权提示',
              content: '需要获取您的后台位置权限以提供相关服务，是否前往设置？',
              success: (modalRes) => {
                if (!modalRes.confirm) {
                  this.authStatusListener?.('denied')
                  reject(new Error('用户取消后台定位授权'))
                  return
                }
                uni.openSetting({
                  success: (settingData) => {
                    if (settingData.authSetting['scope.userLocationBackground']) {
                      this.authStatusListener?.('authorized')
                      resolve()
                      return
                    }
                    this.authStatusListener?.('denied')
                    reject(new Error('后台定位权限未开启'))
                  },
                  fail: (err) => reject(err),
                })
              },
              fail: (err) => reject(err),
            })
            if (!shown) {
              this.authStatusListener?.('denied')
              reject(new Error('授权弹框已显示'))
            }
          },
        })
      })

    return new Promise<void>((resolve, reject) => {
      uni.getSetting({
        success: async (res) => {
          try {
            const hasBackgroundAuth = !!res.authSetting['scope.userLocationBackground']
            const hasForegroundAuth = !!res.authSetting['scope.userLocation']

            if (!hasForegroundAuth) {
              await requestForegroundAuth()
            }

            if (!hasBackgroundAuth) {
              this.authStatusListener?.('no_auth')
              await requestBackgroundAuth()
            } else {
              this.authStatusListener?.('authorized')
            }

            resolve()
          } catch (err) {
            reject(err)
          }
        },
        fail: (err) => reject(err),
      })
    })
  }

  private bindListener() {
    if (this.hasListener) return
    this.hasListener = true
    this.locationChangeHandler = (res) => {
      this.collectLocation(res)
      if (this.onChange) {
        this.onChange(res)
        return
      }
      // console.log('实时定位', res)
    }
    uni.onLocationChange(this.locationChangeHandler)
  }

  private collectLocation(res: UniApp.OnLocationChangeCallbackResult) {
    const { latitude, longitude } = res
    // if (
    //   typeof latitude === 'number' &&
    //   typeof longitude === 'number' &&
    //   this.lastLat !== undefined &&
    //   this.lastLng !== undefined &&
    //   this.isSame(latitude, this.lastLat) &&
    //   this.isSame(longitude, this.lastLng)
    // ) {
    //   return
    // }
    // this.lastLat = latitude
    // this.lastLng = longitude

    const payload = {
      latitude: res.latitude,
      longitude: res.longitude,
      speed: res.speed,
      accuracy: res.accuracy,
      altitude: res.altitude,
      verticalAccuracy: res.verticalAccuracy,
      horizontalAccuracy: res.horizontalAccuracy,
      course: (res as Record<string, unknown>).course,
      timestamp: Date.now(),
      type: this.locationType,
    }
    this.pendingLocations.push(payload)
    if (this.uploadDebounceTimer) {
      clearTimeout(this.uploadDebounceTimer)
    }
    this.uploadDebounceTimer = setTimeout(() => {
      this.uploadDebounceTimer = undefined
      this.uploadBatch()
    }, 1000)
  }

  private showAuthModal(options: UniApp.ShowModalOptions) {
    if (this.authModalActive) return false
    this.authModalActive = true
    uni.showModal({
      ...options,
      complete: (res) => {
        this.authModalActive = false
        options.complete?.(res)
      },
    })
    return true
  }

  private async uploadBatch() {
    if (this.uploading) return
    if (!this.pendingLocations.length) return
    this.uploading = true
    const batch = [...this.pendingLocations]
    this.pendingLocations = []
    try {
      await httpPost('/drsp_operation/user/geo/location/upload/batch', batch)
      // console.log('定位批次上传成功', batch.length)
    } catch (err) {
      console.warn('定位批次上传失败，稍后重试', err)
      this.pendingLocations = batch.concat(this.pendingLocations)
    } finally {
      this.uploading = false
    }
  }
}
