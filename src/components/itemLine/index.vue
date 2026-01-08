<!--
 * @Descripttion: 用于工单列表item块，工单详情label块，不再频繁的书写样式
 * @Author: hehua
 * @Date: 2024-07-03 15:11:51
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-23 17:05:03
-->
<template>
  <view class="item-line" :class="`labelPosition-${labelPosition}`">
    <view class="item-label" :style="{ width: labelWidth }">{{ label }}</view>
    <view v-if="!isSlot" :class="{ 'row-2': isRows2, 'row-1': isRows1, container: true }">
      {{ content || '-' }}
    </view>
    <view class="container" v-else>
      <slot></slot>
      <slot name="isSlot" class="container" id="isSlot"></slot>
    </view>
    <slot name="right"></slot>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'ItemLine',
  props: {
    labelWidth: {
      type: String,
      default: '180rpx',
    },
    label: String,
    content: String,
    isSlot: {
      type: Boolean,
      default: false,
    },
    labelPosition: {
      // left|top
      type: String,
      default: 'left',
    },
    isRows2: {
      type: Boolean,
      default: false,
    },
    isRows1: {
      type: Boolean,
      default: false,
    },
  },
})
</script>

<style lang="scss" scoped>
.item-line {
  padding: 12rpx 0;
  display: flex;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  transition: all 0.2s ease;

  .item-label {
    font-size: 26rpx;
    font-weight: 500;
    color: #86868b;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    text-align: right;
    margin-right: 32rpx;
    line-height: 44rpx;
    letter-spacing: 0.3rpx;
    flex-shrink: 0;
    min-height: 44rpx;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', sans-serif;
    text-transform: none;
    opacity: 0.85;
  }

  .container {
    flex: 1;
    word-break: break-all;
    font-size: 28rpx;
    font-weight: 400;
    color: #1d1d1f;
    line-height: 44rpx;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display',
      'PingFang SC', sans-serif;
    text-align: left;
    font-style: normal;

    &.row-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 44rpx;
    }

    &.row-1 {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}

.labelPosition-left {
  display: flex;
  align-items: flex-start;
}

.labelPosition-right {
  display: flex;
  align-items: flex-end;
}

.labelPosition-top {
  display: block;

  .item-label {
    text-align: left;
    margin-bottom: 12rpx;
    display: block;
  }
}
</style>
