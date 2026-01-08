<template>
  <view
    class="engineer-container"
    :style="{
      borderTopLeftRadius: topRadius ? '8rpx' : '0rpx',
      borderTopRightRadius: topRadius ? '8rpx' : '0rpx',
    }"
  >
    <image
      class="user-icon"
      :src="userAvatar"
      mode="aspectFill"
      :style="{ width: '92rpx', height: '92rpx' }"
    />
    <view class="engineer-content-bg" ref="engineerContent">
      <view class="engineer-user-item-bg">
        <view class="engineer-user-name">
          {{ dataObj.externalUserName || '' }}
        </view>
        <view
          class="view-certificate"
          :style="{ color: viewCertificate ? '#999999' : '#0171FB' }"
          @click="onViewCertificate"
        >
          查看证件
        </view>
      </view>
      <view class="engineer-user-item" :style="{ width: containerWidth + 'rpx' }">
        {{ dataObj.phone || '' }}
      </view>
      <view class="engineer-user-item" :style="{ width: containerWidth + 'rpx' }">
        {{ dataObj.externalProviderName || '' }}
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义 props
interface DataObj {
  externalUserName?: string
  phone?: string
  externalProviderName?: string
  faceImageUrl?: string
  files?: Array<{ fileUrl: string }>
  [key: string]: any
}

const props = defineProps<{
  dataObj: DataObj
  topRadius?: boolean
}>()

// 响应式数据
const containerWidth = ref(250)
const engineerContent = ref()

// 图片路径处理
const userDefaultIcon = computed(() => `${IMG_BASE_URL}/user-default-icon.png`)

// 计算属性
const userAvatar = computed(() => {
  const faceImageUrl = props.dataObj.faceImageUrl || ''
  if (faceImageUrl.length > 0) {
    return faceImageUrl
  }
  return userDefaultIcon.value
})

const viewCertificate = computed(() => {
  const files = props.dataObj.files || []
  if (files.length == 0) {
    return true
  }
  return false
})

// 方法
const onViewCertificate = () => {
  if (viewCertificate.value) {
    return
  }
  const files = props.dataObj.files || []
  const fileUrls: string[] = []
  files.forEach((element) => {
    const fileUrl = element.fileUrl
    fileUrls.push(fileUrl)
  })

  // 使用 uni.previewImage 替代 vant 的 ImagePreview
  uni.previewImage({
    urls: fileUrls,
    current: 0,
  })
}

// 生命周期
onMounted(() => {
  // nextTick(() => {
  //   // 在 UniApp 中获取元素宽度的方式
  //   uni
  //     .createSelectorQuery()
  //     .select('.engineer-content-bg')
  //     .boundingClientRect((data: any) => {
  //       if (data) {
  //         containerWidth.value = data.width * 2 // 转换为 rpx
  //       }
  //     })
  //     .exec()
  // })
})
</script>

<style lang="scss" scoped>
.engineer-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: auto;
  background-color: #fff;
  border-radius: 8rpx; // 4px * 2 = 8rpx
  padding: 24rpx; // 12px * 2 = 24rpx
  box-sizing: border-box;
  flex-shrink: 0;
  margin-bottom: 20rpx; // 10px * 2 = 20rpx

  .user-icon {
    width: 92rpx; // 46px * 2 = 92rpx
    height: 92rpx; // 46px * 2 = 92rpx
    flex-shrink: 0;
    margin-right: 16rpx; // 8px * 2 = 16rpx
    object-fit: cover;
    border-radius: 50%;
  }

  .engineer-content-bg {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    height: auto;
    box-sizing: border-box;

    .engineer-user-item-bg {
      display: flex;
      flex-direction: row;
      width: 100%;
      height: auto;
      flex-shrink: 0;
      align-items: center;

      .engineer-user-name {
        flex-grow: 1;
        font-size: 32rpx; // 16px * 2 = 32rpx
        font-family: PingFangSC-Medium;
        color: #333;
      }

      .view-certificate {
        flex-shrink: 0;
        font-family: PingFangSC-Regular;
        font-size: 28rpx; // 14px * 2 = 28rpx
      }
    }

    .engineer-user-item {
      margin-top: 12rpx; // 6px * 2 = 12rpx
      width: 250rpx;
      word-wrap: break-word;
      word-break: break-all;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
      font-size: 28rpx; // 14px * 2 = 28rpx
      font-family: PingFangSC-Regular;
      color: #666666;
    }
  }
}
</style>
