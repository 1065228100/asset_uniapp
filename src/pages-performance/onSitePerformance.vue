<route lang="json5">
{
  style: {
    navigationBarTitleText: '站内绩效',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="on-site-performance">
    <view class="top-content">
      <view class="time-select">
        <text
          class="left-text"
          :style="{
            '--deg': isShowPicker ? '-225deg' : '-45deg',
            '--top': isShowPicker ? '-2px' : '-7px',
          }"
          @click="onClick"
        >
          {{ defaultTime }}
        </text>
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
      <view class="content fcc">
        <view class="content-item">
          <view class="description">审核绩效</view>
          <view class="total">
            {{ onsitePerformanceData.engineerApproveScoreTotal }}
          </view>
        </view>
        <view class="content-item">
          <view class="description">修订绩效</view>
          <view class="total">
            {{ formatNumber(onsitePerformanceData.engineerReviseScoreTotal) }}
            <image
              v-if="onsitePerformanceData.engineerReviseScoreTotal > 0"
              :src="`${IMG_BASE_URL}/performance/up.png`"
              class="trend"
            />
            <image
              v-if="onsitePerformanceData.engineerReviseScoreTotal < 0"
              :src="`${IMG_BASE_URL}/performance/down.png`"
              class="trend"
            />
          </view>
        </view>
        <view class="content-item">
          <view class="description">周期绩效</view>
          <view class="total">
            {{ onsitePerformanceData.engineerScoreTotal }}
          </view>
        </view>
      </view>
      <view class="data-view">
        <view class="data-view-title fbc">
          <view class="left-text">数据显示</view>
          <view class="right-text fbc">
            <text class="detail" @click="onClickOnSiteDetail">查看详情</text>
            <image
              class="detail-arrow"
              :src="`${IMG_BASE_URL}/performance/on-site-left-arrow.png`"
            />
          </view>
        </view>

        <view class="order fc">
          <view
            v-for="item in orderType"
            class="order-item mt16"
            :key="item.value"
            @click="onClickOnSiteDetail(item)"
          >
            <view class="num">{{ getTotal(item.value) }}</view>
            <view class="label">{{ item.label }}</view>
          </view>
        </view>
      </view>
    </view>
    <view class="rank">
      <view class="rank-title fc mb16">周期绩效排行</view>
      <view class="table-content">
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="header-cell" style="width: 195rpx">排名</view>
          <view class="header-cell" style="width: 145rpx">工程师</view>
          <view class="header-cell" style="width: 120rpx">绩效值</view>
          <view class="header-cell" style="width: 120rpx">操作</view>
        </view>

        <!-- 表格内容 -->
        <scroll-view scroll-y class="table-body" v-if="tableData.length && !isLoading">
          <view v-for="(item, index) in tableData" :key="index" class="table-row">
            <view class="table-cell" style="width: 195rpx">
              <view
                class="rank-index fcc"
                :class="{
                  'top-one': index === 0,
                  'top-two': index === 1,
                  'top-three': index === 2,
                }"
              >
                {{ index + 1 }}
              </view>
            </view>
            <view class="table-cell" style="width: 145rpx">{{ item.userName || '--' }}</view>
            <view class="table-cell" style="width: 120rpx">
              {{
                [undefined, null].includes(item.engineerScoreTotal) ? '--' : item.engineerScoreTotal
              }}
            </view>
            <view class="table-cell detail" style="width: 120rpx" @click="onClickLookDetail(item)">
              查看详情
            </view>
          </view>
        </scroll-view>

        <uv-empty v-if="!tableData.length && !isLoading" text="暂无数据" />

        <!-- 加载状态覆盖层 -->
        <uv-loading-page :loading="isLoading" loadingText="加载中..." />
      </view>
    </view>
    <view class="border"></view>

    <!-- 底部返回按钮 -->
    <bottomBtn label="返回" @click="goBack" v-show="!isShowPicker" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import bottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'OnSitePerformance',
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const orderType = ref([
  { value: 1, label: '维修单' },
  { value: 3, label: '巡检单' },
  { value: 2, label: '工程单' },
  { value: 4, label: '事项单' },
  { value: 5, label: '值守单' },
])
const defaultTime = ref('')
const isShowPicker = ref(false) // 是否显示弹框
const cycleList = ref([]) // 周期下拉列表
const currentIndex = ref(0)
const lastSelectedIndex = ref(0)
const onsitePerformanceData = ref({}) // 站内绩效
const tableData = ref([]) // 周期绩效排名数据
const isLoading = ref(false) // 表格加载loading

