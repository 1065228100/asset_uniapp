<route lang="json5">
{
  style: {
    navigationBarTitleText: '绩效管理',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="performance-management" v-if="hasAuth">
    <!-- 顶部时间选择区域 -->
    <view class="header fbc">
      <view class="left-text" @click="onClick">
        {{ defaultTime }}
      </view>

      <!-- 时间选择弹窗 -->
      <uv-picker
        :columns="[cycleList]"
        keyName="executeCycleDesc"
        :defaultIndex="[currentIndex]"
        @confirm="onConfirm"
        @cancel="onCancel"
        @close="onClose"
        ref="picker"
      />

      <view class="fcc">
        <image
          class="img mr-16rpx"
          :src="`${IMG_BASE_URL}/performance/left-arrow-disabled.png`"
          v-if="currentIndex === cycleList.length - 1"
        />
        <image
          class="img mr-16rpx"
          :src="`${IMG_BASE_URL}/performance/left-arrow.png`"
          @click="onClickPre"
          v-else
        />

        <image
          class="img"
          :src="`${IMG_BASE_URL}/performance/right-arrow-disabled.png`"
          v-if="currentIndex === 0"
        />
        <image
          class="img"
          :src="`${IMG_BASE_URL}/performance/right-arrow.png`"
          @click="onClickNext"
          v-else
        />
      </view>
    </view>

    <view class="bottom">
      <!-- 站内绩效 -->
      <view class="box on-site-performance-bg" v-if="isShowOnSitePerformance">
        <view class="title fbc">
          <view>
            <view class="title-text">
              {{ getAccessName('OnSitePerformance') }}
            </view>
            <view class="subscript" :style="{ '--color': '#204681' }"></view>
          </view>
          <image
            class="detail-arrow"
            :src="`${IMG_BASE_URL}/performance/on-site-left-arrow.png`"
            @click="onJumpOnSite"
          />
        </view>
        <view class="content fc">
          <view class="content-item">
            <view class="total">
              {{ onsitePerformanceData.engineerApproveScoreTotal }}
            </view>
            <view class="description">审核绩效</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total">
              {{ formatNumber(onsitePerformanceData.engineerReviseScoreTotal) }}
            </view>
            <view class="description">修订绩效</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total on-site-performance-total">
              {{ onsitePerformanceData.engineerScoreTotal }}
            </view>
            <view class="description">周期绩效</view>
          </view>
        </view>
      </view>

      <!-- 我的绩效 -->
      <view class="box my-performance" v-if="isShowMyPerformance">
        <view class="title fbc">
          <view>
            <view class="title-text">
              {{ getAccessName('MyPerformance') }}
            </view>
            <view class="subscript" :style="{ '--color': '#AB4212' }"></view>
          </view>
          <image
            class="detail-arrow"
            :src="`${IMG_BASE_URL}/performance/on-site-left-arrow.png`"
            @click="onJumpMy"
          />
        </view>
        <view class="content fc">
          <view class="content-item">
            <view class="total">
              {{ myPerformanceData.engineerApproveScoreTotal }}
            </view>
            <view class="description">审核绩效</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total">
              {{ formatNumber(myPerformanceData.engineerReviseScoreTotal) }}
            </view>
            <view class="description">修订绩效</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total my-performance-total">
              {{ myPerformanceData.engineerScoreTotal }}
            </view>
            <view class="description">周期绩效</view>
          </view>
        </view>
      </view>

      <!-- 交通补贴 -->
      <view class="box on-site-performance-bg" v-if="isShowTrafficPerformance">
        <view class="title fbc">
          <view>
            <view class="title-text">
              {{ getAccessName('TrafficPerformance') }}
            </view>
            <view class="subscript" :style="{ '--color': '#204681' }"></view>
          </view>
          <image
            class="detail-arrow"
            :src="`${IMG_BASE_URL}/performance/on-site-left-arrow.png`"
            @click="onJumpTraffic('')"
          />
        </view>
        <view class="content fc">
          <view class="content-item">
            <view class="total">
              {{ trafficPerformanceData.orderNum }}
            </view>
            <view class="description">补贴工单数</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total">
              {{ formatNumber(trafficPerformanceData.originalCount) }}
            </view>
            <view class="description">补贴公里总数</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total on-site-performance-total">
              {{ formatNumber(trafficPerformanceData.subsidyScoreTotal) }}
            </view>
            <view class="description">补贴金额总数</view>
          </view>
        </view>
      </view>

      <!-- 我的交通补贴 -->
      <view class="box my-performance" v-if="isShowMyTrafficPerformance">
        <view class="title fbc">
          <view>
            <view class="title-text">
              {{ getAccessName('MyTrafficPerformance') }}
            </view>
            <view class="subscript" :style="{ '--color': '#AB4212' }"></view>
          </view>
          <image
            class="detail-arrow"
            :src="`${IMG_BASE_URL}/performance/on-site-left-arrow.png`"
            @click="onJumpTraffic(true)"
          />
        </view>
        <view class="content fc">
          <view class="content-item">
            <view class="total">
              {{ myTrafficPerformanceData.orderNum }}
            </view>
            <view class="description">补贴工单数</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total">
              {{ formatNumber(myTrafficPerformanceData.originalCount) }}
            </view>
            <view class="description">补贴公里总数</view>
          </view>
          <view class="border"></view>
          <view class="content-item">
            <view class="total my-performance-total">
              {{ formatNumber(myTrafficPerformanceData.subsidyScoreTotal) }}
            </view>
            <view class="description">补贴金额总数</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部返回按钮 -->
    <bottomBtn class="bottom-btn" label="返回" @click="goBack" v-show="!isShowPicker" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import bottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'PerformanceManagement',
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const isShowPicker = ref(false) // 是否显示弹框
const cycleList = ref([]) // 周期下拉列表
const defaultTime = ref('') // 默认选中的时间
const lastSelectedIndex = ref(0)
const currentIndex = ref(0)
const myPerformanceData = ref({}) // 我的绩效
const onsitePerformanceData = ref({}) // 站内绩效
const isShowMyPerformance = ref(false) // 是否显示我的绩效
const isShowOnSitePerformance = ref(false) // 是否显示站内绩效
const hasAuth = ref(false) // 当前页面是否有权限
const isShowTrafficPerformance = ref(false) // 是否显示交通补贴
const trafficPerformanceData = ref({}) // 交通补贴
const isShowMyTrafficPerformance = ref(false) // 是否显示我的交通补贴
const myTrafficPerformanceData = ref({}) // 我的交通补贴
const accessTreeList = ref([]) // 权限列表

// refs
const picker = ref()

// 数字格式化函数
const formatNumber = (num: any) => {
  if (typeof num === 'number') {
    return num.toLocaleString()
  }
  return num || '--'
}

// 获取权限名称
const getAccessName = (accessCode: string) => {
  const accessName = accessTreeList.value.find(
    (item: any) => item.accessCode === accessCode,
  )?.accessName
  return accessName || '--'
}

// 点击选择下拉
const onClick = () => {
  isShowPicker.value = true
  picker.value?.open()
}

// 点击上一个
const onClickPre = () => {
  lastSelectedIndex.value = currentIndex.value
  const newIndex = lastSelectedIndex.value + 1
  // 判断是否超出边界
  currentIndex.value =
    newIndex >= cycleList.value.length - 1 ? cycleList.value.length - 1 : newIndex
  defaultTime.value =
    cycleList.value.length === 0 ? '' : cycleList.value[currentIndex.value].executeCycleDesc
  getDetail()
}

// 点击下一个
const onClickNext = () => {
  lastSelectedIndex.value = currentIndex.value
  const newIndex = lastSelectedIndex.value - 1
  // 判断是否超出边界
  currentIndex.value = newIndex <= 0 ? 0 : newIndex
  defaultTime.value =
    cycleList.value.length === 0 ? '' : cycleList.value[currentIndex.value].executeCycleDesc
  getDetail()
}

// 点击确定
const onConfirm = (value: any) => {
  console.log('点击确定:', value)
  const selectedItem = value.value[0] // 第一列的选中项
  const index = value.indexs[0] // 第一列的选中索引
  defaultTime.value = selectedItem.executeCycleDesc
  isShowPicker.value = false
  picker.value?.close()
  lastSelectedIndex.value = index
  currentIndex.value = index
  getDetail()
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
    defaultTime.value =
      cycleList.value.length === 0 ? '' : cycleList.value[currentIndex.value].executeCycleDesc
  } catch (error) {
    console.error('获取周期列表失败:', error)
  }
}

// 获取权限
const getAuth = async () => {
  try {
    // 获取路由参数
    const moduleId = uni.getStorageSync('moduleId') || ''

    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId,
      clientType: 'APP',
    })

    const accessTreeListData = res.data?.accessTreeList
    hasAuth.value = !!accessTreeListData
    accessTreeList.value = accessTreeListData || []

    // 当前页面是否有权限
    if (!hasAuth.value) {
      uni.redirectTo({ url: '/pages/404/index' })
      return
    }

    isShowMyPerformance.value = accessTreeListData.some(
      (item: any) => item.accessCode === 'MyPerformance',
    )
    isShowOnSitePerformance.value = accessTreeListData.some(
      (item: any) => item.accessCode === 'OnSitePerformance',
    )
    isShowTrafficPerformance.value = accessTreeListData.some(
      (item: any) => item.accessCode === 'TrafficPerformance',
    )
    isShowMyTrafficPerformance.value = accessTreeListData.some(
      (item: any) => item.accessCode === 'MyTrafficPerformance',
    )
  } catch (error) {
    console.error('获取权限失败:', error)
  }
}

