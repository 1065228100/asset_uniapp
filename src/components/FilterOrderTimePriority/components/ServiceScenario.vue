<!-- 服务场景  -->
<template>
  <view class="order-status">
    <view class="flex-center flex items-center justify-center">
      <view
        class="label font-PingFang-Bold font-semibold text-28rpx"
        @click="onClick"
        :style="{
          '--color': currentIndex !== 0 ? '#0366FF' : '#000',
        }"
      >
        {{ defaultLabel }}
      </view>
      <view
        class="triangle relative w-0 h-0 ml-5rpx"
        :style="{
          '--color': currentIndex !== 0 ? '#0366FF' : '#000',
        }"
      ></view>
    </view>
    <uv-popup
      ref="popup"
      mode="bottom"
      round="16rpx"
      :overlay="true"
      :close-on-click-overlay="true"
      @close="closePopup"
      @maskClick="closePopup"
    >
      <view class="container p-40rpx p-x-30rpx min-h-300rpx">
        <view class="flex-start box flex flex-wrap gap-32rpx">
          <view
            @click="onClickTabItem(item, index)"
            v-for="(item, index) in tabList"
            :key="item.id"
            class="tab-item flex-center flex items-center justify-center h-52rpx px-32rpx mb-40rpx rounded-8rpx text-26rpx font-PingFang-Bold font-medium"
            :class="{ active: index === currentIndex }"
          >
            {{ item.sceneName }}
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'

// 响应式状态
const popup = ref(null)
const currentIndex = ref(0) // 当前选中
const defaultLabel = ref('服务场景') // 默认显示内容
const tabList = ref([]) // 场景服务列表

// 生命周期钩子
onMounted(() => {
  getList()
})

// 方法
/**
 * 获取列表
 */
async function getList() {
  try {
    const response = await httpPost('/drsp_elf/serviceScene/list', {})
    tabList.value = response.data || []
    tabList.value.unshift({ id: '', sceneName: '全部' })
  } catch (error) {
    console.error('获取服务场景列表失败', error)
  }
}

/**
 * 点击选中下拉列表
 */
function onClick() {
  popup.value?.open()
}

/**
 * 关闭弹窗
 */
function closePopup() {
  popup.value?.close()
}

/**
 * 点击tab
 */
function onClickTabItem(data, index) {
  currentIndex.value = index
  closePopup()
  emit('onChange', data.id)
}

// Emits定义
const emit = defineEmits(['onChange'])
</script>

<style scoped lang="scss">
.order-status {
  .label {
    color: var(--color);
  }

  .triangle::before {
    position: absolute;
    top: -4rpx;
    left: 6rpx;
    content: '';
    border-top: 14rpx solid var(--color);
    border-right: 14rpx solid transparent;
    border-left: 14rpx solid transparent;
  }

  .container {
    .box {
      height: 160rpx;
    }

    .tab-item {
      color: #708193;
      background: #f9f9f9;
      border: 2rpx solid #ebebeb;
      width: max-content;
    }

    .active {
      background: #e2eeff;
      color: #207df5;
      border: 2rpx solid #0366ff;
    }
  }
}
</style>
