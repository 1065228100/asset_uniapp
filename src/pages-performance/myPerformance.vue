<route lang="json5">
{
  style: {
    navigationBarTitleText: '我的绩效',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="my-performance">
    <view class="top-content">
      <view class="time-select">
        <view class="fbc">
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
          <view class="flag fcc">
            <image :src="`${IMG_BASE_URL}/performance/airplane.png`" />
            <view>{{ settledFlag ? '已核发' : '未核发' }}</view>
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
      <view class="content fcc">
        <view class="content-item">
          <view class="description">审核绩效</view>
          <view class="total">
            {{ myPerformanceData.engineerApproveScoreTotal }}
          </view>
        </view>
        <view class="content-item">
          <view class="description">修订绩效</view>
          <view class="total">
            {{ formatNumber(myPerformanceData.engineerReviseScoreTotal) }}
            <image
              v-if="myPerformanceData.engineerReviseScoreTotal > 0"
              :src="`${IMG_BASE_URL}/performance/up.png`"
              class="trend"
            />
            <image
              v-if="myPerformanceData.engineerReviseScoreTotal < 0"
              :src="`${IMG_BASE_URL}/performance/down.png`"
              class="trend"
            />
          </view>
        </view>
        <view class="content-item">
          <view class="description">周期绩效</view>
          <view class="total">
            {{ myPerformanceData.engineerScoreTotal }}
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
      <view class="rank-title fc mb-[64rpx]">本月绩效趋势</view>
      <!-- 绩效趋势图表 -->
      <view class="my-performance-chart" v-show="!isShowChartPicker">
        <qiun-data-charts
          v-if="isChartLoad"
          type="line"
          :opts="chartOpts"
          :chartData="chartDataFormatted"
          :ontouch="true"
          :canvas2d="true"
        />
        <uv-empty v-else text="暂无趋势数据" />
      </view>
      <view class="chart-select">
        <text
          class="select-text"
          :style="{
            '--deg': isShowChartPicker ? '-225deg' : '-45deg',
            '--top': isShowChartPicker ? '-2px' : '-7px',
          }"
          @click="onClickChartSelect"
        >
          {{ currentText }}
        </text>

        <uv-picker
          :columns="[chartSelectOptions]"
          keyName="label"
          :defaultIndex="[currentChartIndex]"
          @confirm="onChartConfirm"
          @cancel="onChartCancel"
          ref="chartPicker"
        />
      </view>
    </view>
    <view class="border"></view>

    <!-- 底部返回按钮 -->
    <bottomBtn label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import bottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'MyPerformance',
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const orderType = ref([
  { value: 1, label: '维修单', color: '#4EB584' },
  { value: 3, label: '巡检单', color: '#FFC456' },
  { value: 2, label: '工程单', color: '#FF754D' },
  { value: 4, label: '事项单', color: '#4DB9FF' },
  { value: 5, label: '值守单', color: '#FFB05D' },
])
const currentText = ref('全部')
const defaultTime = ref('')
const isShowPicker = ref(false) // 是否显示弹框
const cycleList = ref([]) // 周期下拉列表
const currentIndex = ref(0)
const lastSelectedIndex = ref(0)
const myPerformanceData = ref({}) // 我的绩效数据
const chartData = ref([]) // 图表数据
const settledFlag = ref(false) // 是否核算
const currentSelectData = ref({}) // 当前选择的图表的下拉
const isChartLoad = ref(false) // 图表是否加载完成
const chartDataFormatted = ref({}) // 格式化后的图表数据
const isShowChartPicker = ref(false) // 是否显示图表选择器
const currentChartIndex = ref(0) // 当前图表选择器索引
const chartSelectOptions = ref([]) // 图表选择器选项

// 图表配置
const chartOpts = ref({
  color: ['#4EB584', '#FFC456', '#FF754D', '#4DB9FF'],
  padding: [15, 10, 0, 15],
  enableScroll: true, // 启用横向滚动
  legend: {
    show: true,
    position: 'bottom',
    itemGap: 20,
    textStyle: {
      color: '#253044',
      fontSize: 14,
    },
  },
  xAxis: {
    disableGrid: true,
    scrollShow: true, // 显示滚动条
    labelCount: 5,
    itemCount: 2, // 限制显示的横坐标数量
    axisLine: false,
    axisTick: false,
  },
  yAxis: {
    gridType: 'dash',
    dashLength: 2,
    axisLine: false,
    axisTick: false,
    title: {
      name: '绩效值',
      color: '#207DF5',
      fontSize: 14,
    },
  },
  extra: {
    line: {
      type: 'straight',
      width: 2,
      activeType: 'hollow',
    },
  },
})

// refs
const picker = ref()
const chartPicker = ref()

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
  } catch (error) {
    console.error('获取周期列表失败:', error)
  }
}

