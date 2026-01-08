<template>
  <view class="flex flex-col w-full bg-[#ffffff] rounded-20rpx mt-20rpx">
    <ItemTop :dataObj="dataObj"></ItemTop>
    <view class="flex flex-col w-full p-[0rpx_20rpx_20rpx_20rpx] box-border">
      <ItemContent :dataObj="dataObj"></ItemContent>
      <ItemTime :dataObj="dataObj"></ItemTime>
      <view v-if="showConfirm" class="flex flex-row-reverse w-full">
        <view
          class="p-[4rpx_16rpx_4rpx_16rpx] box-border rounded-6rpx"
          :class="['text-[#fff] text-[26rpx] bg-[#0366FF] active:opacity-70']"
          @click.stop="confirmPayment"
        >
          确认收款
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import ItemTop from './view/itemTop.vue'
import ItemContent from './view/itemContent.vue'
import ItemTime from './view/itemTime.vue'
export default defineComponent({
  name: 'ListItem',
  components: { ItemTop, ItemContent, ItemTime },
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    function confirmPayment() {
      emit('confirmPayment', props.dataObj)
    }
    const showConfirm = computed(() => {
      return props.dataObj.status === 6 && props.dataObj.payType === 1
    })
    onMounted(() => {})
    return { showConfirm, confirmPayment }
  },
})
</script>

<style lang="scss" scoped></style>
