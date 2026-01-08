<!--
 * @Descripttion: 用于工单列表item块，工单详情label块，不再频繁的书写样式
 * @Author: hehua
 * @Date: 2024-07-03 15:11:51
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-23 17:05:03
-->
<template>
  <div class="item-line flex" :class="[`labelPosition-${props.labelPosition}`]">
    <p
      class="item-label inline-block text-right font-normal"
      :style="{ width: props.labelWidth }"
      v-html="props.label"
    ></p>
    <p
      v-if="!props.isSlot"
      class="container flex-1 break-all font-normal text-left"
      :class="{ 'row-2': props.isRows2, 'row-1': props.isRows1 }"
    >
      {{ props.content || '-' }}
    </p>
    <p v-else class="container flex-1 break-all font-normal text-left">
      <slot></slot>
      <slot name="isSlot" class="container" id="isSlot"></slot>
    </p>
    <slot name="right"></slot>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ItemLine',
})

const props = defineProps({
  labelWidth: {
    type: String,
    default: '140rpx',
  },
  label: String,
  content: String,
  isSlot: {
    type: Boolean,
    default: false,
  },
  labelPosition: {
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
})
</script>

<style lang="scss" scoped>
/* 混合使用SCSS和UnoCSS */
.item-line {
  padding: 5.33rpx 0;
  font-family: PingFangSC;
}

.item-label {
  font-size: 32rpx;
  font-weight: 400;
  color: #999999;
  margin-right: 53.33rpx;
  line-height: 50rpx;
}

.container {
  font-size: 32rpx; /* 原14px转换为28rpx */
  font-weight: 400;
  line-height: 50rpx;
  font-family:
    PingFangSC,
    PingFang SC;
  color: #333333;
  font-style: normal;
}

/* 这些类保留原样式 */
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
}
</style>