// 获取趋势图数据
const getTrendData = async () => {
  try {
    const userInfo = getUserInfo()
    const params = {
      cycleName: cycleList.value[currentIndex.value].executeCycle,
      // providerId: userInfo.orgId,
      userId: userInfo.userId,
    }
    const res = await httpPost('/drsp_elf/performance/stat/user/trend', params)
    chartData.value = res.data?.result || []
    console.log('getTrendData', chartData.value, res)
  } catch (error) {
    console.error('获取趋势数据失败:', error)
    uni.showToast({ title: '获取趋势数据失败', icon: 'none' })
  }
}

// 点击选择下拉
const onClick = () => {
  picker.value?.open()
}

// 点击确定
const onConfirm = async (value: any) => {
  const selectedItem = value.value[0]
  const index = value.indexs[0]
  defaultTime.value = selectedItem.executeCycleDesc
  picker.value?.close()
  lastSelectedIndex.value = index
  currentIndex.value = index
  await getDetail()
  await getTrendData()
  initChart((currentSelectData.value as any)?.value || '')
}

// 点击取消
const onCancel = () => {
  picker.value?.close()
  currentIndex.value = lastSelectedIndex.value
}

// 获取详情
const getDetail = async () => {
  try {
    const userInfo = getUserInfo()
    const params = {
      cycleName: cycleList.value[currentIndex.value].executeCycle,
      // providerId: userInfo.orgId,
      userId: userInfo.userId,
    }
    const res = await httpPost('/drsp_elf/performance/stat/user', params)
    const data = res.data || {}
    myPerformanceData.value = data || {}
    settledFlag.value = res.data?.settledFlag || false
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 获取工单数量
const getTotal = (type: number) => {
  const data = (myPerformanceData.value as any)?.orderScores || []
  const result = data.find((item: any) => item.orderType === type)
  const num = result?.engineerScoreTotal
  return typeof num === 'number' ? num : '--'
}

// 点击查看详情
const onClickOnSiteDetail = (data?: any) => {
  const query = data
    ? `?time=${defaultTime.value}&type=${data.value}`
    : `?time=${defaultTime.value}`
  uni.navigateTo({
    url: `/pages-performance/lookMyPerformance${query}`,
  })
}

// 点击图表选择器
const onClickChartSelect = () => {
  isShowChartPicker.value = true
  chartPicker.value?.open()
}

// 图表选择器确认
const onChartConfirm = async (value: any) => {
  const selectedItem = value.value[0]
  const index = value.indexs[0]
  currentText.value = selectedItem.label
  isShowChartPicker.value = false
  chartPicker.value?.close()
  currentChartIndex.value = index
  currentSelectData.value = selectedItem
  initChart(selectedItem.value)
}

// 图表选择器取消
const onChartCancel = () => {
  isShowChartPicker.value = false
  chartPicker.value?.close()
}

// 动态计算横坐标显示数量
const calculateItemCount = (dataLength: number) => {
  // 根据数据量动态计算显示数量
  if (dataLength <= 3) return dataLength // 少于3个数据，显示全部
  if (dataLength <= 6) return 4 // 4-6个数据，显示4个
  if (dataLength <= 10) return 5 // 7-10个数据，显示5个
  if (dataLength <= 15) return 6 // 11-15个数据，显示6个
  return 7 // 超过15个数据，显示7个
}

// 初始化图表数据
const initChart = (selectedOrderType = '') => {
  if (!chartData.value || chartData.value.length === 0) {
    isChartLoad.value = false
    return
  }

  let newOrderTypeList = []
  if (selectedOrderType === '') {
    newOrderTypeList = orderType.value
  } else {
    newOrderTypeList = orderType.value.filter((item: any) => item.value === selectedOrderType)
  }

  // 构建series数据
  const series = newOrderTypeList.map((itemX: any) => {
    // 筛选出对应类型的数据组成数组
    const orderScores = chartData.value.map((itemX: any) => itemX.orderScores)
    const finallyData = orderScores.map((itemY: any) => {
      return itemY
        .filter((item: any) => itemX.value === item.orderType)
        .map((itemZ: any) =>
          typeof itemZ.engineerScoreTotal === 'number' ? itemZ.engineerScoreTotal : null,
        )
    })

    // 使用reduce替代flat方法
    const flatData = finallyData.reduce((acc, val) => acc.concat(val), [])

    return {
      name: itemX.label,
      data: flatData,
    }
  })

  // 构建x轴数据
  const categories = chartData.value.map((item: any) => item.name)

  // 动态调整横坐标显示数量
  const dynamicItemCount = calculateItemCount(categories.length)
  chartOpts.value.xAxis.itemCount = dynamicItemCount

  // 格式化为qiun-data-charts需要的格式
  chartDataFormatted.value = {
    categories,
    series,
  }

  isChartLoad.value = true
}

// 返回按钮
const goBack = () => {
  uni.navigateBack()
}

// 初始化图表选择器选项
const initChartSelectOptions = () => {
  chartSelectOptions.value = [{ value: '', label: '全部' }, ...orderType.value]
  currentText.value = '全部'
  currentChartIndex.value = 0
}

// 生命周期
onLoad(async (options) => {
  // 获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}
  defaultTime.value = routeOptions.time || options?.time || ''

  // 初始化图表选择器
  initChartSelectOptions()

  await getList()
  currentIndex.value = cycleList.value.findIndex(
    (item: any) => defaultTime.value === item.executeCycleDesc,
  )
  await getDetail()
  await getTrendData()
  initChart()
})

// 页面显示时重新获取数据
onShow(async () => {
  // 检查是否有新的路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}

  if (routeOptions.time && routeOptions.time !== defaultTime.value) {
    defaultTime.value = routeOptions.time
    currentIndex.value = cycleList.value.findIndex(
      (item: any) => defaultTime.value === item.executeCycleDesc,
    )
    await getDetail()
    await getTrendData()
    initChart((currentSelectData.value as any)?.value || '')
  }
})
</script>

<style scoped lang="scss">
.my-performance {
  height: 100%;

  .top-content {
    padding: 38rpx 30rpx;
    height: 340rpx;
    background: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/my-performance-top-bg.png');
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

      .flag {
        width: 172rpx;
        height: 64rpx;
        background: linear-gradient(
            0,
            #ffffff 0%,
            rgba(214, 221, 236, 0.82) 0%,
            rgba(12, 68, 142, 0) 100%
          ),
          linear-gradient(90deg, rgba(12, 61, 142, 0.03) 0%, rgba(12, 71, 142, 0.13) 100%);
        border-radius: 32rpx 0 0 32rpx;
        border: 2rpx solid #1192fc;
        border-top-color: #fff;
        border-bottom-color: #fff;
        border-left-color: #fff;
        backdrop-filter: blur(2rpx);
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 400;
        font-size: 28rpx;
        color: #ffffff;
        transform: translateX(30rpx);

        image {
          width: 32rpx;
          height: 32rpx;
          margin-right: 4rpx;
        }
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
    max-height: 794rpx;
    position: relative;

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

    .my-performance-chart {
      height: 500rpx;
      // padding-left: 30rpx;
      // padding-bottom: 30rpx;
      width: 100%;
    }

    .chart-select {
      position: absolute;
      right: 30rpx;
      top: 100rpx;

      .select-text {
        position: relative;
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 400;
        font-size: 24rpx;
        color: #333333;
        padding: 12rpx 40rpx 12rpx 20rpx;
        background: #ffffff;
        border: 1rpx solid #e5e5e5;
        border-radius: 8rpx;
        min-width: 120rpx;
        text-align: center;
      }

      .select-text::after {
        position: absolute;
        top: 50%;
        right: 16rpx;
        margin-top: var(--top);
        border: 8rpx solid;
        border-color: transparent transparent #999999 #999999;
        transform: rotate(var(--deg));
        content: '';
      }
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
