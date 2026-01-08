<template>
  <view
    class="traffic-performance"
    v-if="showSubsidy"
    v-show="showSubsidy && signRecordList.length"
  >
    <view class="content-card">
      <view class="collapse-item">
        <view class="collapse-header" @click="toggleCollapse">
          <view class="detail-title">
            交通补贴
            <view class="totalScore">
              {{ totalScore || 0 }}
              <span style="font-size: 24rpx">分</span>
            </view>
          </view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('1') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('1')">
          <!-- 补贴对象选择 -->
          <view class="cell-item" @click="showEngineerSelect">
            <text class="cell-title">补贴对象</text>
            <view class="cell-value">
              <text>{{ selectedEngineerText }}</text>
              <view class="i-carbon-chevron-right cell-arrow" />
            </view>
          </view>
          <TrafficItem v-if="params.trafficRecord" :info="params.trafficRecord" />
          <uv-empty v-else text="暂未选择补贴对象" />
        </view>
      </view>
    </view>
    <RadioSelect
      v-model="params.engineerId"
      title="工程师"
      :list="engineerList"
      ref="engineerSelectRef"
      @change="handleEngineerChange"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, defineExpose } from 'vue'
import { httpPost } from '@/utils/http'
import TrafficItem from './trafficItem.vue'
import RadioSelect from '@/components/radioSelect.vue'

// 定义组件名称
defineOptions({
  name: 'TrafficPerformance',
})

// 定义Props类型
interface OrderDetail {
  orderNo?: string
  providerId?: string
  status?: string
  moduleConfig?: string[]
  performance?: {
    performanceSubsidyContents?: Array<{
      userId?: string
      subsidyScore?: number
      extraInfo?: any
      [key: string]: any
    }>
  }
  [key: string]: any
}

interface SignRecord {
  creator?: string
  type?: string
  creatorUserInfo?: {
    name?: string
  }
  [key: string]: any
}

// 定义Props
const props = defineProps<{
  orderDetail: OrderDetail
  signRecordList: SignRecord[]
}>()

// 响应式数据
const activeNames = ref(['1'])
const params = ref({
  engineerId: '', // 已选工程师ID
  trafficRecord: null as any, // 交通补贴记录
})

// 引用
const engineerSelectRef = ref()

// 计算属性
// 工程师列表
const engineerList = computed(() => {
  return props.signRecordList
    .filter((item) => item && item.type)
    .map((item) => item.creatorUserInfo?.name || '')
    .filter((name) => name)
})

// 已选择的工程师文本显示
const selectedEngineerText = computed(() => {
  if (!params.value.engineerId) return '请选择'

  const selectedEngineer = props.signRecordList.find(
    (item) => item && item.creator === params.value.engineerId && item.creatorUserInfo,
  )

  return selectedEngineer?.creatorUserInfo?.name || '请选择'
})

const status = computed(() => {
  return props.orderDetail.status
})

const showSubsidy = computed(() => {
  return props.orderDetail?.moduleConfig?.includes('SUBSIDY')
})

const totalScore = computed(() => {
  return params.value.trafficRecord?.subsidyScore || 0
})

// 已经上传的绩效补贴内容
const performanceSubsidyContents = computed(() => {
  return props.orderDetail?.performance?.performanceSubsidyContents || []
})

// 监听器
watch(
  () => props.signRecordList,
  (newVal) => {
    if (newVal && newVal.length && performanceSubsidyContents.value.length === 0) {
      // 如果只有一位工程师，自动选中
      const engineers = newVal.filter((item) => item && item.type && item.creatorUserInfo)
      if (engineers.length === 1) {
        params.value.engineerId = engineers[0].creator || ''
        updateTrafficRecord()
        getTrafficData()
      }
    }
  },
  { immediate: true },
)

watch(
  () => performanceSubsidyContents.value,
  (newVal) => {
    setTimeout(() => {
      if (newVal && newVal.length) {
        const trafficRecord = newVal.find((item) => item.subsidyType === 'DISTANCE')
        if (trafficRecord) {
          params.value.engineerId = trafficRecord.userId || ''
          params.value.trafficRecord = {
            ...trafficRecord,
            ...trafficRecord.extraInfo,
          }
        }
      }
    }, 1000)
  },
  { immediate: true },
)

