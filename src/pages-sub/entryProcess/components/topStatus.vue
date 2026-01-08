<template>
  <view
    class="flex flex-col w-full bg-[#fff] rounded-[20rpx] p-[30rpx_0rpx_30rpx_30rpx] box-border"
  >
    <view class="flex flex-row w-full">
      <view
        class="flex text-[#fff] text-[28rpx] p-[6rpx_8rpx_6rpx_8rpx] box-border rounded-[8rpx]"
        :style="{ background: statusBg }"
      >
        {{ dataObj.statusDesc || '' }}
      </view>
    </view>
    <view
      v-if="dataObj.status === 3"
      class="flex flex-row w-full text-[#666] text-[28rpx] mt-[10rpx]"
    >
      {{ dataObj.statusMemo || '' }}
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'TopStatus',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const statusBg = computed(() => {
      if (props.dataObj.status === 2) {
        return 'linear-gradient(to right, #FFCC97, #FFA82D)'
      } else if (props.dataObj.status === 3) {
        return 'linear-gradient(to right, #FF8692, #FF475A)'
      } else if (props.dataObj.status === 1) {
        return 'linear-gradient(to right, #899FFF, #475BFF)'
      }
      return ''
    })
    onMounted(() => {})
    return { statusBg }
  },
})
</script>

<style lang="scss" scoped></style>
