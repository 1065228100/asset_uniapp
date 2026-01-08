<!-- 维修工单-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '维修工单',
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
    <bottomBtn v-if="hasCreateRepair" class="bottom-btn" @click="goRepair" label="新建工单" />
    <!-- <bottomBtn v-else class="bottom-btn" label="返回" @click="goBack" /> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import pullRefresh from '@/components/scrollView/pullRefresh.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { OrderStatus as _OrderStatus } from '@/utils/enums'

// 菜单列表
const menuList = ref([])
// 工单中心列表
const helperList = ref([])
// 是否允许新建工单
const hasCreateRepair = ref(false)
// 加载状态
const loading = ref(false)

// 状态枚举
const OrderStatus = reactive({
  ..._OrderStatus,
  ASSIST: { color: '#283593' },
  SNATCH: { color: '#702BD0' },
})

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 下拉刷新
const onRefresh = () => {
  loading.value = true
  getUserModuleAccessInfo()
}

// 检查创建权限 - 参考 drsp-wechat/src/utils/index.js 的 getCreatePower 方法
const getCreatePower = (status) => {
  // 需要限制的status权限列表
  if (!status) return false
  if (uni.getStorageSync('home-repairList')) {
    const menuList = JSON.parse(uni.getStorageSync('home-repairList'))
    const current = menuList.find((v) => v.accessCode === status)
    return !!current
  } else {
    return false
  }
}

// 获取用户模块权限信息
const getUserModuleAccessInfo = async () => {
  const moduleId = uni.getStorageSync('moduleId')
  if (moduleId) {
    try {
      const res = await httpGet('/drsp_operation/user/module/access/info', {
        moduleId,
        clientType: 'APP',
      })
      console.log('getUserModuleAccessInfo-res', res)
      if (!res.data?.accessTreeList) {
        uni.setStorageSync('home-repairList', JSON.stringify([]))
        uni.setStorageSync('home-menuList', JSON.stringify([]))
        uni.setStorageSync('order-menuList', JSON.stringify([]))
        uni.redirectTo({ url: '/pages/order/index' })
        return
      }

      const homeAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'CleverWorkOrderLayoutHome',
      )
      const repairAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'CleverWorkOrderLayoutRepair',
      )

      if (repairAccess && repairAccess.children) {
        uni.setStorageSync('home-repairList', JSON.stringify(repairAccess.children || []))
      } else {
        uni.setStorageSync('home-repairList', JSON.stringify([]))
      }

      if (homeAccess && homeAccess.children) {
        getStatusStat(homeAccess.children)
      } else {
        getStatusStat([])
      }

      // 获取工单中心
      const currentAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'CleverWorkOrderLayoutHelper',
      )
      if (currentAccess?.children && currentAccess?.children.length) {
        currentAccess.children.forEach((v) => {
          if (v.linkPath === 'allOrder') {
            v.name = v.accessName
            v.icon = 'allOrder_icon.png'
            v.routeName = 'CleverWorkOrderAllOrder'
          }
          if (v.linkPath === 'participationOrder') {
            v.name = v.accessName
            v.icon = 'participationOrder_icon.png'
            v.routeName = 'CleverWorkOrderParticipationOrder'
          }
        })
        currentAccess.name = currentAccess.accessName
        helperList.value = [currentAccess]
        uni.setStorageSync('order-menuList', JSON.stringify(helperList.value))
        uni.removeStorageSync('oneMenuAccessInfo') // 清除菜单权限缓存
      }

      // 检查新建工单权限 - 对应原页面的$getCreatePower('createRepair')
      hasCreateRepair.value = getCreatePower('createRepair')
    } catch (error) {
      console.error(error)
    } finally {
      loading.value = false
    }
  } else {
    uni.showToast({
      title: '您暂无权限',
      icon: 'none',
    })
    setTimeout(() => {
      uni.redirectTo({
        url: '/pages/order/index',
      })
    }, 1000)
    loading.value = false
  }
}

