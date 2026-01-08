<!-- 服务商组件  -->
<template>
  <view class="order-status">
    <view class="flex-center flex items-center justify-center">
      <view
        class="label font-PingFang-Bold font-semibold text-28rpx"
        :style="{ '--color': currentLabel !== '全部' ? '#0366FF' : '#000' }"
        @click="onClick"
      >
        {{ defaultLabel }}
      </view>
      <view
        class="triangle relative w-0 h-0 ml-5rpx"
        :style="{ '--color': currentLabel !== '全部' ? '#0366FF' : '#666' }"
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
            @click="onClickTabItem(item)"
            v-for="item in tabList"
            :key="item.providerTenantId"
            class="tab-item flex-center flex items-center justify-center h-52rpx px-32rpx mb-40rpx rounded-8rpx text-26rpx font-PingFang-Bold font-medium"
            :class="{ active: item.providerTenantId === computedDefaultValue }"
          >
            {{ item.name }}
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { httpGet, httpPost } from '@/utils/http'

// Props定义
const props = defineProps({
  defaultValue: {
    type: String,
    default: '', // 默认为空显示全部
  },
  defaultLabel: {
    type: String,
    default: '服务商', // 默认显示内容
  },
})

// Emits定义
const emit = defineEmits(['update:defaultValue', 'onChange'])

// 响应式状态
const popup = ref(null)
const tabList = ref([]) // 场景服务列表
const currentLabel = ref('全部') // 当前显示全部

// 计算属性
const computedDefaultValue = computed({
  get: () => props.defaultValue,
  set: (value) => emit('update:defaultValue', value),
})

// 生命周期钩子
onMounted(async () => {
  await getList()
  const data = tabList.value.find((item) => item.providerTenantId === computedDefaultValue.value)
  await onClickTabItem(data)
})

// 方法
/**
 * 获取列表
 */
async function getList() {
  if (props.defaultLabel === '客户商') {
    // 获取客户商接口
    try {
      const response = await httpPost('/drsp_elf/customer_service_provider/list', {})
      tabList.value = response.data.result.map((item) => ({
        providerTenantId: item.customerTenantId,
        name: item.name,
      }))
    } catch (error) {
      console.error('获取客户商列表失败', error)
    }
  } else {
    try {
      const response = await httpGet('/drsp_elf/external_service_provider/list_with_tenant')
      console.log('res111', response)
      tabList.value = response.data || []
    } catch (error) {
      console.error('获取服务商列表失败', error)
    }
  }
  console.log('tabList.value', tabList.value)
  tabList.value.unshift({ providerTenantId: '', name: '全部' })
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
function onClickTabItem(data) {
  if (!data) return

  currentLabel.value = data.name
  computedDefaultValue.value = data.providerTenantId
  closePopup()
  emit('onChange', data.providerTenantId)
}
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