// 获取详情
const getDetail = async () => {
  try {
    if (cycleList.value.length === 0) return

    const userInfo = getUserInfo()
    const params = {
      cycleName: cycleList.value[currentIndex.value].executeCycle,
      providerId: userInfo.orgId,
    }

    const res = await httpPost('/drsp_elf/performance/stat/home', params)
    const data = res.data || {}

    myPerformanceData.value = data.personalStat || {}
    onsitePerformanceData.value = data.providerStat || {}
    trafficPerformanceData.value = data.subsidyStat || {}
    myTrafficPerformanceData.value = data.personalSubsidyStat || {}
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 点击跳转我的绩效详情
const onJumpMy = () => {
  uni.navigateTo({
    url: `/pages-performance/myPerformance?time=${defaultTime.value}`,
  })
}

// 点击跳转站内绩效详情
const onJumpOnSite = () => {
  uni.navigateTo({
    url: `/pages-performance/onSitePerformance?time=${defaultTime.value}`,
  })
}

// 点击跳转交通补贴详情
const onJumpTraffic = (isMy: boolean | string) => {
  uni.navigateTo({
    url: `/pages-performance/trafficPerformance?time=${defaultTime.value}&isMy=${isMy}`,
  })
}

// 返回按钮
const goBack = () => {
  uni.navigateBack()
}

// 生命周期
onLoad(async () => {
  await getList()
  await getDetail()
  await getAuth()
})
</script>

<style scoped lang="scss">
.performance-management {
  height: 100%;

  .header {
    padding: 24rpx 30rpx;
    height: 92rpx;
    background-color: #fff;
    position: fixed;
    width: 100%;
    box-sizing: border-box;
    z-index: 100;

    .left-text {
      color: #333333;
      font-size: 32rpx;
      font-family: PingFang-Medium;
    }

    .img {
      width: 40rpx;
      height: 40rpx;
      cursor: pointer;
    }
  }

  .bottom {
    background-color: #f4f3f8;
    padding: 20rpx 30rpx;
    padding-top: 110rpx;
    padding-bottom: 164rpx; // 为底部按钮留出空间
    height: calc(100% - 90rpx);
    box-sizing: border-box;
    overflow-y: auto;

    .box {
      padding: 24rpx 30rpx;
      height: 280rpx;
      margin-bottom: 38rpx;
      background-color: #fffdfc;

      .title {
        margin-bottom: 16rpx;

        .subscript {
          width: 72rpx;
          height: 12rpx;
          background: linear-gradient(270deg, #bbdbff 0%, #419fff 100%);
          border-radius: 6rpx 0 6rpx 0;
          position: relative;
          top: -12rpx;
          z-index: 1;
        }

        .detail-arrow {
          width: 28rpx;
          height: 28rpx;
          cursor: pointer;
        }
      }

      .content {
        .content-item {
          text-align: center;
          width: 33%;

          .total {
            font-family: din_alternate_bold;
            font-weight: bold;
            font-size: 32rpx;
            color: #1c2c48;
            margin-bottom: 24rpx;
          }

          .description {
            font-family:
              PingFangSC,
              PingFang SC;
            font-weight: 400;
            font-size: 28rpx;
            color: #939dae;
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
    }

    .on-site-performance-bg {
      background-image: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/on-site-performance-bg.png');
      background-repeat: no-repeat;
      background-size: contain;

      .title-text {
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 600;
        font-size: 36rpx;
        color: #204681;
        z-index: 2;
        position: relative;
      }
    }

    .my-performance {
      background-image: url('https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/images/performance/my-performance-bg.png');
      background-repeat: no-repeat;
      background-size: contain;

      .title-text {
        font-family:
          PingFangSC,
          PingFang SC;
        font-weight: 600;
        font-size: 36rpx;
        color: #ab4212;
        z-index: 2;
        position: relative;
      }

      .subscript {
        background: linear-gradient(270deg, #ffdabb 0%, #ff8b41 100%) !important;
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

.mr-16rpx {
  margin-right: 16rpx;
}
</style>
