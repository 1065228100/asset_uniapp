<!-- 巡检工单-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '巡检工单',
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
      <!-- 工单中心列表 -->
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

      <!-- 工单任务列表 -->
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

    <!-- 底部按钮 -->
    <bottomBtn v-if="hasCreateRepair" class="bottom-btn" @click="goRepair" label="新建工单" />
    <bottomBtn v-else class="bottom-btn" label="返回" @click="goBack" />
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

// 响应式数据
const loading = ref(false)
const menuList = ref([]) // 菜单列表
const helperList = ref([]) // 工单中心列表
const hasCreateRepair = ref(false) // 是否允许新建工单

// 状态枚举
const OrderStatus = reactive({
  ..._OrderStatus,
  ASSIST: { color: '#283593' },
  SNATCH: { color: '#702BD0' },
})

// 方法定义
const goBack = () => {
  uni.navigateBack()
}

const onRefresh = () => {
  loading.value = true
  getUserModuleAccessInfo()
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

      if (!res.data?.accessTreeList) {
        uni.setStorageSync('inspectionOrderMenuList_orderTask', JSON.stringify([]))
        uni.setStorageSync('inspectionOrderMenuList_orderCenter', JSON.stringify([]))
        uni.redirectTo({ url: '/pages/order/index' })
        return
      }

      // 获取新建工单的权限
      const addOrderAccess = res.data.accessTreeList.find((v) => v.accessCode === 'addOrder')
      hasCreateRepair.value = !!addOrderAccess

      // 工单任务的权限
      const orderTaskAccess = res.data.accessTreeList.find((v) => v.accessCode === 'orderTask')
      if (orderTaskAccess && orderTaskAccess.children) {
        getStatusStat(orderTaskAccess.children)
      } else {
        getStatusStat([])
      }

      // 获取工单中心的权限
      const inspectCenterAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'inspectCenter',
      )
      if (inspectCenterAccess?.children && inspectCenterAccess?.children.length) {
        inspectCenterAccess.children.forEach((v) => {
          if (v.linkPath === 'inspectTasks') {
            v.name = v.accessName
            v.icon = 'icon_xjrw.png'
            v.routeName = 'InspectionOrderTasks'
          }
          if (v.linkPath === 'allOrder') {
            v.name = v.accessName
            v.icon = 'allOrder_icon.png'
            v.routeName = 'InspectionOrderAllOrder'
          }
          if (v.linkPath === 'participationOrder') {
            v.name = v.accessName
            v.icon = 'participationOrder_icon.png'
            v.routeName = 'InspectionOrderParticipationOrder'
          }
        })

        inspectCenterAccess.name = inspectCenterAccess.accessName
        helperList.value = [inspectCenterAccess]
        uni.setStorageSync('inspectionOrderMenuList_orderCenter', JSON.stringify(helperList.value))
      } else {
        helperList.value = []
        uni.setStorageSync('inspectionOrderMenuList_orderCenter', JSON.stringify([]))
      }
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
    const res = await httpGet('/drsp_elf/aggregate/status_stat', { queryType: 3 })

    if (res.code === 0) {
      res.data.myOrderTasks = res.data.personalTask
      res.data.stationOrderTasks = res.data.regionTask

      tree.forEach((v) => {
        v.children.forEach((cV) => {
          const orderStatusStat = res.data[v.accessCode]?.orderStatusStat || []
          const current = orderStatusStat.find((oV) => oV.status === cV.accessCode)
          cV.orderNum = current?.num || '0'
          cV.timeOutNum = current?.timeOutNum || 0
        })
      })

      menuList.value = tree
      uni.setStorageSync('inspectionOrderMenuList_orderTask', JSON.stringify(tree))
    }
  } catch (error) {
    console.error(error)
  }
}

// 工单项点击
const onItemClick = (obj, fObj) => {
  uni.navigateTo({
    url: `/pages-order/inspectionOrder/list?status=${obj.accessCode}&engineerQueryFlag=${
      fObj.accessCode === 'myOrderTasks'
    }&extStatus=${obj.accessCode === 'READY_REVISE' ? 'true' : ''}`,
  })
}

// 工单中心项点击
const helperItemClick = (obj) => {
  const routeName = obj.routeName || ''
  if (routeName.length > 0) {
    // 根据路由名称进行相应的跳转
    if (routeName === 'InspectionOrderTasks') {
      console.log('?>>>>>>')
      uni.navigateTo({ url: '/pages-order/inspectionOrder/inspectionTasks' })
    } else if (routeName === 'InspectionOrderAllOrder') {
      uni.navigateTo({ url: '/pages-order/inspectionOrder/allOrder' })
    } else if (routeName === 'InspectionOrderParticipationOrder') {
      uni.navigateTo({ url: '/pages-order/inspectionOrder/allOrder?from=participationorder' })
    }
  }
}

// 新建工单
const goRepair = () => {
  uni.navigateTo({ url: '/pages-order/inspectionOrder/creatOrder' })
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

// 页面显示时初始化
onShow(() => {
  // 防止抖屏
  if (uni.getStorageSync('inspectionOrderMenuList_orderTask')) {
    menuList.value = JSON.parse(uni.getStorageSync('inspectionOrderMenuList_orderTask'))
  }
  if (uni.getStorageSync('inspectionOrderMenuList_orderCenter')) {
    helperList.value = JSON.parse(uni.getStorageSync('inspectionOrderMenuList_orderCenter'))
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

// 样式类定义
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}
</style>
