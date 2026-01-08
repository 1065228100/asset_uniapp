<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full">
      <view
        class="text-[#000000] text-[32rpx] w-220rpx"
        :class="[
          !activePhone ? 'text-[#0366FF]' : 'text-[#333333]',
          !activePhone ? 'font-medium' : 'font-normal ',
        ]"
        @click.stop="onBtnClick('account')"
      >
        账号登录
      </view>
      <view
        class="text-[#000000] text-[32rpx] w-220rpx"
        :class="[
          activePhone ? 'text-[#0366FF]' : 'text-[#333333]',
          activePhone ? 'font-medium' : 'font-normal ',
        ]"
        @click.stop="onBtnClick('phone')"
      >
        手机号验证码
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
export default defineComponent({
  name: 'LoginType',
  props: {
    loginType: { type: String, default: 'account' },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const state = reactive({ activePhone: false })
    const { activePhone } = toRefs(state)

    watch(
      () => props.loginType,
      (newVal) => {
        activePhone.value = newVal === 'phone'
      },
    )
    function onBtnClick(type) {
      activePhone.value = type === 'phone'
      emit('click', type)
    }

    onMounted(() => {})
    return { activePhone, onBtnClick }
  },
})
</script>

<style lang="scss" scoped></style>
