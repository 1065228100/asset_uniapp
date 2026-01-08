import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import md5 from 'js-md5'
// eslint-disable-next-line import/extensions
import { httpGet, httpPost } from '@/utils/http'

// 定义用户信息类型
export interface IUserInfo {
  token?: string
  userId?: string
  nickname?: string
  avatar?: string
  [key: string]: any
}

// 定义接口响应类型
type ApiResponse<T = any> = {
  code: number
  msg: string
  data: T
}

const initState = { nickname: '', avatar: '' }
const USER_INFO_KEY = 'userInfo'

export const useUserStore = defineStore(
  'user',
  () => {
    // 从缓存中初始化用户信息
    const cachedUserInfo = uni.getStorageSync(USER_INFO_KEY) || { ...initState }
    const userInfo = ref<IUserInfo>(cachedUserInfo)

    // 设置用户信息
    const setUserInfo = (val: IUserInfo) => {
      userInfo.value = val
      // 同步到缓存
      uni.setStorageSync(USER_INFO_KEY, val)
    }

    // 清除用户信息
    const clearUserInfo = () => {
      userInfo.value = { ...initState }
      // 清除缓存
      uni.removeStorageSync(USER_INFO_KEY)
    }

    // 重置
    const reset = () => {
      userInfo.value = { ...initState }
      // 清除缓存
      uni.removeStorageSync(USER_INFO_KEY)
    }

    // 判断用户是否已登录
    const isLogined = computed(() => !!userInfo.value.token)

    // 登录方法
    const login = async (params: { account: string; password: string }) => {
      // 加密密码
      const reqData = {
        account: params.account,
        password: (md5 as any)(params.password),
      }
      const res = await httpPost<ApiResponse>('/drsp_operation/user/login', reqData)

      if (res.code === 0 && res.data) {
        // 只保存token，不再调用获取用户信息
        // 根据数据类型处理token
        const tokenValue =
          typeof res.data === 'string' ? res.data : (res.data as any).token || res.data

        setUserInfo({
          token: tokenValue,
        })
      }
      return Promise.resolve(res)
    }

    // 获取用户信息
    const fetchUserInfo = async () => {
      const res = await httpGet<ApiResponse>('/drsp_operation/user/info')

      if (res.code === 0 && res.data) {
        // 获取用户详情
        const userData = res.data as any
        const detailRes = await httpGet<ApiResponse>(
          `/drsp_operation/user/detail?userId=${userData.userId}`,
        )

        // 合并用户基本信息和详细信息
        setUserInfo({
          ...userInfo.value,
          ...userData,
          ...(detailRes.code === 0 ? (detailRes.data as any) : {}),
        })

        return Promise.resolve({
          ...userData,
          ...(detailRes.code === 0 ? (detailRes.data as any) : {}),
        })
      } else {
        return Promise.reject(res)
      }
    }

    // 登出方法
    const logout = async () => {
      // 可以在这里添加其他需要清除的信息
      // 例如: 清除其他存储的用户相关数据
      try {
        // 可选：调用登出API
        await httpGet<ApiResponse>('/drsp_operation/user/logout')
        // 清除token和用户信息
        clearUserInfo()
        // 重定向到首页（消息页面）
        uni.reLaunch({ url: '/pages/message/index' })
        return Promise.resolve({ code: 0, msg: '登出成功' })
      } catch (error) {
        return Promise.reject(error)
      }
    }

    return {
      userInfo,
      setUserInfo,
      clearUserInfo,
      isLogined,
      reset,
      login,
      fetchUserInfo,
      logout,
    }
  },
  {
    persist: true,
  },
)
