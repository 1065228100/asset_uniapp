<template>
  <view
    class="flex flex-col w-full bg-[#ffffff] rounded-[16rpx] pl-[32rpx] pr-[10rpx] box-border mt-[20rpx]"
  >
    <IconLabelCell
      class="w-full"
      title="证书管理"
      :showLine="false"
      @on-click="onSkillCentre"
    ></IconLabelCell>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import IconLabelCell from '@/components/cell/iconLabelCell.vue'

export default defineComponent({
  name: 'HeaderItem',
  components: { IconLabelCell },

  setup(props, { emit }) {
    function onSkillCentre() {
      uni.navigateTo({ url: '/pages-sub/certificationPage/index' })
    }
    onMounted(() => {})
    return { onSkillCentre }
  },
})
</script>

<style lang="scss" scoped></style>
