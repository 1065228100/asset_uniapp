<route lang="json5">
{
  style: {
    navigationBarTitleText: '数据统计',
    enablePullDownRefresh: true,
    disableScroll: true,
  },
}
</route>
<template>
  <view class="board" v-if="pageLoad">
    <!-- 添加 uv-form 组件来包裹可能使用 uv-form-item 的组件 -->
    <uv-form :model="formModel" ref="boardForm">
      <!-- <pullRefresh
        class="w-full h-full"
        :refreshing="refreshing"
        :isEmpty="false"
        @onRefresh="onRefresh"
      > -->
      <view class="board-bg fbc">
        <image
          :src="IMG_BASE_URL + '/order/board_header_bg.png'"
          mode="aspectFit"
          style="width: 376rpx; height: 334rpx"
        />
      </view>
      <view class="echart">
        <view class="echart-title">
          <text class="title-text">数据统计</text>
          <view class="fc fc-row">
            <view class="changeTime">
              <!-- 时间选择组件 -->
              <TimeSelect
                :defaultTime="timeList"
                :defaultKey="defaultKey"
                @onChange="onTimeChange"
                @update:defaultKey="(val) => (defaultKey = val)"
              />
              <!-- 机构选择组件 -->
              <TreeSelect
                :isShowIncludeChildAll="hasPermission"
                @onChange="onChangeIncludeChildAll"
                @onSelectOrg="onSelectOrg"
              />
            </view>
          </view>
        </view>
        <view
          class="contentCard progressCard"
          :style="{
            marginTop: '32rpx',
            display: 'flex',
            justifyContent: 'space-between',
          }"
        >
          <view>
            <text class="title">工单满意度占比</text>
            <text class="stroke">{{ satisfiedCommentNum }}%</text>
            <text class="order-total">共{{ commentOrderNum }}个工单</text>
          </view>
          <image
            class="progressImg"
            :src="IMG_BASE_URL + '/order/board_title_bg.png'"
            mode="aspectFit"
            style="width: 210rpx; height: 174rpx"
          />
        </view>
        <view class="contentCard" style="margin-top: 32rpx">
          <text class="title">工单完成情况占比</text>
          <view class="charts-box">
            <qiun-data-charts type="ring" :opts="pieOpts" :chartData="pieChartData" />
          </view>
        </view>
        <view class="contentCard" style="margin-top: 32rpx">
          <view class="fbc">
            <text class="title">工单总量对比统计</text>
            <text class="unit">单位（个）</text>
          </view>
          <view class="charts-box">
            <qiun-data-charts type="column" :opts="barOpts" :chartData="barChartData" />
          </view>
        </view>
        <view class="contentCard" style="margin-top: 32rpx; margin-bottom: 120rpx">
          <view class="fbc">
            <text class="title">工单报修趋势分析</text>
            <text class="unit">单位（个）</text>
          </view>
          <view class="charts-box">
            <qiun-data-charts type="line" :opts="lineOpts" :chartData="lineChartData" />
          </view>
        </view>
      </view>
      <!-- </pullRefresh> -->
      <!-- 底部返回按钮 -->
      <!-- <view class="bottomBtn fcc">
        <uv-button
          type="primary"
          text="返回"
          @click="goBack"
          :customStyle="{
            width: '686rpx',
            height: '88rpx',
            borderRadius: '44rpx',
          }"
        />
      </view> -->
    </uv-form>
  </view>

  <!-- Loading状态 -->
  <view v-else class="loading-container fcc">
    <uv-loading-page loading text="加载中..." />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import dayjs from 'dayjs'

import pullRefresh from '@/components/scrollView/pullRefresh.vue'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import TimeSelect from '@/components/FilterOrderTimePriority/components/TimeSelect.vue'

defineOptions({
  name: 'MaintenanceServicesBoard',
})

