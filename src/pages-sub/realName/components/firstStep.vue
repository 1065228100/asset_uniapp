<template>
  <view class="relative flex flex-col w-full h-full">
    <image class="w-full h-[462rpx]" :src="authBg" mode="aspectFill" />
    <text class="absolute text-[#ffffff] text-[28rpx] top-[20rpx] left-[30rpx]">
      您提交的资料只会用于实名认证审核
    </text>
    <text class="text-[#333333] text-[32rpx] mt-[20rpx] ml-[30rpx] font-medium">
      欢迎体验实名认证！
    </text>
    <view class="flex flex-row mt-[20rpx] ml-[30rpx] items-center" @click="onClick">
      <CheckBoxIconBtn v-model:value="active"></CheckBoxIconBtn>
      <text class="text-[#333333] text-[28rpx] ml-[10rpx]">
        本过程需要
        <text class="text-[#FFB44B]">您本人</text>
        亲自完成，仅需要1分钟！
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, computed, onMounted } from 'vue'
import CheckBoxIconBtn from '@/components/checkBox/checkBoxIcon.vue'
import { Icons } from '@/utils/iconGroups'

export default defineComponent({
  name: 'FirstStep',
  components: { CheckBoxIconBtn },

  setup(props, { emit }) {
    const authBg = Icons.mineIcons.authBg
    const state = reactive({ active: false })
    const { active } = toRefs(state)
    function onClick() {
      state.active = !state.active
      emit('change', state.active)
    }
    onMounted(() => {})
    return { authBg, active, onClick }
  },
})
</script>

<style lang="scss" scoped></style>