// 方法
// 切换折叠面板
const toggleCollapse = () => {
  const index = activeNames.value.indexOf('1')
  if (index > -1) {
    activeNames.value.splice(index, 1)
  } else {
    activeNames.value.push('1')
  }
}

// 显示选择弹窗
const showEngineerSelect = () => {
  if (status.value !== 'READY_COMPLETE') return
  const selectedEngineer = props.signRecordList.find(
    (item) => item && item.creator === params.value.engineerId,
  )
  engineerSelectRef.value?.init(selectedEngineer?.creatorUserInfo?.name || '')
}

// 工程师选择变更
const handleEngineerChange = (value: string) => {
  const selectedEngineer = props.signRecordList.find((item) => item.creatorUserInfo?.name === value)
  if (selectedEngineer) {
    params.value.engineerId = selectedEngineer.creator || ''
    updateTrafficRecord()
  }
  // 请求补贴信息接口
  getTrafficData()
}

// 更新交通补贴记录
const updateTrafficRecord = () => {
  if (!params.value.engineerId) {
    params.value.trafficRecord = null
    return
  }

  const engineer = props.signRecordList.find((e) => e.creator === params.value.engineerId)

  params.value.trafficRecord = engineer || null
}

// 获取补贴数据
const getTrafficData = async () => {
  try {
    const res = await httpPost('/drsp_elf/performance/subsidy/info', {
      userId: params.value.engineerId,
      orderNo: props.orderDetail.orderNo,
      providerId: props.orderDetail.providerId,
      subsidyType: 'DISTANCE',
    })

    if (res.success && res.data) {
      // 更新交通补贴记录
      params.value.trafficRecord = res.data
    } else {
      params.value.trafficRecord = null
    }
  } catch (error) {
    console.error('获取补贴数据失败:', error)
    params.value.trafficRecord = null
  }
}

const handleTraffic = () => {
  return new Promise((resolve, reject) => {
    const result = { performanceSubsidyContents: [] as any[] }
    if (showSubsidy.value) {
      if (!params.value.engineerId) {
        return reject({ custom: true, msg: '请选择交通补贴' })
      }
      // 如果模块配置包含交通补贴，则将交通补贴记录添加到性能补贴内容中
      result.performanceSubsidyContents.push(params.value.trafficRecord)
    }
    return resolve(result)
  })
}

// 暴露方法和属性给父组件
defineExpose({
  handleTraffic,
  params,
})
</script>

<style lang="scss" scoped>
.traffic-performance {
  .content-card {
    padding: 0;
    margin: 32rpx;
    background: #fff;
    border-radius: 16rpx;
    box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.05);
  }

  .collapse-item {
    background: #fff;
    border-radius: 16rpx;
    border-bottom: 1rpx solid #ebedf0;

    &:last-child {
      border-bottom: none;
    }
  }

  .collapse-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0;
    background: #fff;
    cursor: pointer;
    position: relative;
  }

  .collapse-arrow {
    position: absolute;
    right: 32rpx;
    top: 50%;
    transform: translateY(-50%) rotate(-90deg);
    transition: transform 0.3s ease;
    font-size: 24rpx;
    color: #969799;

    &.collapse-arrow-active {
      transform: translateY(-50%) rotate(0deg);
    }
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    font-size: 32rpx;
    color: #000000;
    padding: 20rpx;
    margin: 0 32rpx;
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex: 1;

    .totalScore {
      text-align: center;
      font-size: 28rpx;
      padding: 10rpx;
      border-radius: 20rpx;
      color: #fff;
      background-color: #366dfd;
      margin-right: 20rpx;
    }

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }

  .collapse-content {
    padding: 0;

    .cell-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 32rpx;
      border-bottom: 1rpx solid #ebedf0;

      .cell-title {
        font-size: 28rpx;
        color: #333;
      }

      .cell-value {
        display: flex;
        align-items: center;
        color: #999;
        font-size: 28rpx;

        .cell-arrow {
          margin-left: 8rpx;
          font-size: 24rpx;
          color: #c8c9cc;
        }
      }

      &:active {
        background-color: #f8f8f8;
      }
    }

    // TrafficItem组件样式
    :deep(.traffic-item) {
      margin: 20rpx;
    }
  }
}

/* 样式类名对应的样式 */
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
