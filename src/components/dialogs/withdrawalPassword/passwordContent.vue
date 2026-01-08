<template>
  <view class="flex flex-col w-full relative">
    <view class="flex flex-row w-full justify-center">
      <view class="flex flex-row rounded-8rpx border-solid border-[2rpx] border-#aaaaaa">
        <view
          class="w-70rpx h-70rpx border-r-[2rpx] border-r border-r-solid border-r-[#aaaaaa] border-r-2rpx last:border-none"
          v-for="(item, index) in 6"
          :key="index"
        ></view>
      </view>
    </view>
    <view class="flex flex-row w-full justify-center absolute">
      <view class="flex flex-row rounded-8rpx">
        <view
          class="w-70rpx h-70rpx flex items-center justify-center"
          v-for="(item, index) in 6"
          :key="index"
        >
          <view class="w-20rpx h-20rpx bg-[#333333] rounded-full" v-if="showPoint(index)"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'

export default defineComponent({
  name: 'PasswordContent',
  props: {
    content: { type: String, default: '' },
  },
  setup(props, { emit }) {
    const list = computed(() => {
      return props.content.split('')
    })
    function showPoint(index) {
      const item = list.value[index] || ''
      if (item.length > 0) {
        return true
      }
      return false
    }
    onMounted(() => {})
    return { list, showPoint }
  },
})
</script>

<style lang="scss" scoped></style>
