<template>
  <view class="flex flex-col w-full">
    <view
      v-if="list.length > 0"
      class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-[20rpx] mb-[20rpx]"
    ></view>
    <view class="flex flex-row flex-wrap w-full">
      <view class="flex flex-col w-1/2" v-for="(item, index) in list" :key="index">
        <text class="text-[#666666] text-[28rpx]">{{ item.label }}</text>
        <text class="text-[#333333] text-[28rpx] mb-[6rpx]">{{ item.value }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import dayjs from 'dayjs'

export default defineComponent({
  name: 'ItemTime',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    // const items = [
    //   { label: '申请时间', value: '2025-08-18 16:57' },
    //   { label: '审核时间', value: '2025-08-18 16:57' },
    //   { label: '打款时间', value: '2025-08-18 16:57' },
    //   { label: '到账时间', value: '2025-08-18 16:57' },
    // ]
    const list = computed(() => {
      const ls = []
      const commitTime = props.dataObj.commitTime || ''
      if (commitTime.length > 0) {
        const time = dayjs(commitTime * 1).format('YYYY-MM-DD HH:mm')
        ls.push({ label: '申请时间', value: time })
      }
      const approveTime = props.dataObj.approveTime || ''
      if (approveTime.length > 0) {
        const time = dayjs(approveTime * 1).format('YYYY-MM-DD HH:mm')
        ls.push({ label: '审核时间', value: time })
      }

      const payTime = props.dataObj.payTime || ''
      if (payTime.length > 0) {
        const time = dayjs(payTime * 1).format('YYYY-MM-DD HH:mm')
        ls.push({ label: '打款时间', value: time })
      }

      const finishTime = props.dataObj.finishTime || ''
      if (finishTime.length > 0) {
        const time = dayjs(finishTime * 1).format('YYYY-MM-DD HH:mm')
        ls.push({ label: '到账时间', value: time })
      }
      return ls
    })
    onMounted(() => {})
    return { list }
  },
})
</script>

<style lang="scss" scoped></style>
