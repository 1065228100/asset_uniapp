<!-- 底部按钮组件 -->
<template>
  <view
    class="bottomBtn fcc"
    :class="[
      '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
    ]"
  >
    <!-- :style="{ '--padding': isShowBack ? '13px 15px 13px 32px' : '0' }" -->
    <!-- <view v-if="isShowBack" class="back_text" @click="goBack">
      <view class="i-carbon-chevron-left text-[36rpx]"></view>
      返回
    </view> -->
    <view class="tips" v-if="tips">{{ tips }}</view>
    <slot></slot>
    <uv-button
      :type="type"
      :disabled="disabled"
      round
      :color="color"
      :plain="plain"
      :customStyle="{
        borderRadius: '50rpx',
        width: isShowBack
          ? `calc(100% - 120rpx - ${slotWidth})`
          : `calc(100% - 60rpx - ${slotWidth})`,
      }"
      @click="click()"
    >
      <view class="button-content">
        <text>{{ label }}</text>
        <view v-if="status && ['READY_TO_GO', 'READY_REACH'].includes(status)" class="location-tip">
          (将开始收集您的路线定位信息)
        </view>
      </view>
    </uv-button>
  </view>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits, ref, onMounted } from 'vue'

const props = defineProps({
  label: {
    type: String,
    default: '',
  },
  tips: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: 'primary',
  },
  nativeType: {
    type: String,
    default: 'button',
  },
  isShowBack: {
    type: Boolean,
    default: false,
  },
  color: {
    type: String,
    default: '#3c9cff',
  },
  plain: {
    type: Boolean,
    default: false,
  },
  slotWidth: {
    type: String,
    default: '0px',
  },
  status: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['click'])

const isSafeArea = ref(false)

onMounted(() => {
  const res = uni.getWindowInfo()
  isSafeArea.value = false
  if (res?.safeAreaInsets?.bottom > 0) {
    isSafeArea.value = true
  }
})

// 点击按钮
const click = () => {
  emit('click')
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  min-height: 144rpx;
  padding: 30rpx;
  padding-bottom: 30rpx;
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;

  /* 按钮内容样式 */
  .button-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.2;
  }

  .location-tip {
    font-size: 24rpx;
    margin-top: 4rpx;
    opacity: 0.8;
  }

  .tips {
    position: absolute;
    top: -4rpx;
    left: 10rpx;
    font-size: 20rpx;
    color: #ccc;
    padding: 10rpx;
    padding-left: 30rpx;
  }

  .back_text {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
    color: #333;
  }
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
