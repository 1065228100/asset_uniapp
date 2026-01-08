<template>
  <view class="provider-container" @click="onItemClick">
    <image
      class="org-icon"
      :src="logo"
      mode="aspectFill"
      :style="{ width: '92rpx', height: '92rpx' }"
    />
    <view class="provider-content-bg" ref="providerContent">
      <view class="provider-org-name" :style="{ width: containerWidth + 'rpx' }">
        {{ dataObj.name }}
      </view>
      <!-- 注释掉的标签内容，如需要可以取消注释 -->
      <!-- <view class="tag-num-content">
        <view class="tag-content">安防监控维修</view>
        <view class="num-content">11</view>
      </view> -->
      <view class="filing-personnel-bg">
        <view class="filing-personnel-title">备案人员：</view>
        <view class="filing-personnel-num">{{ dataObj.userNum || 0 }}</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义 props
interface DataObj {
  name?: string
  userNum?: number
  logo?: string
  [key: string]: any
}

const props = defineProps<{
  dataObj: DataObj
}>()

// 定义 emits
const emit = defineEmits<{
  onItemClick: [dataObj: DataObj]
}>()

// 响应式数据
const containerWidth = ref(250)
const providerContent = ref()

// 图片路径处理
const orgDefaultIcon = computed(() => `${IMG_BASE_URL}/org-default-icon.png`)

// 计算属性
const logo = computed(() => {
  const logoUrl = props.dataObj.logo || ''
  if (logoUrl.length > 0) {
    return logoUrl
  }
  return orgDefaultIcon.value
})

// 方法
const onItemClick = () => {
  emit('onItemClick', props.dataObj)
}

// 生命周期
onMounted(() => {
  // nextTick(() => {
  //   // 在 UniApp 中获取元素宽度的方式
  //   uni
  //     .createSelectorQuery()
  //     .select('.provider-content-bg')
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
.provider-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: auto;
  background-color: #fbfbfb;
  border-radius: 8rpx; // 4px * 2 = 8rpx
  padding: 24rpx; // 12px * 2 = 24rpx
  box-sizing: border-box;
  flex-shrink: 0;
  margin-bottom: 20rpx; // 10px * 2 = 20rpx

  .org-icon {
    width: 92rpx; // 46px * 2 = 92rpx
    height: 92rpx; // 46px * 2 = 92rpx
    flex-shrink: 0;
    margin-right: 16rpx; // 8px * 2 = 16rpx
    border-radius: 8rpx;
  }

  .provider-content-bg {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    height: auto;
    box-sizing: border-box;

    .provider-org-name {
      width: 250rpx;
      word-wrap: break-word;
      word-break: break-all;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
      font-size: 32rpx; // 16px * 2 = 32rpx
      font-family: PingFangSC-Medium;
      color: #333;
    }

    .tag-num-content {
      display: flex;
      flex-direction: row;
      margin-top: 8rpx; // 4px * 2 = 8rpx
      width: 100%;

      .tag-content {
        margin-right: 16rpx; // 8px * 2 = 16rpx
        background: #ecf4ff;
        border-radius: 4rpx; // 2px * 2 = 4rpx
        padding: 4rpx 12rpx 4rpx 12rpx; // 2px 6px 2px 6px * 2 = 4rpx 12rpx 4rpx 12rpx
        flex-shrink: 0;
        font-size: 20rpx; // 10px * 2 = 20rpx
        color: #1187f7;
        font-family: PingFangSC-Regular;
      }

      .num-content {
        background: #ecf4ff;
        border-radius: 4rpx; // 2px * 2 = 4rpx
        padding: 4rpx 12rpx 4rpx 12rpx; // 2px 6px 2px 6px * 2 = 4rpx 12rpx 4rpx 12rpx
        flex-shrink: 0;
        font-size: 20rpx; // 10px * 2 = 20rpx
        color: #1187f7;
        font-family: PingFangSC-Regular;
      }
    }

    .filing-personnel-bg {
      display: flex;
      flex-direction: row;
      width: 100%;
      margin-top: 24rpx; // 12px * 2 = 24rpx
      align-items: center;

      .filing-personnel-title {
        flex-shrink: 0;
        font-size: 28rpx; // 14px * 2 = 28rpx
        font-family: PingFangSC-Regular;
        color: #333;
      }

      .filing-personnel-num {
        font-size: 32rpx; // 16px * 2 = 32rpx
        font-family: Alternate-Bold;
        color: #333;
      }
    }
  }
}
</style>
