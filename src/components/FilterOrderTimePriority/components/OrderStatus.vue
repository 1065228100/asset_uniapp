<!-- 工单状态组件  -->
<template>
  <view class="order-status">
    <view class="flex items-center justify-center" @click="onClick">
      <view
        class="label font-600 font-family-PingFang-Bold text-32rpx"
        :style="{
          '--color': computedDefaultStatus !== '' ? '#0366FF' : '#000',
        }"
      >
        {{ $attrs.orderDefaultLabel || defaultLabel }}
      </view>
      <view
        class="triangle"
        :style="{
          '--color': computedDefaultStatus !== '' ? '#0366FF' : '#000',
        }"
      ></view>
    </view>
    <uv-popup
      ref="popup"
      mode="bottom"
      :overlay="true"
      round="16rpx"
      :close-on-click-overlay="true"
      @close="closePopup"
      @maskClick="closePopup"
    >
      <view class="container px-30rpx py-40rpx h-300rpx">
        <view class="box flex flex-wrap items-start h-160rpx">
          <view
            @click="onClickTabItem(item)"
            v-for="item in tabList"
            :key="item.key"
            class="tab-item flex items-center justify-center h-52rpx box-border py-8rpx px-32rpx mb-24rpx mr-24rpx text-26rpx min-w-116rpx rounded-8rpx bg-#f9f9f9 text-#708193 font-family-PingFang-Bold font-500 border-1rpx border-solid border-#ebebeb"
            :class="{ active: computedDefaultStatus === item.key }"
          >
            <view class="flex items-center justify-center">
              {{ item.label }}
            </view>
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const props = defineProps({
  tabList: {
    default: () => [],
    type: Array,
  },
  defaultLabel: {
    default: '工单状态',
    type: String,
  },
  defaultStatus: {
    default: '',
    type: [String, Number],
  },
})

const emit = defineEmits(['update:defaultStatus', 'onChange'])

// 数据声明
const popup = ref(null)
const isShowPicker = ref(false)

// 计算属性
const computedDefaultStatus = computed({
  get() {
    return props.defaultStatus
  },
  set(value) {
    emit('update:defaultStatus', value)
  },
})

// 生命周期
onLoad(() => {
  nextTick(() => {
    init()
  })
})

// 方法
const init = () => {
  const result = props.tabList.find((item) => item.key === props.defaultStatus)
  onClickTabItem(result)
}

/**
 * 点击选中下拉列表
 */
const onClick = () => {
  // 通过ref打开popup
  popup.value?.open()
}

/**
 * 关闭弹窗
 */
const closePopup = () => {
  popup.value?.close()
}

/**
 * 点击tab
 */
const onClickTabItem = (data) => {
  if (!data) return
  computedDefaultStatus.value = data.key
  // 关闭弹窗
  closePopup()
  // 触发事件
  emit('onChange', data)
}
</script>

<style scoped lang="scss">
.order-status {
  .label {
    color: var(--color);
  }
  .triangle {
    position: relative;
    width: 0;
    height: 0;
  }

  .triangle::before {
    position: absolute;
    top: -4rpx;
    left: 6rpx;
    content: '';
    border-top: 12rpx solid var(--color);
    border-right: 12rpx solid transparent;
    /* 倒三角形的尺寸 */
    border-left: 12rpx solid transparent;
  }

  .active {
    color: #207df5 !important;
    background: #e2eeff !important;
    border: 1rpx solid #0366ff !important;
  }
}
</style>
