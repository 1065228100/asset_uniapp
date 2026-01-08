<route lang="json5">
{
  style: {
    navigationBarTitleText: '我的绩效详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="look-my-performance-detail" :style="{ '--height': isShowBack ? '144rpx' : '0rpx' }">
    <view>
      <view class="left-text fbc">
        <view @click="onClick">
          <text>{{ defaultTime }}</text>
          <view class="i-carbon:chevron-down" style="margin-left: 8rpx"></view>
        </view>
        <view
          class="flag fcc"
          :style="{
            '--bg': settledFlag ? '#eafff5' : '#FFF1ED',
            '--color': settledFlag ? '#4EB584' : '#FF754D',
          }"
        >
          <image v-if="settledFlag" :src="`${IMG_BASE_URL}/performance/green-airplane.png`" />
          <image v-else :src="`${IMG_BASE_URL}/performance/orange-airplane.png`" />
          <view>{{ settledFlag ? '已核发' : '未核发' }}</view>
        </view>
      </view>

      <uv-picker
        :columns="[cycleList]"
        keyName="executeCycleDesc"
        :defaultIndex="[currentIndex]"
        @confirm="onConfirm"
        @cancel="onCancel"
        @close="onClose"
        ref="picker"
      />
    </view>
    <view class="divider"></view>
    <uv-tabs
      class="tab"
      :current="activeTab"
      :activeColor="'#0D82FC'"
      @change="onClickTab"
      :list="orderTabList"
      keyName="label"
    ></uv-tabs>

    <!-- Tab内容 -->
    <view class="tab-content fbc">
      <view class="tab-content-item fbc">
        <view class="tab-content-item-left">
          <view class="text">工单数量</view>
          <view class="num">{{ detail.orderNum }}</view>
        </view>
        <view class="tab-content-item-right">
          <image :src="`${IMG_BASE_URL}/performance/order-num.png`" />
        </view>
      </view>

      <view class="tab-content-item fbc">
        <view class="tab-content-item-left">
          <view class="text">绩效值</view>
          <view class="num">
            {{ detail.engineerScoreTotal }}
          </view>
        </view>
        <view class="tab-content-item-right">
          <image :src="`${IMG_BASE_URL}/performance/engineering-performance.png`" />
        </view>
      </view>
    </view>
    <view class="table">
      <view class="table-content">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="header-cell" style="width: 195rpx">工单号</view>
          <view class="header-cell" style="width: 145rpx">时间</view>
          <view class="header-cell" style="width: 120rpx">来源</view>
          <view class="header-cell" style="width: 120rpx">绩效值</view>
        </view>

        <!-- 表格内容 -->
        <scroll-view scroll-y class="table-body" v-if="tableData.length && !isLoading">
          <view v-for="(item, index) in tableData" :key="index" class="table-row mb16">
            <view
              class="table-cell orderNo center"
              style="width: 195rpx"
              @click="onClickOrderNo(item)"
            >
              {{ item.orderNo || '--' }}
            </view>
            <view class="table-cell center" style="width: 145rpx">
              {{ item.createTime ? timeFormat(item.createTime * 1, 'YYYY-MM-DD') : '--' }}
            </view>
            <view class="table-cell center" style="width: 120rpx">
              {{
                item.allocationType
                  ? item.allocationType === 1
                    ? '审核'
                    : item.allocationType === 2
                      ? '修订'
                      : '--'
                  : '--'
              }}
            </view>
            <view class="table-cell center" style="width: 120rpx">
              {{ item.engineerFactorScore }}
            </view>
          </view>
        </scroll-view>

        <uv-empty v-if="!tableData.length && !isLoading" text="暂无数据" />
      </view>
      <view style="height: 2rpx; background: #f6f6f6"></view>

      <!-- 加载状态覆盖层 -->
      <uv-loading-page :loading="isLoading" loadingText="加载中..." />
    </view>

    <!-- 底部返回按钮 - 根据设备类型判断是否显示 -->
    <BottomBtn v-if="isShowBack && !isShowPicker" label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import BottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'LookMyPerformance',
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const defaultTime = ref('') // 默认显示时间
const settledFlag = ref(false) // 是否核算
const isShowPicker = ref(false) // 是否显示弹框
const cycleList = ref([]) // 周期下拉列表
const currentIndex = ref(0)
const lastSelectedIndex = ref(0)
const tableData = ref([]) // 周期绩效排名数据
const isLoading = ref(false) // 表格加载loading
const activeTab = ref(1)
const orderTabList = ref([
  { value: 1, label: '维修绩效' },
  { value: 3, label: '巡检绩效' },
  { value: 4, label: '事项绩效' },
  { value: 2, label: '工程绩效' },
  { value: 5, label: '值守绩效' },
])
const detail = ref({}) // 详情数量
const type = ref('') // 工单类型
const isShowBack = ref(false) // 根据当前机型判断是否显示返回按钮

// refs
const picker = ref()

// 获取设备类型判断是否显示返回按钮
// const getMobileOperatingSystem = () => {
//   const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera
//   if (/android/i.test(userAgent)) {
//     return 'Android'
//   }
//   if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
//     return 'iOS'
//   }
//   return 'unknown'
// }

// 点击选择下拉
const onClick = () => {
  isShowPicker.value = true
  picker.value?.open()
}

// 点击订单号
const onClickOrderNo = (row: any) => {
  if (row.linkInfo) {
    uni.navigateTo({
      url: row.linkInfo,
    })
  }
}

// 点击确定
const onConfirm = async (value: any) => {
  const selectedItem = value.value[0]
  const index = value.indexs[0]
  defaultTime.value = selectedItem.executeCycleDesc
  isShowPicker.value = false
  picker.value?.close()
  lastSelectedIndex.value = index
  currentIndex.value = index
  await getDetail()
}

// 点击取消
const onCancel = () => {
  isShowPicker.value = false
  picker.value?.close()
  currentIndex.value = lastSelectedIndex.value
}

// 弹窗关闭
const onClose = () => {
  isShowPicker.value = false
}

// 获取时间列表 年月下拉
const getList = async () => {
  try {
    const res = await httpGet('/drsp_elf/performance/stat/cycle/list')
    cycleList.value = res.data?.result || []
  } catch (error) {
    console.error('获取周期列表失败:', error)
  }
}

// 点击切换tab
const onClickTab = (tabInfo: any) => {
  console.log('点击切换tab', tabInfo)
  // tabInfo 包含 { value, label, rect, index } 等属性
  activeTab.value = tabInfo.index
  getDetail()
}

// 获取详情
const getDetail = async () => {
  try {
    isLoading.value = true
    const userInfo = getUserInfo()
    const orderType = orderTabList.value[activeTab.value].value
    const params = {
      cycleName: (cycleList.value[currentIndex.value] as any)?.executeCycle,
      fillRecord: true,
      orderType,
      // providerId: userInfo.orgId,
      userId: userInfo.userId,
    }

    const res = await httpPost('/drsp_elf/performance/stat/user', params)
    const data = res.data || {}
    detail.value = data || {}
    tableData.value = data.records || []
    settledFlag.value = res.data?.settledFlag || false
  } catch (error) {
    console.error('获取详情失败:', error)
  } finally {
    isLoading.value = false
  }
}

// 返回按钮
const goBack = () => {
  uni.navigateBack()
}

// 生命周期
onLoad(async (options) => {
  // 设置是否显示返回按钮
  // isShowBack.value = getMobileOperatingSystem() === 'Android'

  // 获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}
  defaultTime.value = routeOptions.time || options?.time || ''
  type.value = routeOptions.type || options?.type || ''

  const foundIndex = orderTabList.value.findIndex(
    (item: any) => `${item.value}` === `${type.value}`,
  )
  activeTab.value = foundIndex !== -1 ? foundIndex : 0

  await getList()
  currentIndex.value = cycleList.value.findIndex(
    (item: any) => defaultTime.value === item.executeCycleDesc,
  )
  await getDetail()
})
</script>

<style scoped lang="scss">
.look-my-performance-detail {
  background-color: #f4f3f8;
  height: calc(100% - var(--height));

  .left-text {
    height: 80rpx;
    padding: 0 30rpx;
    font-family: PingFang-Regular;
    font-weight: 400;
    font-size: 32rpx;
    color: #333333;
    background-color: #fff;

    .flag {
      width: 156rpx;
      height: 56rpx;
      background: var(--bg);
      color: var(--color);
      border-radius: 8rpx;
      font-family: PingFang-Regular;
      font-weight: 400;
      font-size: 28rpx;

      image {
        width: 32rpx;
        height: 32rpx;
        margin-right: 4rpx;
      }
    }
  }

  .user-name {
    font-family: PingFang-Bold;
    font-size: 40rpx;
    color: #333333;
  }

  .divider {
    border: 2rpx solid #f2f2f2;
  }

  .tab-content {
    padding: 24rpx 30rpx;
    background: #fff;
    gap: 26rpx;

    .tab-content-item {
      width: calc((100% - 86rpx) / 2);
      padding: 24rpx 30rpx;
      height: 138rpx;
      background: #f3f9ff;
      border-radius: 12rpx;

      .tab-content-item-left {
        .text {
          font-family: PingFang-Regular;
          font-weight: 400;
          font-size: 28rpx;
          color: #666666;
          margin-bottom: 16rpx;
        }

        .num {
          font-family: din_alternate_bold;
          font-weight: bold;
          font-size: 36rpx;
          color: #007bff;
        }
      }

      .tab-content-item-right {
        image {
          height: 90rpx;
          width: 90rpx;
        }
      }
    }
  }

  .table {
    margin: 0 20rpx;
    background-color: #fff;
    max-height: calc(100% - 400rpx);
    height: calc(100% - 400rpx);

    .table-content {
      max-height: calc(100% - 20rpx);
    }

    .table-header {
      display: flex;
      background-color: #f1f5fe;
      position: sticky;
      top: 0;
      z-index: 1;

      .header-cell {
        padding: 24rpx 16rpx;
        font-family: PingFang-Heavy;
        color: #333333;
        font-weight: 600;
        font-size: 28rpx;
        text-align: center;
        // border-right: 1rpx solid #e5e5e5;

        &:last-child {
          border-right: none;
        }
      }
    }

    .table-body {
      max-height: calc(100% - 80rpx);
    }

    .table-row {
      display: flex;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }
    }

    .table-cell {
      padding: 24rpx 16rpx;
      font-family: PingFang-Regular;
      font-weight: 400;
      font-size: 24rpx;
      color: #666666;
      text-align: center;
      // border-right: 1rpx solid #e5e5e5;
      word-wrap: break-word;

      &:last-child {
        border-right: none;
      }

      &.orderNo {
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 400;
        font-size: 24rpx;
        color: #007bff;
        cursor: pointer;
      }

      &.center {
        text-align: center;
      }
    }
  }
}

// 添加缺失的样式类
.mb16 {
  margin-bottom: 32rpx;
}

.center {
  text-align: center;
}

// 工具类样式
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