// refs
const picker = ref()

// 数字格式化函数
const formatNumber = (num: any) => {
  if (typeof num === 'number') {
    return num.toLocaleString()
  }
  return num || '--'
}

// 获取时间列表 年月下拉
const getList = async () => {
  try {
    const res = await httpGet('/drsp_elf/performance/stat/cycle/list')
    cycleList.value = res.data?.result || []
    currentIndex.value = cycleList.value.findIndex(
      (item: any) => defaultTime.value === item.executeCycleDesc,
    )
    console.log('cycleList.value', cycleList.value, res, currentIndex.value)
  } catch (error) {
    console.error('获取周期列表失败:', error)
  }
}

// 获取排名
const getRankData = async () => {
  try {
    isLoading.value = true
    const userInfo = getUserInfo()
    const params = {
      cycleName: (cycleList.value[currentIndex.value] as any)?.executeCycle,
      providerId: userInfo.orgId,
    }
    const res = await httpPost('/drsp_elf/performance/stat/provider/user/list', params)
    tableData.value = res.data?.result || []
    console.log('tableData', tableData.value, res)
  } catch (error) {
    console.error('获取排名数据失败:', error)
  } finally {
    isLoading.value = false
  }
}

// 点击选择下拉
const onClick = () => {
  isShowPicker.value = true
  picker.value?.open()
}