// 查询聚合任务状态统计
const getStatusStat = async (tree) => {
  try {
    const res = await httpGet('/drsp_elf/aggregate/status_stat', { queryType: 1 })

    if (res.code === 0) {
      tree.forEach((v) => {
        v.children.forEach((cV) => {
          const orderStatusStat = res.data[v.accessCode]?.orderStatusStat || []
          const current = orderStatusStat.find((oV) => oV.status === cV.accessCode)
          cV.orderNum = current?.num || '0'
          cV.timeOutNum = current?.timeOutNum || 0
        })
      })

      menuList.value = tree
      uni.setStorageSync('home-menuList', JSON.stringify(tree))
    }
  } catch (error) {
    console.error(error)
  }
}

// 点击工单项
const onItemClick = (obj, fObj) => {
  uni.navigateTo({
    url: `/pages-order/repairOrder/list?status=${obj.accessCode}&engineerQueryFlag=${
      fObj.accessCode === 'personalTask'
    }&extStatus=${obj.accessCode === 'READY_REVISE' ? 'true' : ''}`,
  })
}

// 点击工单中心项
const helperItemClick = (obj) => {
  const routeName = obj.routeName || ''
  if (routeName.length > 0) {
    if (routeName === 'CleverWorkOrderAllOrder') {
      uni.navigateTo({
        url: '/pages-order/repairOrder/allRepairOrder?from=allorder',
      })
    } else if (routeName === 'CleverWorkOrderParticipationOrder') {
      uni.navigateTo({
        url: '/pages-order/repairOrder/allRepairOrder?from=participationorder',
      })
    }
  }
}

// 新建工单
const goRepair = () => {
  uni.navigateTo({ url: '/pages-order/repairOrder/creatOrder' })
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

// 初始化
onShow(() => {
  // 防止抖屏
  if (uni.getStorageSync('home-menuList')) {
    menuList.value = JSON.parse(uni.getStorageSync('home-menuList'))
  }
  if (uni.getStorageSync('order-menuList')) {
    helperList.value = JSON.parse(uni.getStorageSync('order-menuList'))
  }
  getUserModuleAccessInfo()
})
</script>

<style lang="scss" scoped>
.home {
  height: 100%;
  box-sizing: border-box;
  padding: 0 32rpx;
  padding-bottom: 144rpx;
}

.home-item {
  margin-top: 24rpx;
}

.helper-content-item-background {
  margin-top: 24rpx;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: auto;
  flex-shrink: 0;
  padding: 32rpx;
  box-sizing: border-box;
  background-color: #fff;

  .content-item-title-bg {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: auto;
    flex-shrink: 0;
    align-items: center;

    .title-line {
      height: 40rpx;
      width: 6rpx;
      border-radius: 4rpx;
      background-color: #4080ff;
    }

    .content-item-title {
      margin-left: 16rpx;
      font-family: PingFangSC-Bold;
      font-size: 34rpx;
    }

    .content-action {
      .action-item {
        padding: 8rpx 28rpx;
        background: #e0ecff;
        border-radius: 28rpx;
        font-weight: 400;
        font-size: 24rpx;
        color: #4080ff;
        margin-left: 20rpx;
      }
    }
  }

  .content-item-list {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    height: auto;
    width: 100%;
    flex-shrink: 0;
    padding-top: 24rpx;

    .content-item-list-bg {
      width: 25%;
      margin-top: 20rpx;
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

        &:active {
          opacity: 0.7;
        }

        .item-badge {
          position: absolute;
          padding: 2rpx 8rpx;
          background: #f74f51;
          border-radius: 12rpx 12rpx 12rpx 0;
          font-weight: 400;
          font-size: 16rpx;
          color: #ffffff;
          line-height: 22rpx;
          right: 0;
          top: -16rpx;
        }
      }

      .item-iocn-bg {
        flex-shrink: 0;
        width: 72rpx;
        height: 72rpx;
        border-radius: 50%;
        font-family: DINAlternate, DINAlternate;
        font-family: PingFangSC-Bold;
        font-size: 32rpx;

        image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .content-item-list-title {
        margin-top: 8rpx;
        height: 36rpx;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: #666666;
        line-height: 36rpx;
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
