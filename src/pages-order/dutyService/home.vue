<!-- 值守服务-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '值守服务',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="home">
    <pullRefresh
      class="w-full h-full"
      :refreshing="loading"
      :showEmpty="false"
      @onRefresh="onRefresh"
    >
      <view class="home-item" v-for="(item, index) in helperList" :key="index + 999">
        <view class="helper-content-item-background">
          <view class="content-item-title-bg">
            <view class="title-line"></view>
            <view class="content-item-title">{{ item.name || '--' }}</view>
          </view>
          <view class="content-item-list">
            <view
              class="content-item-list-bg"
              v-for="(childItem, childIndex) in item.children || []"
              :key="childIndex"
            >
              <view class="item-button-bg" @click="helperItemClick(childItem)">
                <view class="item-iocn-bg fcc">
                  <image :src="`${IMG_BASE_URL}/helper/${childItem.icon}`" alt="" />
                </view>
                <view class="content-item-list-title">
                  {{ childItem.name || '--' }}
                </view>
                <view class="item-badge" v-if="childItem.timeout">
                  超时 {{ childItem.timeout }}
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="home-item" v-for="(item, index) in menuList" :key="index">
        <view class="helper-content-item-background">
          <view class="content-item-title-bg fbc">
            <view class="fc">
              <view class="title-line"></view>
              <view class="content-item-title">
                {{ item.accessName || '--' }}
              </view>
            </view>
          </view>
          <view class="content-item-list">
            <view
              class="content-item-list-bg"
              v-for="cItem in item.children || []"
              :key="cItem.accessId"
            >
              <view class="item-button-bg" @click="onItemClick(cItem, item)">
                <view
                  class="item-iocn-bg fcc"
                  :style="{
                    backgroundColor: hexToRgb(OrderStatus[cItem.accessCode]?.color),
                    color: OrderStatus[cItem.accessCode]?.color,
                  }"
                >
                  {{ cItem.orderNum || '' }}
                </view>
                <view class="content-item-list-title">
                  {{ cItem.accessName || '--' }}
                </view>
                <view class="item-badge" v-if="cItem.timeOutNum">超时 {{ cItem.timeOutNum }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </pullRefresh>
    <bottomBtn v-if="hasCreate" class="bottom-btn" @click="createOrder" label="新建排班计划" />
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import pullRefresh from '@/components/scrollView/pullRefresh.vue'
// @ts-ignore
import bottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus as _OrderStatus } from '@/utils/enums'

// 菜单列表
const menuList = ref([])
// 工单中心列表
const helperList = ref([])
// 是否允许新建工单
const hasCreate = ref(true)
// 加载状态
const loading = ref(false)

// 状态枚举
const OrderStatus = reactive({
  ..._OrderStatus,
  ASSIST: { color: '#283593' },
  SNATCH: { color: '#702BD0' },
})

// 下拉刷新
const onRefresh = () => {
  loading.value = true
  getUserModuleAccessInfo()
}

// 检查创建权限
const getCreatePower = (status: string): boolean => {
  const arr = menuList.value || []
  console.log(1111, arr)
  return !!arr.find((v: any) => v.accessCode === status)
}

// 保存列表到本地存储
const saveListToStorage = (key: string, list: any[]) => {
  uni.setStorageSync(key, JSON.stringify(list))
}

