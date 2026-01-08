<!-- 流转单详情 -->
<template>
  <view class="contentCard">
    <detailCardTitle :title="`申请详情`" />
    <ItemLine
      v-if="isShowCustomerName"
      labelWidth="225rpx"
      label="目标客户商"
      :content="orderDetail.customerName || '--'"
    />
    <ItemLine
      labelWidth="225rpx"
      label="目标机构网点"
      :content="orderDetail.customerTenantName || '--'"
    />
    <ItemLine labelWidth="225rpx" :isSlot="true" label="服务场景">
      <view class="service-scene-tag">{{ orderDetail.sceneName || '通用' }}</view>
    </ItemLine>
    <ItemLine labelWidth="225rpx" label="流转类型" :content="orderDetail.flowTypeDesc || '--'" />

    <ItemLine
      labelWidth="225rpx"
      label="申请产品 | 备件数"
      :content="`${orderDetail.groupCount || 0} | ${orderDetail.applyQuantity || 0}`"
    />
    <ItemLine labelWidth="225rpx" label="申请备注" :content="orderDetail.memo || '--'" />
    <ItemLine labelWidth="225rpx" label="申请时间" :content="orderDetail.createTime || '--'" />

    <uv-divider />
    <ItemLine labelWidth="225rpx" label="申请服务商" :content="orderDetail.tenantName || '--'" />
    <ItemLine labelWidth="225rpx" label="服务站点" :content="orderDetail.providerName || '--'" />
    <PhoneItemLine
      label="联系人"
      labelWidth="225rpx"
      :content="orderDetail.creatorName || '--'"
      :phone="orderDetail.creatorPhone || '--'"
    />
  </view>
</template>

<script lang="ts" setup>
import detailCardTitle from './detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'

defineProps({
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
  isShowCustomerName: {
    type: Boolean,
    default: true,
  },
})
</script>

<style scoped lang="scss">
.contentCard {
  background-color: #fff;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}
.service-scene-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 150rpx;
  background-color: #1890ff;
  color: #fff;
  padding: 2rpx 5rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
}
</style>
