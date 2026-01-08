<template>
  <view class="flex flex-col w-full shrink-0">
    <view
      class="relative flex flex-row w-full h-[60px] shrink-0 bg-[#ffffff] mt-[10px]"
      :class="['shadow-[0px_-2px_4px_0px_rgba(0,0,0,0.09)]']"
    >
      <view class="absolute flex flex-row w-full h-full top-[-10px] justify-center">
        <view
          class="w-[45px] h-[45px] rounded-full bg-[#ffffff]"
          :class="['shadow-[0px_-2px_4px_0px_rgba(0,0,0,0.09)]']"
        ></view>
      </view>
      <view class="absolute flex flex-row w-full h-full top-[0] justify-center bg-[#ffffff]"></view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'BottomTabbarBg',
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
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