// 响应式数据
const refreshing = ref(false)
// 初始化时间范围为近30天
const getInitialTimeRange = () => {
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  return [timeFormat(thirtyDaysAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
}
const timeList = ref<string[]>(getInitialTimeRange())
const defaultKey = ref('customize') // 时间选择组件的默认key
const satisfiedCommentNum = ref(0)
const commentOrderNum = ref(0)
const orderTypeObj = { 1: '维修单', 2: '工程单', 3: '巡检单', 4: '事项单' }
const includeChildAll = ref(true)
const customerName = ref('')
const customerId = ref('')
const popupVisible = ref(false)
const hasPermission = ref(true)
const pageLoad = ref(false)

// 添加 uv-form 需要的数据模型（防止报错）
const formModel = ref({
  timeRange: [],
  orgId: '',
})

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 图表数据
const pieChartData = ref({})
const barChartData = ref({})
const lineChartData = ref({})

// 图表配置
const pieOpts = ref({
  rotate: false,
  rotateLock: false,
  color: [
    '#1890FF',
    '#91CB74',
    '#FAC858',
    '#EE6666',
    '#73C0DE',
    '#3CA272',
    '#FC8452',
    '#9A60B4',
    '#ea7ccc',
  ],
  padding: [5, 5, 5, 5],
  dataLabel: true,
  enableScroll: false,
  legend: {
    show: true,
    position: 'bottom',
    lineHeight: 25,
  },
  extra: {
    ring: {
      ringWidth: 60,
      activeOpacity: 0.5,
      activeRadius: 10,
      offsetAngle: 0,
      labelWidth: 15,
      border: true,
      borderWidth: 3,
      borderColor: '#FFFFFF',
      linearType: 'custom',
    },
  },
})

const barOpts = ref({
  color: [
    '#1890FF',
    '#91CB74',
    '#FAC858',
    '#EE6666',
    '#73C0DE',
    '#3CA272',
    '#FC8452',
    '#9A60B4',
    '#ea7ccc',
  ],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: {},
  xAxis: {
    disableGrid: true,
  },
  yAxis: {
    data: [
      {
        min: 0,
      },
    ],
  },
  extra: {
    column: {
      type: 'group',
      width: 30,
      activeBgColor: '#000000',
      activeBgOpacity: 0.08,
    },
  },
})

const lineOpts = ref({
  color: [
    '#1890FF',
    '#91CB74',
    '#FAC858',
    '#EE6666',
    '#73C0DE',
    '#3CA272',
    '#FC8452',
    '#9A60B4',
    '#ea7ccc',
  ],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: {},
  xAxis: {
    disableGrid: true,
  },
  yAxis: {
    data: [
      {
        min: 0,
      },
    ],
  },
  extra: {
    line: {
      type: 'straight',
      width: 2,
    },
  },
})

// 时间格式化显示
const formatTimeDisplay = (val: string) => {
  return timeFormat(val, 'YYYY年MM月DD日')
}

// 刷新数据
const onRefresh = () => {
  refreshing.value = true
  const userInfo = getUserInfo()
  customerId.value = userInfo.orgId
  customerName.value = userInfo.customerName
  // 设置权限 - 检查用户是否有辖内权限
  // hasPermission.value = userInfo.roleNames?.includes('JURISDICTION_REPAIR') || false
  // console.log('用户权限：', userInfo, hasPermission.value)
  // 如果 timeList 为空，则初始化时间范围
  if (timeList.value.length === 0) {
    getMonth()
  }
  getCustomerOrderStat()
}

// 机构选择变化事件
const onChangeIncludeChildAll = (value: boolean) => {
  includeChildAll.value = value
  getCustomerOrderStat()
}

// 机构选择事件
const onSelectOrg = (org: any) => {
  customerId.value = org.id
  customerName.value = org.name
  getCustomerOrderStat()
}

// 时间选择变化事件
const onTimeChange = (timeData: any) => {
  if (timeData && timeData.length === 2) {
    timeList.value = timeData
    getCustomerOrderStat()
  }
}

// 关闭弹窗
const handlePopupClose = () => {
  popupVisible.value = false
}

// 筛选搜索
const filterSerach = (params: any) => {
  timeList.value = params.timeList
  popupVisible.value = false
  getCustomerOrderStat()
}

// 获取今天和之前30天的日期
const getMonth = () => {
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000) // 30天前的日期
  timeList.value = [timeFormat(thirtyDaysAgo, 'YYYY-MM-DD'), timeFormat(today, 'YYYY-MM-DD')]
}

// 获取工单统计
const getCustomerOrderStat = async () => {
  try {
    uni.showLoading({ title: '看板加载中...' })
    const params = {
      customerId: customerId.value,
      beginTime: timeList.value[0],
      endTime: timeList.value[1],
      ignoreProvider: true,
      includeChildAll: includeChildAll.value,
    }

    // 调用真实API接口
    const { data } = await httpPost('/drsp_elf/customer/order/stat', params)

    // 处理工单满意度占比
    const satisfiedRate = data.satisfiedCommentOrderNum / data.commentOrderNum
    commentOrderNum.value = data.commentOrderNum
    if (data.commentOrderNum === 0 || data.satisfiedCommentOrderNum === 0) {
      satisfiedCommentNum.value = 0
    } else {
      satisfiedCommentNum.value = satisfiedRate === 0 ? 0 : Math.floor(satisfiedRate * 100)
    }

    // 处理工单完成情况占比 - 环形饼图
    data.statusStat = data.statusStat || []
    const pieData = data.statusStat.map((item: any) => ({
      name: item.statusDesc,
      value: item.num,
    }))
    pieChartData.value = {
      series: [{ data: pieData }],
    }

    // 柱状图数据填充
    data.typeStat = data.typeStat || []
    const barCategories = data.typeStat.map(
      (item: any) => orderTypeObj[item.orderType as keyof typeof orderTypeObj],
    )
    const barData = data.typeStat.map((item: any) => item.orderNum)
    barChartData.value = {
      categories: barCategories,
      series: [{ name: '工单数量', data: barData }],
    }

    // 折线图数据填充
    data.trendStat = data.trendStat || []

    // 保持所有数据点，但横坐标标签只显示3个避免重叠
    const lineCategories = data.trendStat.map((item: any, index: number) => {
      if (data.trendStat.length <= 3) {
        // 数据量少于等于3个，显示所有标签
        return item.name
      } else {
        // 数据量超过3个，只在特定位置显示标签
        const middleIndex = Math.floor(data.trendStat.length / 2) // 中间位置
        const showLabelIndices = [0, middleIndex, data.trendStat.length - 1] // 显示3个标签：首、中、尾
        return showLabelIndices.includes(index) ? item.name : ''
      }
    })
    const lineData = data.trendStat.map((item: any) => item.orderNum)
    lineChartData.value = {
      categories: lineCategories,
      series: [{ name: '报修数量', data: lineData }],
    }

    uni.hideLoading()
    refreshing.value = false
  } catch (error) {
    refreshing.value = false
    uni.hideLoading()
    uni.showToast({ title: '数据加载失败', icon: 'none' })
  }
}

// 获取用户模块权限信息 - 参考layout.vue
const getUserModuleAccessInfo = async () => {
  try {
    const moduleId = uni.getStorageSync('moduleId')
    if (!moduleId) return replaceIndex()

    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId,
      clientType: 'APP',
    })

    if (!res.data) return replaceIndex()

    uni.setStorageSync('oneMenuAccessInfo', JSON.stringify(res.data.accessTreeList || []))
    pageLoad.value = true

    // 检查当前页面权限
    if (getOneMenuPower({ status: 'MaintenanceServicesBoard', isReplace: true })) {
      onRefresh()
    }
  } catch (error) {
    replaceIndex()
    pageLoad.value = true
  }
}

