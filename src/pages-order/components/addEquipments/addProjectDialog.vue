<!--
 * @Descripttion: 项目选择弹窗组件
 * @Author: hehua
 * @Date: 2024-07-11 16:40:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-26 10:43:15
-->
<template>
  <view>
    <uv-popup ref="popup" mode="bottom" borderRadius="24rpx 24rpx 0 0">
      <view class="popup-wrapper">
        <!-- 标题栏 -->
        <view class="popup-header">
          <view class="popup-title">项目选择</view>
          <view class="close-btn" @click="close">
            <view class="i-carbon-close close-icon"></view>
          </view>
        </view>

        <!-- 搜索区域 -->
        <view class="search-section">
          <view class="search-box">
            <view class="i-carbon-search search-icon"></view>
            <input
              v-model="projectName"
              class="search-input"
              placeholder="搜索项目名称"
              placeholder-class="search-placeholder"
            />
            <view v-if="projectName" class="clear-btn" @click="projectName = ''">
              <view class="i-carbon-close-filled clear-icon"></view>
            </view>
          </view>
        </view>

        <!-- 项目列表 -->
        <view class="list-section">
          <scroll-view scroll-y class="list-scroll" v-if="filterList.length">
            <view
              v-for="item in filterList"
              :key="item.projectCode"
              class="list-item"
              :class="{ active: result === item.projectCode }"
              @click="result = item.projectCode"
            >
              <view class="item-content">
                <text class="item-name">{{ item.projectName }}</text>
              </view>
              <view class="item-check" v-if="result === item.projectCode">
                <view class="i-carbon-checkmark check-icon"></view>
              </view>
            </view>
          </scroll-view>
          <view v-else class="empty-state">
            <view class="i-carbon-search empty-icon"></view>
            <text class="empty-text">暂无匹配项目</text>
          </view>
        </view>

        <!-- 底部按钮 -->
        <view class="footer-btns">
          <view class="btn btn-reset" @click="reset()">重置</view>
          <view class="btn btn-confirm" @click="submit()">确定</view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'

// 定义组件名称
defineOptions({
  name: 'AddProjectDialog',
})

// 定义Props
interface ProjectItem {
  projectCode: string
  projectName: string
  index?: number
}

interface Props {
  modelValue?: string
  list?: ProjectItem[]
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  list: () => [],
})

// 定义Emits
const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

// 响应式数据
const projectName = ref('')
const popup = ref()
const filterList = ref<ProjectItem[]>([])
const result = ref('')

// 监听搜索关键词变化
watch(projectName, () => {
  getFilterList()
})

// 方法
const init = () => {
  result.value = props.modelValue || ''
  projectName.value = ''
  const listWithIndex = (props.list || []).map((v, index) => ({
    ...v,
    index,
  }))
  filterList.value = [...listWithIndex]
  popup.value?.open()
}

const getFilterList = () => {
  let list = [...(props.list || [])]
  if (projectName.value) {
    list = list.filter((v) => v.projectName && v.projectName.includes(projectName.value))
  }
  const listWithIndex = list.map((v, index) => ({
    ...v,
    index,
  }))
  filterList.value = listWithIndex
}

const submit = () => {
  emit('update:modelValue', result.value)
  emit('change', result.value)
  popup.value?.close()
}

const reset = () => {
  projectName.value = ''
}

const close = () => {
  popup.value?.close()
}

// 暴露方法供父组件调用
defineExpose({
  init,
})
</script>

<style lang="scss" scoped>
.popup-wrapper {
  height: 70vh;
  max-height: 1000rpx;
  display: flex;
  flex-direction: column;
  background-color: #f5f6f7;
}

/* 标题栏 */
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 32rpx 24rpx;
  background-color: #fff;

  .popup-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #1a1a1a;
  }

  .close-btn {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: #f5f6f7;
    transition: background-color 0.2s;

    &:active {
      background-color: #e8e8e8;
    }

    .close-icon {
      font-size: 32rpx;
      color: #666;
    }
  }
}

/* 搜索区域 */
.search-section {
  padding: 16rpx 32rpx 24rpx;
  background-color: #fff;

  .search-box {
    display: flex;
    align-items: center;
    height: 80rpx;
    background-color: #f5f6f7;
    border-radius: 40rpx;
    padding: 0 24rpx;

    .search-icon {
      font-size: 32rpx;
      color: #999;
      margin-right: 16rpx;
    }

    .search-input {
      flex: 1;
      height: 100%;
      font-size: 28rpx;
      color: #333;
    }

    .search-placeholder {
      color: #bbb;
    }

    .clear-btn {
      width: 48rpx;
      height: 48rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      .clear-icon {
        font-size: 32rpx;
        color: #c0c0c0;
      }
    }
  }
}

/* 列表区域 */
.list-section {
  flex: 1;
  overflow: hidden;
  margin-top: 16rpx;

  .list-scroll {
    height: 100%;
    background-color: #fff;
  }

  .list-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28rpx 32rpx;
    background-color: #fff;
    border-bottom: 1rpx solid #f0f0f0;
    transition: background-color 0.2s;

    &:active {
      background-color: #f9f9f9;
    }

    &.active {
      background-color: #f0f6ff;

      .item-name {
        color: #366dfd;
        font-weight: 500;
      }
    }

    .item-content {
      flex: 1;
      overflow: hidden;
    }

    .item-name {
      font-size: 30rpx;
      color: #333;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }

    .item-check {
      margin-left: 20rpx;

      .check-icon {
        font-size: 36rpx;
        color: #366dfd;
      }
    }
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    background-color: #fff;

    .empty-icon {
      font-size: 120rpx;
      color: #ddd;
      margin-bottom: 24rpx;
    }

    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}

/* 底部按钮 */
.footer-btns {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);

  .btn {
    flex: 1;
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    border-radius: 44rpx;
    transition: opacity 0.2s;

    &:active {
      opacity: 0.8;
    }
  }

  .btn-reset {
    background-color: #f5f6f7;
    color: #666;
    margin-right: 24rpx;
  }

  .btn-confirm {
    background: linear-gradient(135deg, #5b8def 0%, #366dfd 100%);
    color: #fff;
    font-weight: 500;
  }
}
</style>
