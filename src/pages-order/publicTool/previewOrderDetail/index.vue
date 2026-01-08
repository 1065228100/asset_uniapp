<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单预览',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>
<!-- 运维工单预览详情 -->
<template>
  <view class="preview-order-detail">
    <!-- 根据订单号前缀显示不同的组件 -->
    <wx-order-preview
      v-if="orderNo && orderNo.includes('WX')"
      :order-no="orderNo"
      :customer-query-flag="customerQueryFlag"
    />
    <xj-order-preview
      v-else-if="orderNo && orderNo.includes('XJ')"
      :order-no="orderNo"
      :customer-query-flag="customerQueryFlag"
    />
    <gcxm-order-preview
      v-else-if="orderNo && orderNo.includes('GCXM')"
      :order-no="orderNo"
      :customer-query-flag="customerQueryFlag"
    />
    <view v-else class="no-order">
      <text>无效的订单号: {{ orderNo || '未提供' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import WxOrderPreview from './components/WxOrderPreview.vue'
import XjOrderPreview from './components/XjOrderPreview.vue'
import GcxmOrderPreview from './components/GcxmOrderPreview.vue'

defineOptions({
  name: 'PreviewOrderDetail',
})

// 响应式数据
const loading = ref(false)
const routeParams = ref<any>({})

// 获取路由参数
onLoad((options) => {
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

// 计算属性
const orderNo = computed(() => routeParams.value.orderNo || '')
const customerQueryFlag = computed(() => routeParams.value.customerQueryFlag || '')
</script>

<style scoped lang="scss">
.preview-order-detail {
  width: 100%;
  height: 100vh;

  .no-order {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    color: #999;
    font-size: 32rpx;
  }
}
</style>
