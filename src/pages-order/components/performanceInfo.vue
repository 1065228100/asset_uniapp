<template>
  <view>
    <uv-collapse v-model="activeName" accordion>
      <uv-collapse-item
        v-for="(item, index) in performanceRecords"
        :key="item.typeId"
        :name="index"
        :title="`${item.name || item.userName}(${item.phone}) ${item.allocationScore}分`"
      >
        <!-- 表头 -->
        <view class="table-row table-header">
          <view class="table-col col-4">环节</view>
          <view class="table-col col-7">时间</view>
          <view class="table-col col-4">占比</view>
          <view class="table-col col-9">绩效值</view>
        </view>

        <!-- 审核记录 -->
        <view class="table-row" v-for="record in item.approveRecords" :key="record.id">
          <template v-if="record.allocationScore !== null">
            <view class="table-col col-4 performance-info">
              {{ record.allocationType === 1 ? '审核' : '修订' }}
            </view>
            <view class="table-col col-7 performance-info">
              {{ formatDate(+record.createTime, 'YYYY-MM-DD') }}
            </view>
            <view class="table-col col-4 performance-info">{{ record.allocationRatio }}%</view>
            <view class="table-col col-9 performance-info">
              {{ record.allocationScore
              }}{{
                record.reviseScore === 0
                  ? ''
                  : record.reviseScore > 0
                    ? `(+${record.reviseScore})`
                    : `(${record.reviseScore})`
              }}
            </view>
          </template>
        </view>

        <!-- 修订记录 -->
        <view class="table-row" v-for="record in item.reviseRecords" :key="record.id">
          <template>
            <view class="table-col col-4 performance-info">
              {{ record.allocationType === 1 ? '审核' : '修订' }}
            </view>
            <view class="table-col col-7 performance-info">
              {{ formatDate(+record.createTime, 'YYYY-MM-DD') }}
            </view>
            <view class="table-col col-4 performance-info">{{ record.allocationRatio }}%</view>
            <view
              class="table-col col-9 performance-info"
              v-if="record.currentAllocationScore !== null"
            >
              {{ record.currentAllocationScore
              }}{{
                record.reviseScore === 0
                  ? ''
                  : record.reviseScore > 0
                    ? `(+${record.reviseScore})`
                    : `(${record.reviseScore})`
              }}
            </view>
            <view v-else class="table-col col-9 performance-info">--</view>
          </template>
        </view>
      </uv-collapse-item>
    </uv-collapse>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { timeFormat } from '@/utils/index'

// 定义Props
interface PerformanceRecord {
  typeId: string | number
  name?: string
  userName?: string
  phone: string
  allocationScore: number
  approveRecords: ApproveRecord[]
  reviseRecords: ReviseRecord[]
}

interface ApproveRecord {
  id: string | number
  allocationType: number
  createTime: string | number
  allocationRatio: number
  allocationScore: number | null
  reviseScore: number
}

interface ReviseRecord {
  id: string | number
  allocationType: number
  createTime: string | number
  allocationRatio: number
  currentAllocationScore: number | null
  reviseScore: number
}

const props = defineProps<{
  performanceRecords: PerformanceRecord[]
}>()

// 响应式数据
const activeName = ref(99)

// 格式化日期
const formatDate = (timestamp: number, format: string = 'YYYY-MM-DD') => {
  return timeFormat(timestamp, format)
}

// 生命周期
onMounted(() => {
  console.log('props.performanceRecords', props.performanceRecords)
})
</script>

<style scoped lang="scss">
/***** 绩效详情 ******/
:deep(.uv-cell) {
  background-color: #f9fafe !important;

  .performance-title {
    font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
    font-weight: 400;
    color: #333333;
  }

  .performance-score {
    color: #4080ff; /* $theme 替换为具体颜色值 */
    font-size: 40rpx; /* 0.5333rem * 75 = 40rpx */
    padding-top: 20rpx; /* 0.2667rem * 75 = 20rpx */

    text {
      font-size: 20rpx; /* 0.2667rem * 75 = 20rpx */
    }
  }

  .performance-unit {
    font-size: 28rpx; /* 0.3733rem * 75 = 28rpx */
    font-weight: 400;
    color: #333333;
    position: absolute;
    top: 35%;
    right: 15%;
  }
}

:deep(.uv-collapse-item__content) {
  background-color: #f9fafe !important;
}

/* 表格布局样式 */
.table-row {
  display: flex;
  width: 100%;
  overflow: scroll;
}

.table-col {
  text-align: center;
  flex-shrink: 0;
}

.col-4 {
  flex: 0 0 16.67%; /* 4/24 = 16.67% */
}

.col-7 {
  flex: 0 0 29.17%; /* 7/24 = 29.17% */
}

.col-9 {
  flex: 0 0 37.5%; /* 9/24 = 37.5% */
}

.table-header {
  font-weight: bold;
  background-color: #f0f0f0;
  border-bottom: 1rpx solid #e0e0e0;
  height: 75rpx;
  line-height: 75rpx;
}

.performance-info {
  height: 75rpx; /* 50px * 1.5 = 75rpx */
  line-height: 75rpx; /* 50px * 1.5 = 75rpx */
}

:deep(.uv-collapse-item) {
  margin-bottom: 15rpx; /* 10px * 1.5 = 15rpx */
  padding: 0 15rpx 0; /* 10px * 1.5 = 15rpx */
}

:deep(.uv-hairline--top-bottom::after),
:deep(.uv-hairline-unset--top-bottom::after) {
  border: 0;
}

:deep(.uv-cell__right-icon) {
  margin-top: 22.5rpx; /* 15px * 1.5 = 22.5rpx */
}

:deep(.uv-collapse-item__content) {
  padding-left: 3rpx; /* 2px * 1.5 = 3rpx */
  padding-right: 3rpx; /* 2px * 1.5 = 3rpx */
}
</style>
