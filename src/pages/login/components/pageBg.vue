<template>
  <view class="flex flex-col w-full h-full bg-[#49A2F8]">
    <view class="relative flex flex-col w-full">
      <image class="absolute z-0 top-0 left-0 w-full" :src="loginBgPeople" mode="aspectFill" />
      <view class="z-1 flex flex-col w-full gap-[24rpx]">
        <view class="flex flex-col w-full shrink-0 p-[0_0_8rpx_0] box-border hero-section">
          <view :style="{ height: statusBarHeight + 'px' }"></view>
          <view
            class="flex flex-row w-full shrink-0 items-center justify-center z-100"
            :style="{ height: navBarHeight + 'px' }"
          >
            <view
              class="shrink-0 flex flex-row items-center active:opacity-70"
              :class="['pl-[26rpx] box-border']"
              :style="{ height: navBarHeight + 'px', width: navBarHeight + 'px' }"
              @click.stop="navigateBack"
            >
              <image class="w-[30rpx] h-[30rpx]" :src="whiteArrowLeft" mode="aspectFit" />
            </view>
            <text class="flex-1 font-bold text-[34rpx] text-center" :style="{ color: '#ffffff' }">
              {{ title }}
            </text>
            <view
              class="shrink-0"
              :style="{ height: navBarHeight + 'px', width: navBarHeight + 'px' }"
            ></view>
          </view>
        </view>
        <view class="flex flex-row w-full">
          <view class="flex-1 flex-col p-[0rpx_0rpx_0rpx_46rpx]">
            <image class="w-[46rpx] h-[46rpx]" :src="logo" mode="aspectFill" />
            <view class="mt-18rpx text-[#ffffff] text-[46rpx] font-medium">欢迎使用</view>
            <view class="mt-18rpx text-[#ffffff] text-[30rpx] font-medium">
              “亿”键安防 安心未来
            </view>
          </view>
          <image class="w-232rpx h-400rpx" :src="loginBg" mode="aspectFill" />
        </view>
        <view class="flex-1 flex flex-col w-full"><slot></slot></view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, onMounted, reactive, toRefs } from 'vue'
import { Icons } from '@/utils/iconGroups'
import { getNavHeight } from '@/utils/index'
export default defineComponent({
  name: 'PageBg',
  props: {
    title: { type: String, default: '登录' },
  },
  setup(props, { emit }) {
    const navInfos = getNavHeight()
    const loginBgPeople = Icons.loginIcons.loginBgPeople
    const loginBg = Icons.loginIcons.loginBg
    const logo = Icons.loginIcons.logo
    const whiteArrowLeft = Icons.images.whiteArrowLeft
    const state = reactive({ navBarHeight: 0, statusBarHeight: 0 })
    const { navBarHeight, statusBarHeight } = toRefs(state)
    navBarHeight.value = navInfos.navBarHeight
    statusBarHeight.value = navInfos.statusBarHeight
    function navigateBack() {
      uni.navigateBack()
    }
    onMounted(() => {})
    return {
      loginBgPeople,
      loginBg,
      logo,
      whiteArrowLeft,
      statusBarHeight,
      navBarHeight,
      navigateBack,
    }
  },
})
</script>

<style lang="scss" scoped></style>
