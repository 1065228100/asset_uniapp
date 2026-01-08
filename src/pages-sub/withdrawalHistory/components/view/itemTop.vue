<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full">
      <view class="flex flex-col shrink-0">
        <view
          v-if="levelName"
          class="flex p-[2rpx_20rpx_4rpx_20rpx] box-border rounded-[20rpx_0_20rpx_0]"
          :class="['text-[20rpx] text-[#ffffff] font-medium']"
          :style="{ background: levelBg }"
        >
          {{ levelName }}
        </view>
      </view>
      <text class="flex-1 text-[30rpx] text-[#666666] font-medium ml-[20rpx] mt-20rpx"></text>
      <text class="text-[32rpx] text-[#333333] font-medium m-[20rpx_20rpx_0rpx_10rpx]">
        {{ dataObj.amountStr || '￥0.00' }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'

export default defineComponent({
  name: 'ItemTop',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    dataList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    const levelBg = computed(() => {
      if (props.dataObj.status === 1 || props.dataObj.status === 4) {
        return 'linear-gradient(to right, #FFCC97, #FFA82D)'
      } else if (props.dataObj.status === 3 || props.dataObj.status === 5) {
        return 'linear-gradient(to right, #FF8692, #FF475A)'
      } else if (props.dataObj.status === 6) {
        return 'linear-gradient(to right, #899FFF, #475BFF)'
      } else if (props.dataObj.status === 2) {
        return 'linear-gradient(to right, #89D3C5, #00C49E)'
      }
      return ''
    })

    const levelName = computed(() => {
      if (props.dataObj.status === 1) {
        return '提交'
      } else if (props.dataObj.status === 2) {
        return '提现成功'
      } else if (props.dataObj.status === 3) {
        return '提现失败'
      } else if (props.dataObj.status === 4) {
        return '审批中'
      } else if (props.dataObj.status === 5) {
        return '审批拒绝'
      } else if (props.dataObj.status === 6) {
        return '审批通过'
      }
      return ''
    })

    onMounted(() => {})
    return { levelName, levelBg }
  },
})
</script>

<style lang="scss" scoped></style>