// 权限检查失败时跳转
const replaceIndex = () => {
  uni.showToast({ title: '您暂无权限', icon: 'none' })
  setTimeout(() => {
    uni.navigateBack()
  }, 1000)
}

// 权限检查函数 - 参考原页面的$getOneMenuPower
const getOneMenuPower = (options: { status: string; isReplace?: boolean }) => {
  try {
    const menuListStr = uni.getStorageSync('oneMenuAccessInfo')
    if (!menuListStr) {
      if (options.isReplace) {
        replaceIndex()
      }
      return false
    }

    const menuList = JSON.parse(menuListStr)
    if (!Array.isArray(menuList)) {
      return false
    }

    const current = menuList.find((item: any) => item.accessCode === options.status)
    if (!current && options.isReplace) {
      replaceIndex()
      return false
    }
    return !!current
  } catch (error) {
    console.error('权限检查失败:', error)
    return false
  }
}

// 返回按钮
const goBack = () => {
  uni.navigateBack()
}

// 页面加载时初始化
onLoad(() => {
  // 先获取用户模块权限信息，然后在权限检查通过后初始化数据
  getUserModuleAccessInfo()
})
</script>
<style lang="scss" scoped>
.board {
  height: 100vh;
  overflow-y: scroll;

  .board-bg {
    width: 100%;
    height: 492rpx;
    background: linear-gradient(98deg, #1ba8fd 0%, #1278fe 100%);
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
    border-radius: 0% 0% 10% 10%;
  }

  .echart {
    margin-top: -390rpx;

    .echart-title {
      .title-text {
        display: block;
        text-align: center;
        font-family: AlimamaFangYuanTiVF;
        font-size: 60rpx;
        color: #fff;
        font-weight: bolder;
      }

      .fc-row {
        justify-content: space-between;
        padding-right: 32rpx;
        height: 100%;
      }

      .changeTime {
        font-size: 28rpx;
        font-family: PingFangSC-Medium;
        color: #ffffff;
        line-height: 40rpx;
        padding-left: 32rpx;
        padding-top: 40rpx;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 20rpx;

        // 覆盖TreeSelect组件的样式，使其适应白色背景
        :deep(.tree-select) {
          background-color: transparent;
          padding: 0;
          .left {
            color: #ffffff;
            image {
              display: none;
            }
            .site-name {
              color: #ffffff;
            }
          }
          .items-center {
            width: 260rpx;
            .label-text {
              color: #ffffff;
            }
            .uv-switch {
              background-color: rgb(120, 177, 250) !important;
            }
          }
        }
        :deep(.uv-switch) {
          background-color: rgb(120, 177, 250);
        }
        // 覆盖TimeSelect组件的样式
        :deep(.time-select) {
          .label {
            color: #ffffff !important;
          }

          .triangle {
            border-top-color: #ffffff !important;
          }
        }
      }
    }

    .contentCard {
      padding: 30rpx;
      margin: 0 32rpx;
      background: #fff;
      border-radius: 20rpx;
      box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
    }

    .progressCard {
      padding: 0;

      .title {
        padding-top: 32rpx;
        padding-left: 32rpx;
      }

      .stroke {
        padding-left: 32rpx;
      }

      .order-total {
        padding-left: 32rpx;
        padding-bottom: 32rpx;
      }
    }

    .title {
      font-size: 26rpx;
      font-family: PingFangSC-Medium;
      color: #333333;
      line-height: 36rpx;
      padding-bottom: 20rpx;
      display: block;
    }

    .stroke {
      font-size: 60rpx;
      font-weight: 600;
      color: #1b77fb;
      line-height: 84rpx;
      padding-bottom: 20rpx;
      display: block;
    }

    .order-total {
      font-size: 26rpx;
      font-weight: 400;
      color: #333333;
      line-height: 36rpx;
      display: block;
    }

    .progressImg {
      width: 210rpx;
      height: 174rpx;
    }

    .unit {
      background: #f8f8f8;
      border-radius: 24rpx;
      padding: 12rpx 16rpx;
      font-size: 24rpx;
      font-weight: 400;
      color: #999999;
    }

    .charts-box {
      width: 100%;
      height: 600rpx;
    }
  }
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx;
  background: #fff;
  border-top: 2rpx solid #f0f0f0;
}

.loading-container {
  width: 100vw;
  height: 100vh;
  background: #f5f5f5;
}
</style>
