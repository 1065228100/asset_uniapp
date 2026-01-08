<!-- 优先级下拉组件  -->
<template>
  <div class="order-status">
    <div class="flex items-center justify-center" @click="onClick">
      <div
        class="label"
        :style="{
          '--color': computedDefaultStatus !== '' ? '#0366FF' : '#000',
        }"
      >
        {{ defaultLabel }}
      </div>
      <div
        class="triangle"
        :style="{
          '--color': computedDefaultStatus !== '' ? '#0366FF' : '#000',
        }"
      ></div>
    </div>
    <uv-popup
      ref="popup"
      mode="bottom"
      :overlay="true"
      round="16rpx"
      @close="onPopupClose"
      @maskClick="onPopupClose"
      :close-on-click-overlay="true"
    >
      <div class="container">
        <div class="box flex flex-wrap gap-16rpx">
          <div
            @click="onClickTabItem(item)"
            v-for="item in tabList"
            :key="item.key"
            class="tab-item flex items-center justify-center"
            :class="{ active: computedDefaultStatus === item.key }"
          >
            <div class="flex items-center justify-center">
              {{ item.label }}
            </div>
          </div>
        </div>
      </div>
    </uv-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const props = defineProps({
  tabList: {
    default: () => [],
    type: Array,
  },
  defaultStatus: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:defaultStatus', 'onChange'])

const defaultLabel = ref('优先级') // 默认显示内容
const popup = ref(null)
const isShowPicker = ref(false)

// 根据传过来的状态默认选中
const computedDefaultStatus = computed({
  get() {
    return props.defaultStatus
  },
  set(value) {
    emit('update:defaultStatus', value)
  },
})

watch(
  () => isShowPicker.value,
  (val) => {
    if (val) {
      open()
    } else {
      close()
    }
  },
)

onLoad(() => {
  init()
})

function init() {
  const result = props.tabList.find((item) => item.key === props.defaultStatus)
  onClickTabItem(result)
}

/**
 * 点击选中下拉列表
 */
function onClick() {
  isShowPicker.value = true
}

/**
 * 关闭弹窗
 */
function onPopupClose() {
  isShowPicker.value = false
}

/**
 * 打开弹窗
 */
function open() {
  popup.value?.open()
}

/**
 * 关闭弹窗
 */
function close() {
  popup.value?.close()
}

/**
 * 点击tab项
 */
function onClickTabItem(data) {
  if (!data) return
  computedDefaultStatus.value = data.key
  isShowPicker.value = false
  emit('onChange', data)
}
</script>

<style scoped lang="scss">
.order-status {
  .label {
    font-family: PingFang-Bold;
    font-weight: 600;
    font-size: 28rpx;
    color: var(--color);
  }
  .triangle {
    position: relative;
    width: 0;
    height: 0;
  }

  .triangle::before {
    content: '';
    position: absolute;
    top: -2rpx;
    left: 3rpx;
    /* 倒三角形的尺寸 */
    border-left: 12rpx solid transparent;
    border-right: 12rpx solid transparent;
    border-top: 12rpx solid var(--color);
  }
  .container {
    padding: 40rpx 30rpx;
    height: 300rpx;
    .box {
      height: 160rpx;
    }
    .tab-item {
      height: 52rpx;
      box-sizing: border-box;
      padding: 8rpx 32rpx;
      margin-bottom: 40rpx;
      color: #708193;
      min-width: 116rpx;
      background: #f9f9f9;
      border-radius: 8rpx;
      border: 2rpx solid #ebebeb;
      font-family: PingFang-Bold;
      font-weight: 500;
      font-size: 26rpx;
    }
    .active {
      background: #e2eeff;
      color: #207df5;
      border: 2rpx solid #0366ff;
    }
  }
}
</style>