// 获取用户模块权限信息
const getUserModuleAccessInfo = async () => {
  const moduleId = uni.getStorageSync('moduleId')
  if (!moduleId) {
    uni.showToast({
      title: '您暂无权限',
      icon: 'none',
    })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/order/index' })
    }, 1000)
    loading.value = false
    return
  }

  try {
    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId,
      clientType: 'APP',
    })
    const data = res.data as any
    if (!data?.accessTreeList) {
      saveListToStorage('home-repairList', [])
      saveListToStorage('home-menuList', [])
      saveListToStorage('order-menuList', [])
      uni.redirectTo({ url: '/pages/order/index' })
      return
    }

    // 处理 helperList - 从 dutyCenter 获取
    const dutyCenterAccess = data.accessTreeList.find((v: any) => v.accessCode === 'dutyCenter')
    if (dutyCenterAccess?.children?.length) {
      dutyCenterAccess.children.forEach((v: any) => {
        if (v.linkPath === 'dutyOrderList') {
          v.name = v.accessName
          v.icon = 'allOrder_icon.png'
          v.routeName = 'dutyOrderList'
        } else if (v.linkPath === 'dashboard') {
          v.name = v.accessName
          v.icon = 'participationOrder_icon.png'
          v.routeName = 'dashboard'
        }
      })
      dutyCenterAccess.name = dutyCenterAccess.accessName
      helperList.value = [dutyCenterAccess]
      saveListToStorage('order-menuList', helperList.value)
    } else {
      helperList.value = []
      saveListToStorage('order-menuList', [])
    }

    // 处理 menuList - 从 centerOrderManagement 和 myOrderTasks 获取
    const centerOrderManagement = data.accessTreeList.find(
      (v: any) => v.accessCode === 'centerOrderManagement',
    )
    const myOrderTasks = data.accessTreeList.find((v: any) => v.accessCode === 'myOrderTasks')

    const menuTreeList = []
    if (centerOrderManagement?.children) {
      menuTreeList.push(centerOrderManagement)
    }
    if (myOrderTasks?.children) {
      menuTreeList.push(myOrderTasks)
    }

    if (menuTreeList.length > 0) {
      await getStatusStat(menuTreeList)
    } else {
      menuList.value = []
      saveListToStorage('home-menuList', [])
    }

    uni.removeStorageSync('oneMenuAccessInfo')

    // 检查新建工单权限
    hasCreate.value = getCreatePower('centerOrderManagement')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 查询聚合任务状态统计
const getStatusStat = async (tree: any[]) => {
  try {
    const res = await httpGet('/drsp_elf/aggregate/status_stat', { queryType: 5 })

    if (res.code === 0) {
      const data = res.data as any
      // 兼容后端 personalTask 命名
      if (data.personalTask && !data.myOrderTasks) {
        data.myOrderTasks = data.personalTask
      }
      if (data.regionTask && !data.centerOrderManagement) {
        data.centerOrderManagement = data.regionTask
      }
      tree.forEach((v: any) => {
        v.children?.forEach((cV: any) => {
          const orderStatusStat = data[v.accessCode]?.orderStatusStat || []
          const current = orderStatusStat.find((oV: any) => oV.status === cV.accessCode)
          cV.orderNum = current?.num || '0'
          cV.timeOutNum = current?.timeOutNum || 0
        })
      })

      menuList.value = tree
      saveListToStorage('home-menuList', tree)
    }
  } catch (error) {
    console.error(error)
  }
}

// 点击工单项
// obj: 子项（状态项，如 READY_DISPATCH）
// fObj: 父项（centerOrderManagement 或 myOrderTasks）
const onItemClick = (obj: any, fObj: any) => {
  if (obj.accessCode === 'SNATCH') {
    uni.navigateTo({
      url: `/pages-order/dutyService/orderPool?groupCode=${fObj.accessCode}`,
    })
    return
  }

  // 跳转到工单列表页，传递 groupCode（centerOrderManagement 或 myOrderTasks）
  // 用于在详情页控制工具箱和底部按钮的显示
  if (obj.linkPath === 'dutyOrderList') {
    uni.navigateTo({
      url: `/pages-order/dutyService/list?status=${obj.accessCode}&groupCode=${fObj.accessCode}`,
    })
    return
  }

  // const engineerQueryFlag = fObj.accessCode === 'personalTask'
  // const extStatus = obj.accessCode === 'READY_REVISE' ? 'true' : ''
  // uni.navigateTo({
  //   url: `/pages-order/repairOrder/list?status=${obj.accessCode}&engineerQueryFlag=${engineerQueryFlag}&extStatus=${extStatus}`,
  // })
}

// 路由映射配置
const routeMap: Record<string, string> = {
  dutyOrderList: '/pages-order/dutyService/list',
  dashboard: '/pages-order/dutyService/dashboard',
  // CleverWorkOrderAllOrder: '/pages-order/repairOrder/allRepairOrder?from=allorder',
  // CleverWorkOrderParticipationOrder:
  //   '/pages-order/repairOrder/allRepairOrder?from=participationorder',
}

// 点击工单中心项（来自 dutyCenter）
const helperItemClick = (obj: any) => {
  console.log('helperItemClick-obj', obj)
  const routeName = obj.routeName || obj.linkPath || ''
  const url = routeMap[routeName]
  if (url) {
    let targetUrl = url
    if (routeName === 'dutyOrderList') {
      const groupCode = obj.groupCode || obj.accessCode || ''
      if (groupCode) {
        targetUrl = `${url}?groupCode=${groupCode}`
      }
    }
    uni.navigateTo({ url: targetUrl })
  }
}

