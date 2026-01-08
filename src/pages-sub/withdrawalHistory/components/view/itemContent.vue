<template>
  <view class="flex flex-col w-full">
    <text class="text-[30rpx] text-[#666666]">{{ modifyTime }}</text>
    <text class="text-[#333333] text-[30rpx] font-medium">{{ dataObj.payTypeStr || '--' }}</text>
    <view class="flex flex-row w-full" @click.stop="onCopy">
      <text class="text-[#333] text-[30rpx] font-medium mt-[6rpx]">
        流水号：{{ dataObj.payNo }}
      </text>
      <view class="flex flex-row justify-center items-center ml-[10rpx]">
        <view
          class="p-[4rpx_8rpx_4rpx_8rpx] box-border rounded-4rpx"
          :class="['bg-[#f5f5f5] text-[#999] text-[18rpx]']"
        >
          复制
        </view>
      </view>
    </view>
    <text v-if="dataObj.payForUserName" class="text-[#666666] text-[28rpx] font-normal mt-[6rpx]">
      提现用户：{{ dataObj.payForUserName }}
    </text>
    <text v-if="dataObj.status === 6" class="text-[#666666] text-[28rpx] font-normal mt-[6rpx]">
      预计1-3个工作日
    </text>
    <text class="text-[#666666] text-[28rpx] font-normal mt-[6rpx]">
      实际到账：{{ dataObj.actualAmountStr || '￥0.00' }}
    </text>
    <text class="text-[#666666] text-[28rpx] font-normal mt-[6rpx]">
      服务费：{{ dataObj.serviceAmountStr || '￥0.00' }}
    </text>
    <text v-if="dataObj.remark" class="text-[#666666] text-[28rpx] font-normal mt-[6rpx]">
      理由：{{ dataObj.remark || '' }}
    </text>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import dayjs from 'dayjs'
export default defineComponent({
  name: 'ItemContent',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const modifyTime = computed(() => {
      const modifyTime = props.dataObj.modifyTime || ''
      if (modifyTime.length > 0) {
        return dayjs(modifyTime * 1).format('YYYY-MM-DD HH:mm')
      }
      return ''
    })
    function onCopy() {
      const payNo = props.dataObj.payNo || ''
      uni.setClipboardData({
        data: payNo,
        success: () => {
          wx.showToast({ title: '已复制', icon: 'none' })
        },
        fail: () => {
          wx.showToast({ title: '复制失败', icon: 'none' })
        },
      })
    }
    onMounted(() => {})
    return { modifyTime, onCopy }
  },
})
</script>

<style lang="scss" scoped></style>
