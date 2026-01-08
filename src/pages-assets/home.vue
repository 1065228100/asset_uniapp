<!-- 资产管理-首页 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '资产管理',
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
                <view class="item-iocn-bg fcc" :style="{ backgroundColor: childItem.color }">
                  <view :class="[childItem.icon, 'w-38rpx h-38rpx text-white']"></view>
                </view>
                <view class="content-item-list-title">
                  {{ childItem.name || '--' }}
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </pullRefresh>
    <!-- <bottomBtn class="bottom-btn" label="返回" @click="goBack" /> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import pullRefresh from '@/components/scrollView/pullRefresh.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet } from '@/utils/http'

// 资产管理列表
const helperList = ref([])
// 加载状态
const loading = ref(false)

// 返回上一页
const goBack = () => {
  uni.navigateBack()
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
        uni.setStorageSync('assetManageMenuList', JSON.stringify([]))
        uni.redirectTo({ url: '/pages/order/index' })
        return
      }

      // 定义所有可能的资产管理模块
      const allAssetModules = [
        {
          accessCode: 'inStoreList',
          icon: 'i-carbon-container-image-push',
          color: '#4A90E2',
          name: '设备入库',
          desc: '设备入库登记管理',
          route: '/pages-assets/inStoreList/index',
        },
        {
          accessCode: 'outStoreList',
          icon: 'i-carbon-container-image-pull',
          color: '#7ED321',
          name: '设备出库',
          desc: '设备出库记录管理',
          route: '/pages-assets/outStoreList/index',
        },
        {
          accessCode: 'storeRecordList',
          icon: 'i-carbon-container-image-push-pull',
          color: '#F5A623',
          name: '出入库台账',
          desc: '设备出入库记录',
          route: '/pages-assets/storeRecordList/index',
        },
        {
          accessCode: 'checkOrderList',
          icon: 'i-carbon-3d-curve-auto-colon',
          color: '#50C8FF',
          name: '资产摸底',
          desc: '现场安装设备初始录入',
          route: '/pages-assets/checkOrderList/index',
        },
      ]

      // 根据权限过滤模块
      const authorizedModules = allAssetModules.filter((module) =>
        res.data.accessTreeList.some((access) => access.accessCode === module.accessCode),
      )

      if (authorizedModules.length > 0) {
        helperList.value = [
          {
            name: '资产管理',
            children: authorizedModules,
          },
        ]
        uni.setStorageSync('assetManageMenuList', JSON.stringify(helperList.value))
      } else {
        helperList.value = []
        uni.setStorageSync('assetManageMenuList', JSON.stringify([]))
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

// 点击资产管理项
const helperItemClick = (obj: any) => {
  if (obj.route) {
    uni.navigateTo({
      url: obj.route,
    })
  } else {
    uni.showToast({
      title: '功能暂未开放',
      icon: 'none',
    })
  }
}

// 初始化
onShow(() => {
  // 防止抖屏
  if (uni.getStorageSync('assetManageMenuList')) {
    helperList.value = JSON.parse(uni.getStorageSync('assetManageMenuList'))
  }
  getUserModuleAccessInfo()
})
</script>

<style lang="scss" scoped>
.home {
  height: 100%;
  box-sizing: border-box;
  padding: 0 32rpx;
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
      }

      .item-iocn-bg {
        flex-shrink: 0;
        width: 72rpx;
        height: 72rpx;
        border-radius: 50%;
        font-family: DINAlternate, DINAlternate;
        font-family: PingFangSC-Bold;
        font-size: 32rpx;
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
</style>