// 点击确定
const onConfirm = async (value: any) => {
  console.log('选择的时间:', value)
  const selectedItem = value.value[0]
  const index = value.indexs[0]
  defaultTime.value = selectedItem.executeCycleDesc
  isShowPicker.value = false
  picker.value?.close()
  lastSelectedIndex.value = index
  currentIndex.value = index
  await getDetail()
  await getRankData()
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

// 获取详情
const getDetail = async () => {
  try {
    const userInfo = getUserInfo()
    const params = {
      cycleName: (cycleList.value[currentIndex.value] as any)?.executeCycle,
      providerId: userInfo.orgId,
    }
    const res = await httpPost('/drsp_elf/performance/stat/provider', params)
    const data = res.data || {}
    onsitePerformanceData.value = data || {}
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 获取工单数量
const getTotal = (type: number) => {
  const data = (onsitePerformanceData.value as any)?.orderScores || []
  const result = data.find((item: any) => item.orderType === type)
  const num = result?.engineerScoreTotal
  return typeof num === 'number' ? num : '--'
}

// 点击查看人员的详情
const onClickLookDetail = (row: any) => {
  uni.navigateTo({
    url: `/pages-performance/lookPersonPerformanceDetail?time=${defaultTime.value}&userName=${row.userName}&userId=${row.userId}&providerId=${row.providerId}`,
  })
}

// 点击查看站内详情
const onClickOnSiteDetail = (data?: any) => {
  const query = data
    ? `?time=${defaultTime.value}&type=${data.value}`
    : `?time=${defaultTime.value}`
  uni.navigateTo({
    url: `/pages-performance/lookOnSitePerformanceDetail${query}`,
  })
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

  await getList()
  await getDetail()
  await getRankData()
})

// 页面显示时重新获取数据
onShow(async () => {
  // 检查是否有新的路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}

  if (routeOptions.time && routeOptions.time !== defaultTime.value) {
    defaultTime.value = routeOptions.time
    await getList()
    await getDetail()
    await getRankData()
  }
})
</script>

<style scoped lang="scss">
.on-site-performance {
  height: 100%;

  .top-content {
    padding: 38rpx 30rpx;
    height: 340rpx;
    background: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/on-site-top-bg.png');
    background-repeat: no-repeat;
    background-size: cover;

    .time-select {
      margin-bottom: 44rpx;

      .left-text {
        position: relative;
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 500;
        font-size: 28rpx;
        color: #ffffff;
      }

      .left-text::after {
        position: absolute;
        top: 50%;
        right: -36rpx;
        margin-top: var(--top);
        border: 10rpx solid;
        border-color: transparent transparent #dcdee0 #dcdee0;
        transform: rotate(var(--deg));
        opacity: 0.8;
        content: '';
      }
    }

    .content {
      margin-bottom: 36rpx;

      .content-item {
        text-align: center;
        height: 116rpx;
        width: 33%;

        .total {
          font-family: PingFang-Light;
          font-weight: 400;
          font-size: 28rpx;
          color: #ffffff;

          .trend {
            width: 16rpx;
            height: 24rpx;
          }
        }

        .description {
          font-family: PingFang-Bold;
          font-weight: 500;
          font-size: 32rpx;
          color: #ffffff;
          margin-bottom: 24rpx;
        }

        .on-site-performance-total {
          color: #0c84ff;
        }

        .my-performance-total {
          color: #ff8025;
        }
      }

      .border {
        width: 2rpx;
        background: #dfedff;
      }
    }

    .data-view {
      height: 232rpx;
      background: #ffffff;
      border-radius: 12rpx;
      border: 2rpx solid #ffffff;

      .data-view-title {
        padding: 18rpx 30rpx;
        height: 80rpx;
        box-sizing: border-box;
        background: linear-gradient(90deg, #ffead8 0%, #fff9f6 100%);
        border-radius: 12rpx;
        border-image: linear-gradient(90deg, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.4)) 1 1;

        .left-text {
          font-family: PingFang-Bold;
          font-weight: 500;
          font-size: 32rpx;
          color: #ab4212;
        }

        .right-text {
          .detail {
            font-family: PingFang-Regular;
            font-weight: 400;
            font-size: 24rpx;
            color: #333333;
            margin-right: 8rpx;
          }

          image {
            width: 10rpx;
            height: 16rpx;
          }
        }
      }

      .order {
        .order-item {
          width: 25%;
          text-align: center;

          .num {
            margin-bottom: 16rpx;
            font-family: din_alternate_bold;
            font-weight: bold;
            font-size: 36rpx;
            color: #333333;
          }

          .label {
            font-family: PingFang-Regular;
            font-weight: 400;
            font-size: 28rpx;
            color: #999999;
          }
        }
      }
    }
  }

  .rank {
    margin: 120rpx 30rpx 0;
    background-color: #fff;
    max-height: calc(100% - 540rpx);
    height: calc(100% - 540rpx);

    .rank-title {
      height: 80rpx;
      padding-left: 30rpx;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 32rpx;
      color: #204681;
      background: linear-gradient(90deg, #d8eaff 0%, #f6f7ff 100%);
      border-radius: 12rpx;
      border-image: linear-gradient(90deg, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.4)) 1 1;
    }

    .table-content {
      max-height: calc(100% - 120rpx);
    }

    .table-header {
      display: flex;
      background-color: #f8f8f8;
      position: sticky;
      top: 0;
      z-index: 1;

      .header-cell {
        padding: 20rpx;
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
      padding: 24rpx;
      font-family: PingFang-Regular;
      font-weight: 400;
      font-size: 24rpx;
      color: #666666;
      text-align: center;
      // border-right: 1rpx solid #e5e5e5;

      &:last-child {
        border-right: none;
      }

      &.detail {
        font-family: PingFang-Regular;
        font-weight: 400;
        font-size: 24rpx;
        color: #007bff;
      }
    }

    .rank-index {
      width: 48rpx;
      height: 48rpx;
      background: #f2f7ff;
      border-radius: 50%;
      margin: 0 auto;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 28rpx;
      color: #333333;
    }

    .top-one {
      background: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/first.png');
      background-repeat: no-repeat;
      background-size: contain;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 28rpx;
      color: #ffffff;
      line-height: 40rpx;
      text-shadow: 0 4rpx 8rpx rgba(222, 140, 0, 0.6);
    }

    .top-two {
      background: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/second.png');
      background-repeat: no-repeat;
      background-size: contain;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 28rpx;
      color: #ffffff;
      line-height: 40rpx;
      text-shadow: 0 4rpx 8rpx rgba(222, 140, 0, 0.6);
    }

    .top-three {
      background: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/third.png');
      background-repeat: no-repeat;
      background-size: contain;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 28rpx;
      color: #ffffff;
      line-height: 40rpx;
      text-shadow: 0 4rpx 8rpx rgba(222, 140, 0, 0.6);
    }
  }

  .border {
    height: 2rpx;
    background: #f6f6f6;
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

.mt16 {
  margin-top: 32rpx;
}

.mb16 {
  margin-bottom: 32rpx;
}
</style>
