<!--
 * @Descripttion: 用于工单详情内的图片展示及点击查看label块，不再频繁的书写样式和方法
 * @Author: hehua
 * @Date: 2024-07-03 15:30:20
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-03 18:10:13
-->
<template>
  <ItemLine :label="label || ''" :labelWidth="labelWidth" labelPosition="left" :isSlot="true">
    <view class="cont">
      <view class="imgList" v-if="showImgs.length">
        <image
          v-for="(item, index) in showImgs"
          :src="item"
          alt=""
          :key="index"
          @tap="previewImage(index)"
        />
      </view>
      <text v-else class="no-image-text">暂无图片</text>
    </view>
  </ItemLine>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import ItemLine from './index.vue'

export default defineComponent({
  name: 'ImageItemLine',
  components: { ItemLine },
  props: {
    labelWidth: {
      type: String,
      default: '180rpx',
    },
    label: String,
    imgs: {
      // 图片数组
      type: Array,
      default: () => [],
    },
    isUrls: {
      // 是否为Stringurls  true-->['',''],true就是，false-->[{url:'',uri:''}]
      type: Boolean,
      default: true,
    },
  },
  setup(props) {
    const showImgs = computed(() => {
      if (!props.imgs) return []
      return props.isUrls ? props.imgs : props.imgs.map((v: any) => v.url || v.uri)
    })

    const previewImage = (index: number) => {
      uni.previewImage({
        urls: showImgs.value,
        current: index,
      })
    }

    return {
      showImgs,
      previewImage,
    }
  },
})
</script>

<style lang="scss" scoped>
.cont {
  width: 100%;
}

.imgList {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 8rpx;

  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    border-radius: 12rpx;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
    transition: transform 0.2s ease;

    &:active {
      transform: scale(0.95);
    }
  }
}

.no-image-text {
  color: #bbb;
  font-size: 28rpx;
  line-height: 44rpx;
  display: block;
  margin-top: 8rpx;
}
</style>
