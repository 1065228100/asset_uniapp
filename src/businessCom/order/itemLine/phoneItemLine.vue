<template>
  <ItemLine :label="label || ''" :labelWidth="labelWidth" :content="content || ''">
    <template v-slot:right>
      <view
        @click.stop="callPhone(phone)"
        v-if="phone"
        class="flex items-center text-color-[#1770FF] text-32rpx line-height-[58rpx]"
      >
        <image class="w-32rpx h-32rpx" :src="orderPhone" alt="" />
        <span class="ml-[8rpx] text-32rpx">联系Ta</span>
      </view>
    </template>
  </ItemLine>
</template>

<script setup lang="ts">
import ItemLine from './index.vue'
import { Icons } from '@/utils/iconGroups'

defineProps({
  label: String,
  labelWidth: {
    type: String,
    default: '1.8rem',
  },
  content: String,
  phone: String,
})
const orderPhone = Icons.orderIcons.orderPhone
const callPhone = (phone) => {
  uni.makePhoneCall({
    phoneNumber: phone, // 仅为示例
  })
}
</script>
