<route lang="json5">
{
  style: {
    navigationBarTitleText: '交通补贴绩效详情',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="traffic-performance-detail">
    <view>
      <view class="left-text fbc">
        <view @click="onClick">
          <text>{{ defaultTime }}</text>
          <view class="i-carbon:chevron-down" style="margin-left: 8rpx"></view>
        </view>
      </view>

      <uv-picker
        :columns="[cycleList]"
        keyName="executeCycleDesc"
        :defaultIndex="[currentIndex]"
        @confirm="onConfirm"
        @cancel="onCancel"
        ref="picker"
      />
    </view>
    <view class="divider"></view>
    <view class="table">
      <view class="table-content">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="header-cell" style="width: 195rpx">工单号</view>
          <view class="header-cell" style="width: 145rpx">工单类型</view>
          <view class="header-cell" style="width: 120rpx">补贴公里总数</view>
          <view class="header-cell" style="width: 120rpx">补贴金额总数</view>
        </view>

        <!-- 表格内容 -->
        <scroll-view scroll-y class="table-body" v-if="tableData.length && !isLoading">
          <view v-for="(item, index) in tableData" :key="index" class="table-row">
            <view class="table-cell orderNo" style="width: 195rpx" @click="onClickOrderNo(item)">
              {{ item.orderNo || '--' }}
            </view>
            <view class="table-cell" style="width: 145rpx">
              {{ item.orderTypeDesc || '--' }}
            </view>
            <view class="table-cell" style="width: 120rpx">
              {{ item.originalCount || '--' }}
            </view>
            <view class="table-cell" style="width: 120rpx">
              {{ item.subsidyScore || '--' }}
            </view>
          </view>
        </scroll-view>

        <uv-empty v-if="!tableData.length && !isLoading" text="暂无数据" />
      </view>
      <view style="height: 2rpx; background: #f6f6f6"></view>

      <!-- 加载状态覆盖层 -->
      <uv-loading-page :loading="isLoading" loadingText="加载中..." />
    </view>

    <!-- 底部返回按钮 -->
    <bottomBtn class="bottom-btn" label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import bottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'TrafficPerformance',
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
const isMy = ref(false) // 是否是我的

// refs
const picker = ref()

// 点击选择下拉
const onClick = () => {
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
  console.log('选择的时间:', value)
  const selectedItem = value.value[0] // 第一列的选中项
  const index = value.indexs[0] // 第一列的选中索引
  defaultTime.value = selectedItem.executeCycleDesc
  picker.value?.close()
  lastSelectedIndex.value = index
  currentIndex.value = index
  await getDetail()
}

// 点击取消
const onCancel = () => {
  picker.value?.close()
  currentIndex.value = lastSelectedIndex.value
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

// 获取详情
const getDetail = async () => {
  try {
    isLoading.value = true
    const userInfo = getUserInfo()
    const params = {
      cycleName: (cycleList.value[currentIndex.value] as any)?.executeCycle,
      providerId: userInfo.orgId,
      userId: isMy.value ? userInfo.userId : '',
    }

    const res = await httpPost('/drsp_elf/performance/stat/provider/subsidy/list', params)
    const data = res.data || {}
    tableData.value = data.result || []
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
  // 获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}

  defaultTime.value = routeOptions.time || options?.time || ''
  isMy.value = routeOptions.isMy === 'true' || options?.isMy === 'true'

  await getList()
  currentIndex.value = cycleList.value.findIndex(
    (item: any) => defaultTime.value === item.executeCycleDesc,
  )
  await getDetail()
})
</script>

<style scoped lang="scss">
.traffic-performance-detail {
  background-color: #f4f3f8;
  height: 100%;

  .left-text {
    height: 80rpx;
    padding: 0 30rpx;
    font-family: PingFang-Regular;
    font-weight: 400;
    font-size: 32rpx;
    color: #333333;
    background-color: #fff;
  }

  .divider {
    border: 2rpx solid #f2f2f2;
  }

  .table {
    margin: 0 20rpx 120rpx 20rpx;
    background-color: #fff;
    max-height: calc(100% - 320rpx);
    height: calc(100% - 320rpx);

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
      }
    }
  }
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
