<!-- 工程交付-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '工程交付',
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
    <view class="bottomBtn fcc" v-if="hasConstructionRegistration && hasCreateRepair">
      <uv-button
        v-if="hasCreateRepair"
        type="primary"
        round
        color="#4080ff"
        :customStyle="{
          borderRadius: '50rpx',
          width: `calc(100% - 120rpx)`,
          marginLeft: '0rpx',
          marginRight: '10rpx',
          flex: 1,
        }"
        @click="goRepair"
      >
        新建工单
      </uv-button>
      <uv-button
        v-if="hasCreateRepair"
        type="primary"
        round
        color="#4080ff"
        :customStyle="{
          borderRadius: '50rpx',
          width: `calc(100% - 120rpx)`,
          marginLeft: '0rpx',
          marginRight: '0rpx',
          flex: 1,
        }"
        @click="handleConstructionRegistration"
      >
        施工登记
      </uv-button>
    </view>
    <bottomBtn
      v-else-if="hasCreateRepair"
      :isShowBack="true"
      class="bottom-btn"
      @click="goRepair"
      label="新建工单"
    />
    <bottomBtn
      v-else-if="hasConstructionRegistration"
      :isShowBack="true"
      class="bottom-btn"
      @click="handleConstructionRegistration"
      label="施工登记"
    />
    <!-- <bottomBtn class="bottom-btn" v-else label="返回" @click="goBack" /> -->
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
// 是否允许施工登记
const hasConstructionRegistration = ref(false)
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

// 施工登记
const handleConstructionRegistration = () => {
  uni.navigateTo({
    url: '/pages-order/engineeringDelivery/constructionRegistration?status=constructionRegistration',
  })
}

// 下拉刷新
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
      console.log('getUserModuleAccessInfo-res', res)
      if (!res.data?.accessTreeList) {
        uni.setStorageSync('eventOrderMenuList_orderTask', JSON.stringify([]))
        uni.setStorageSync('eventOrderMenuList_orderCenter', JSON.stringify([]))
        uni.redirectTo({ url: '/pages/order/index' })
        return
      }

      // 获取新建工单的权限
      const addOrderAccess = res.data.accessTreeList.find((v) => v.accessCode === 'addOrder')
      const hasConstructionRegistrationAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'hasConstructionRegistration',
      )
      hasCreateRepair.value = !!addOrderAccess
      hasConstructionRegistration.value = !!hasConstructionRegistrationAccess

      console.log('hasCreateRepair', hasCreateRepair.value)
      console.log('hasConstructionRegistration', hasConstructionRegistration.value)

      // 工单任务的权限
      const orderTaskAccess = res.data.accessTreeList.find((v) => v.accessCode === 'orderTask')
      if (orderTaskAccess && orderTaskAccess.children) {
        getStatusStat(orderTaskAccess.children)
      } else {
        getStatusStat([])
      }

      // 获取工单中心的权限
      const inspectCenterAccess = res.data.accessTreeList.find(
        (v) => v.accessCode === 'engineeringCenter',
      )
      if (inspectCenterAccess?.children && inspectCenterAccess?.children.length) {
        inspectCenterAccess.children.forEach((v) => {
          v.name = v.accessName
          v.icon = v.accessCode + '.png'
          v.routeName = v.linkPath
        })

        inspectCenterAccess.name = inspectCenterAccess.accessName
        helperList.value = [inspectCenterAccess]
        uni.setStorageSync('engineering_orderCenter', JSON.stringify(helperList.value))
      } else {
        helperList.value = []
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
    const res = await httpGet('/drsp_elf/aggregate/status_stat', { queryType: 2 })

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
      uni.setStorageSync('engineering_orderTask', JSON.stringify(tree))
    }
  } catch (error) {
    console.error(error)
  }
}

// 点击工单项
const onItemClick = (obj, fObj) => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/list?status=${obj.accessCode}&engineerQueryFlag=${
      fObj.accessCode === 'myOrderTasks'
    }&extStatus=${obj.accessCode === 'READY_REVISE' ? 'true' : ''}`,
  })
}

// 点击工单中心项
const helperItemClick = (obj) => {
  const routeName = obj.routeName || ''
  console.log('helperItemClick-routeName', routeName, routeName.replace('EngineeringDelivery', ''))
  if (routeName.length > 0) {
    if (
      ['EngineeringDeliveryAllOrder', 'EngineeringDeliveryParticipationOrder'].includes(routeName)
    ) {
      uni.navigateTo({
        url: `/pages-order/engineeringDelivery/allOrder?from=${routeName
          .replace('EngineeringDelivery', '')
          .toLowerCase()}`,
      })
      return
    }
    if (['EngineerAllEngineering', 'EngineerParticipationEngineering'].includes(routeName)) {
      uni.navigateTo({
        url: `/pages-order/engineeringDelivery/allEngineering?from=${routeName
          .replace('Engineer', '')
          .toLowerCase()}`,
      })
    }
  }
}

// 新建工单
const goRepair = () => {
  uni.navigateTo({ url: '/pages-order/engineeringDelivery/creatOrder' })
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
  if (uni.getStorageSync('engineering_orderTask')) {
    menuList.value = JSON.parse(uni.getStorageSync('engineering_orderTask'))
  }
  if (uni.getStorageSync('engineering_orderCenter')) {
    helperList.value = JSON.parse(uni.getStorageSync('engineering_orderCenter'))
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
.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  height: 144rpx;
  padding: 30rpx;
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
}
.bottomBtn :deep(.uv-button-wrapper) {
  flex-direction: inherit;
  flex: 1;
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
