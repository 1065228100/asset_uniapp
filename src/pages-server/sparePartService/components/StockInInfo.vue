<!--
 * @Descripttion: 入库/出库 单信息
 * @Author: 
 * @Date: 2024-07-23
 * @LastEditors: 
 * @LastEditTime: 2024-07-23
-->
<template>
  <view class="contentCard" style="margin-top: 32rpx; padding: 32rpx">
    <!-- 详情标题 -->
    <view class="detailCardTitle fbc">
      <view class="detail-title fc">{{ typeName }}详情</view>
    </view>
    <ItemLine labelWidth="225rpx" :label="`${typeName}仓库`" :content="orderDetail.warehouseName" />
    <ItemLine labelWidth="225rpx" label="仓库所属机构" :content="orderDetail.customerName" />
    <ItemLine labelWidth="225rpx" :label="`${typeName}类型`" :content="orderDetail.flowTypeDesc" />
    <ItemLine labelWidth="225rpx" :label="`${typeName}日期`" :content="orderDetail.createTime" />
    <ItemLine
      labelWidth="225rpx"
      :label="`${typeName}产品 | 备件数`"
      :content="`${orderDetail.groupCount || 0} | ${orderDetail.storeQuantity || 0}`"
    />
    <ItemLine labelWidth="225rpx" :label="`${typeName}备注`" :content="orderDetail.memo" />
    <ImageItemLine
      labelWidth="225rpx"
      :label="`${typeName}凭证`"
      :imgs="orderDetail.attachmentFiles || []"
    ></ImageItemLine>
    <uv-divider />
    <PhoneItemLine
      label="操作人员"
      labelWidth="225rpx"
      :content="orderDetail.creatorName"
      :phone="''"
    />
    <ItemLine labelWidth="225rpx" label="操作时间" :content="orderDetail.createTime" />
  </view>
</template>

<script lang="ts" setup>
import { computed, ref, onMounted } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'

const props = defineProps({
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
})

// 初始化路由参数
const stockType = ref('')

// 获取路由参数
onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage?.options || {}
  stockType.value = options.stockType || ''
})

// 入库/出库判断
const typeName = computed(() => {
  if (stockType.value === 'STOCK_OUT') {
    return '出库'
  } else if (props.orderDetail.flowTypeDesc?.includes('出库')) {
    return '出库'
  } else {
    return '入库'
  }
})
</script>

<style lang="scss" scoped>
:deep(.uv-divider) {
  margin: 20rpx 0;
}

.detailCardTitle {
  margin-bottom: 20rpx;

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    line-height: 60rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #1d7bf8;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
      top: 10rpx;
    }
  }
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.contentCard {
  background-color: #ffffff;
  border-radius: 16rpx;
}
</style>
