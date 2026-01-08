<template>
  <view class="message">
    <template v-if="list && list.length">
      <view
        class="message-item"
        v-for="(item, index) in list"
        :key="index + (item.id || '')"
        @click="handleClick(item)"
      >
        <view class="message-icon">
          <view class="icon-wrapper" :class="getIconClass(item.type)">工</view>
        </view>
        <view class="message-card">
          <view class="card-type">{{ getCategoryTitle(item) }}</view>
          <view class="card-header">
            <text class="card-title">{{ item.title }}</text>
            <view class="card-meta">
              <text class="card-time">{{ formatTime(item.time) }}</text>
              <text class="read-status" :class="{ read: item.isRead }">
                {{ item.isRead ? '已读' : '未读' }}
              </text>
            </view>
          </view>
          <!-- <view class="card-subtitle">{{ getMessageSubtitle(item, item.type) }}</view> -->
          <view class="card-summary">{{ getMessageSummary(item.content) }}</view>
          <view class="card-footer">
            <text class="publish-source">{{ getMessageSource(item.type) }}</text>
            <text class="publish-time">发布于 {{ formatDateDisplay(item.time) }}</text>
          </view>
        </view>
      </view>
    </template>
    <template v-else>
      <uv-empty text="暂无消息数据" mode="data"></uv-empty>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDate } from '@/utils/index'

// 定义组件名称
defineOptions({
  name: 'MsgItem',
})

// 定义消息项接口
interface MessageItem {
  id: string
  title: string
  content: string
  time: string
  status: string
  type: string
  isRead: boolean
  details?: string
  [key: string]: any
}

// 定义props
const props = defineProps({
  list: {
    type: Array as () => MessageItem[],
    default: () => [],
  },
})

// 定义emits
const emit = defineEmits<{
  click: [item: any]
}>()

// 消息分类配置 - 根据接口的messageGroup枚举更新
const messageCategories = [
  {
    type: 'announcement',
    title: '企业公告',
    description: '公司重要通知和公告',
  },
  {
    type: 'training',
    title: '培训中心',
    description: '培训课程和学习资料',
  },
  {
    type: 'activity',
    title: '活动公告',
    description: '公司活动和福利信息',
  },
  {
    type: 'system',
    title: '系统消息',
    description: '系统通知和更新提醒',
  },
  {
    type: 'workorder',
    title: '工单提醒',
    description: '工单状态变更和任务提醒',
  },
]

// 方法
const getCategoryTitle = (item: any) => {
  // 优先使用接口返回的messageGroupDesc或messageTypeDesc
  if (item && typeof item === 'object') {
    return item.messageGroupDesc || item.messageTypeDesc || item.type || '消息通知'
  }

  // 兼容原有的字符串类型参数
  const type = typeof item === 'string' ? item : (item?.type || 'system')
  const category = messageCategories.find((cat) => cat.type === type)
  return category ? category.title : '消息通知'
}

const getIconClass = (type: string) => {
  const classMap: Record<string, string> = {
    announcement: 'icon-announcement',
    training: 'icon-training',
    activity: 'icon-activity',
    system: 'icon-system',
    workorder: 'icon-workorder',
  }
  return classMap[type] || 'icon-system'
}

const getMessageSource = (type: string) => {
  const sourceMap: Record<string, string> = {
    announcement: '浙江亿视电子技术有限公司',
    training: '浙江亿视电子技术有限公司',
    activity: '浙江亿视电子技术有限公司',
    system: '浙江亿视电子技术有限公司',
    workorder: '浙江亿视电子技术有限公司',
  }
  return sourceMap[type] || '浙江亿视电子技术有限公司'
}

const getMessageSubtitle = (item: any, type: string) => {
  const subtitles: Record<string, string> = {
    announcement: '企业公告通知',
    training: '培训课程安排',
    activity: '活动参与邀请',
    system: '系统重要通知',
    workorder: '工单状态更新',
  }
  return subtitles[type] || '消息通知'
}

const getMessageSummary = (content: string) => {
  // 截取内容前50个字符作为概要
  if (content.length > 50) {
    return content.substring(0, 50) + '...'
  }
  return content
}

const formatTime = (timeStr: string) => {
  return formatDate(timeStr, 'hh:mm')
}

const formatDateDisplay = (timeStr: string) => {
  return formatDate(timeStr, 'yyyy-MM-dd')
}

const handleClick = (item: MessageItem) => {
  emit('click', item)
}
</script>

<style lang="scss" scoped>
@import '@/uni.scss';

.message {
  padding: 0;
}

.message-item {
  display: flex;
  align-items: flex-start;
  gap: $spacing-md;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  background: $color-bg-primary;
  padding: $spacing-lg;
  border-bottom: 2rpx solid $color-border-light;
}

.message-item:hover {
  background: $color-bg-secondary;
}

/* .message-item:last-child {
  border-bottom: none;
} */

.message-icon {
  flex-shrink: 0;
  margin-top: 6rpx;
}

.icon-wrapper {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $color-primary-light;
  color: $color-primary;
  font-weight: 600;
  font-size: $font-md;
}

.icon-announcement {
  background: $color-primary-light;
  color: $color-primary;
}

.icon-training {
  background: $color-primary-light;
  color: $color-primary;
}

.icon-activity {
  background: $color-primary-light;
  color: $color-primary;
}

.icon-system {
  background: $color-primary-light;
  color: $color-primary;
}

.icon-workorder {
  background: $color-primary-light;
  color: $color-primary;
}

.message-card {
  flex: 1;
  background: transparent;
  border-radius: 0;
  padding: 0;
  border: none;
  box-shadow: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-type {
  font-size: $font-sm;
  color: $color-primary;
  font-weight: 600;
  margin-bottom: 6rpx;
  text-transform: none;
  letter-spacing: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6rpx;
}

.card-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $color-text-primary;
  margin: 0;
  line-height: 1.3;
  flex: 1;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex-shrink: 0;
  margin-left: $spacing-sm;
}

.card-time {
  font-size: $font-xs;
  color: $color-text-tertiary;
}

.read-status {
  font-size: $font-xs;
  padding: 4rpx $spacing-sm;
  border-radius: $radius-lg;
  font-weight: 500;
  background: #ff3b30;
  color: $uni-text-color-inverse;
}

.read-status.read {
  background: #34c759;
  color: $uni-text-color-inverse;
}

/* .card-subtitle {
  font-size: $font-sm;
  color: $color-text-secondary;
  margin-bottom: $spacing-sm;
  font-weight: 500;
}  */

.card-summary {
  font-size: $font-md;
  color: $color-text-primary;
  line-height: 1.4;
  margin-bottom: $spacing-sm;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: $font-xs;
  margin-top: $spacing-sm;
}

.publish-source {
  color: $color-text-tertiary;
  font-weight: 500;
  font-size: $font-xs;
}

.publish-time {
  color: $color-text-tertiary;
  font-size: $font-xs;
}
</style>