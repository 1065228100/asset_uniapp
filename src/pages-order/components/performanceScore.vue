<template>
  <view class="performance-score-container">
    <uv-collapse v-model="activeNames">
      <!-- 量化绩效折叠面板 -->
      <uv-collapse-item
        name="1"
        v-if="quantitativeItems.length"
        :title="`量化绩效 ${quantitativeTotalScore}分`"
      >
        <!-- 表格内容 -->
        <view class="table-body">
          <view v-for="(item, index) in quantitativeItems" :key="index" class="table-row-container">
            <view class="table-row">
              <text class="col-name row-1">{{ item.typeName }}</text>
              <text class="col-count">{{ item.typeCount }}</text>
              <text class="col-score">{{ item.calcScore }}分</text>
            </view>
          </view>
        </view>
      </uv-collapse-item>

      <!-- 非量化绩效折叠面板 -->
      <uv-collapse-item
        name="2"
        v-if="nonQuantitativeItems.length"
        :title="`非量化绩效 ${nonQuantitativeTotalScore}分`"
      >
        <!-- 表格内容 -->
        <view class="table-body">
          <view
            v-for="(item, index) in nonQuantitativeItems"
            :key="index"
            class="table-row-container"
          >
            <view class="table-row">
              <text class="col-name row-1">{{ item.typeName + item.standard || '' }}</text>
              <text class="col-count">{{ item.typeCount }}</text>
              <text class="col-score">{{ item.calcScore }}分</text>
            </view>
          </view>
        </view>
      </uv-collapse-item>
    </uv-collapse>
  </view>
</template>

<script lang="ts" setup name="PerformanceScore">
import { ref, computed } from 'vue'

// 定义数据类型
interface PerformanceItem {
  typeName: string
  typeCount: number
  calcScore: number
  standard?: string
}

// 定义Props
const props = defineProps({
  quantitativeItems: {
    type: Array as () => PerformanceItem[],
    default: () => [],
  },
  nonQuantitativeItems: {
    type: Array as () => PerformanceItem[],
    default: () => [],
  },
})

// 响应式数据
const activeNames = ref([])

// 计算属性
const quantitativeTotalScore = computed(() => {
  return props.quantitativeItems.reduce((total, item) => {
    return total + item.calcScore
  }, 0)
})

const nonQuantitativeTotalScore = computed(() => {
  return props.nonQuantitativeItems.reduce((total, item) => {
    return total + item.calcScore
  }, 0)
})
</script>

<style lang="scss" scoped>
.performance-score-container {
  .total-score {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 32rpx;
    font-size: 32rpx;
    font-weight: bold;
    color: #333;

    .score {
      color: #366dfd;
      background: rgba(54, 109, 253, 0.1);
      padding: 4rpx 24rpx;
      border-radius: 32rpx;
    }
  }

  :deep(.uv-collapse) {
    border: none;

    .uv-collapse-item {
      margin: 16rpx 0;

      &__title {
        font-size: 30rpx;
        height: 88rpx;
        // 背景渐变淡蓝色
        background: linear-gradient(
          90deg,
          rgba(54, 109, 253, 0.1) 0%,
          rgba(54, 109, 253, 0.05) 100%
        );
      }

      &__content {
        padding: 0;
      }
    }
  }

  .panel-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;

    .title-left {
      display: flex;
      align-items: center;
      gap: 16rpx;
    }

    .score {
      font-size: 28rpx;
      color: #366dfd;
    }
  }

  .table-header {
    display: flex;
    padding: 20rpx 32rpx;
    background: #f5f7fa;
    font-size: 28rpx;
    color: #909399;
    border-bottom: 1px solid #eee;
  }

  .table-body {
    .table-row-container {
      padding: 24rpx 32rpx;
      border-bottom: 1px solid #eee;

      &:last-child {
        border-bottom: none;
      }
    }
  }

  .table-row {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    color: #333;
  }

  .col-name {
    width: 340rpx;
    padding-right: 20rpx;
  }

  .col-count {
    width: 80rpx;
    text-align: center;
    color: #666;
  }

  .col-score {
    flex: 1;
    text-align: right;
  }
}
</style>
