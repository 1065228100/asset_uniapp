<template>
  <view
    class="flex flex-col w-full bg-[#fff] rounded-[20rpx] p-[30rpx_0rpx_30rpx_30rpx] box-border"
  >
    <view class="flex flex-row w-full mb-30rpx">
      <image class="w-40rpx h-40rpx shrink-0 mr-16rpx" :src="starIcon" />
      <text class="text-[#333] text-[32rpx] font-medium">工程师入驻优势</text>
    </view>
    <view class="flex flex-row w-full">
      <view
        v-for="(item, index) in list"
        :key="index"
        class="flex flex-col w-1/3 mt-20rpx pr-20rpx box-border"
      >
        <view
          class="flex flex-col w-full p-[20rpx] box-border rounded-20rpx"
          :style="{ background: item.bgColor }"
        >
          <view
            class="flex flex-col items-center justify-center h-80rpx w-80rpx rounded-full"
            :style="{ background: item.tagBgColor }"
          >
            <image class="w-40rpx h-40rpx mb-8rpx mr-2rpx" :src="item.icon" />
          </view>
          <text class="text-[#333] text-[26rpx] font-medium mt-10rpx">{{ item.name }}</text>
          <text class="text-[#333] text-[24rpx] mt-10rpx">{{ item.desc }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'TipItem',

  setup(props, { emit }) {
    const briefcaseIcon = Icons.mineIcons.briefcaseIcon
    const degreeIcon = Icons.mineIcons.degreeIcon
    const exchangeIcon = Icons.mineIcons.exchangeIcon
    const starIcon = Icons.mineIcons.starIcon
    const list = [
      {
        name: '专业服务机会',
        desc: '获取更多专业服务项目，拓展业务渠道',
        icon: briefcaseIcon,
        bgColor: '#F0F6FE',
        tagBgColor: '#DEEAFC',
      },
      {
        name: '技能提升',
        desc: '参与专业培训和技能认证，提升职业竞争力',
        icon: degreeIcon,
        bgColor: '#F2FDF5',
        tagBgColor: '#E2FBE8',
      },
      {
        name: '行业交流',
        desc: '加入专业工程师社区，拓展行业人脉资源',
        icon: exchangeIcon,
        bgColor: '#F9F5FE',
        tagBgColor: '#F1E8FD',
      },
    ]
    onMounted(() => {})
    return { starIcon, list }
  },
})
</script>

<style lang="scss" scoped></style>