// 新建工单
const createOrder = () => {
  uni.navigateTo({ url: '/pages-order/dutyService/createOrder' })
}

// 十六进制颜色转rgba
const hexToRgb = (hex) => {
  if (!hex) return 'rgba(0, 0, 0, 0.1)'

  // 移除十六进制字符串中的'#'
  const sanitizedHex = hex.replace('#', '')
  const r = parseInt(sanitizedHex.substring(0, 2), 16)
  const g = parseInt(sanitizedHex.substring(2, 4), 16)
  const b = parseInt(sanitizedHex.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, 0.1)`
}

// 从本地存储加载列表
const loadListFromStorage = (key: string) => {
  const str = uni.getStorageSync(key)
  return str ? JSON.parse(str) : []
}

// 初始化
onShow(() => {
  // 防止抖屏，先加载缓存数据
  menuList.value = loadListFromStorage('home-menuList')
  helperList.value = loadListFromStorage('order-menuList')
  getUserModuleAccessInfo()
})
</script>

<style lang="scss" scoped>
.home {
  height: 100%;
  box-sizing: border-box;
  padding: 16rpx 32rpx;
  padding-bottom: 144rpx;
  background: linear-gradient(180deg, #00a8ff 0, #007bff 340rpx, #f7f7f7 494rpx);
  min-height: 100vh;
}

.home-item {
  margin-top: 20rpx;

  &:first-child {
    margin-top: 0;
  }
}

.helper-content-item-background {
  margin-top: 0;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: auto;
  flex-shrink: 0;
  padding: 28rpx 32rpx;
  box-sizing: border-box;
  background: #ffffff;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  border: 1rpx solid rgba(0, 0, 0, 0.02);

  .content-item-title-bg {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: auto;
    flex-shrink: 0;
    align-items: center;
    margin-bottom: 4rpx;

    .title-line {
      height: 36rpx;
      width: 8rpx;
      border-radius: 8rpx;
      background: linear-gradient(180deg, #4080ff 0%, #5a9eff 100%);
      box-shadow: 0 2rpx 8rpx rgba(64, 128, 255, 0.3);
    }

    .content-item-title {
      margin-left: 16rpx;
      font-family: PingFangSC-Bold;
      font-size: 32rpx;
      font-weight: 600;
      color: #1a1a1a;
      letter-spacing: 0.5rpx;
    }
  }

  .content-item-list {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    height: auto;
    width: 100%;
    flex-shrink: 0;
    padding-top: 20rpx;
    margin: 0 -12rpx;

    .content-item-list-bg {
      width: 25%;
      margin-top: 0;
      margin-bottom: 20rpx;
      padding: 0 12rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      height: auto;
      flex-shrink: 0;

      .item-button-bg {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        flex-shrink: 0;
        position: relative;
        padding: 12rpx;
        border-radius: 16rpx;
        transition: all 0.2s ease;
        cursor: pointer;

        &:active {
          transform: scale(0.95);
          opacity: 0.8;
        }

        .item-badge {
          position: absolute;
          padding: 4rpx 12rpx;
          background: linear-gradient(135deg, #ff6b6b 0%, #f74f51 100%);
          border-radius: 20rpx;
          font-weight: 500;
          font-size: 20rpx;
          color: #ffffff;
          line-height: 28rpx;
          right: -8rpx;
          top: -8rpx;
          box-shadow: 0 2rpx 8rpx rgba(247, 79, 81, 0.4);
          z-index: 10;
          min-width: 40rpx;
          text-align: center;
          white-space: nowrap;
        }
      }

      .item-iocn-bg {
        flex-shrink: 0;
        width: 80rpx;
        height: 80rpx;
        border-radius: 20rpx;
        font-family: PingFangSC-Bold;
        font-size: 32rpx;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.2) 0%,
            rgba(255, 255, 255, 0) 100%
          );
          pointer-events: none;
        }

        image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 20rpx;
        }
      }

      .content-item-list-title {
        margin-top: 12rpx;
        height: auto;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: #333333;
        line-height: 36rpx;
        text-align: center;
        font-weight: 500;
        letter-spacing: 0.3rpx;
      }
    }
  }
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
