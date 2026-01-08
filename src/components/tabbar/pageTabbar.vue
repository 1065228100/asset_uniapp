<template>
  <view class="relative flex flex-col w-full shrink-0">
    <view
      class="flex flex-col w-full z-1"
      :class="[
        '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
      ]"
    >
      <view class="h-[50px]"></view>
    </view>
    <view class="absolute w-full top-[-10px]">
      <BottomTabbar class="w-full"></BottomTabbar>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import BottomTabbar from './bottomTabbar.vue'
export default defineComponent({
  name: 'PageTabbar',
  components: { BottomTabbar },
  setup() {
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
