<template>
  <view class="list-view-container">
    <view class="list-view-container-bg">
      <view class="list-view-top" @click="onTopClick">
        <image
          class="left-arrow"
          :src="leftArrowIcon"
          mode="aspectFit"
          :style="{ width: '24rpx', height: '24rpx' }"
        />
        <view class="list-view-title">{{ title }}</view>
      </view>
      <view class="list-view-line"></view>
      <view class="list-view-empty" v-if="userList.length == 0">
        <uv-empty text="暂无数据" mode="data"></uv-empty>
      </view>
    </view>
    <view class="ProviderItem">
      <EngineerItem
        v-for="(item, index) in userList"
        :topRadius="index != 0"
        :key="index + item.id"
        :dataObj="item"
      ></EngineerItem>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'
import EngineerItem from './listItem/engineer.vue'

// 定义 props
interface UserItem {
  id: string | number
  [key: string]: any
}

const props = defineProps<{
  userList: UserItem[]
}>()

// 定义 emits
const emit = defineEmits<{
  onBackClick: []
}>()

// 图片路径处理
const leftArrowIcon = computed(() => `${IMG_BASE_URL}/arrow/left_arrow.png`)

// 计算标题
const title = computed(() => {
  if (props.userList.length == 0) {
    return '服务工程师详情'
  }
  return `服务工程师详情（${props.userList.length}）`
})

// 方法
const onTopClick = () => {
  emit('onBackClick')
}
</script>

<style lang="scss" scoped>
.list-view-container {
  margin-top: 20rpx; // 10px * 2 = 20rpx
  display: flex;
  flex-direction: column;
  width: 100%;

  .list-view-container-bg {
    display: flex;
    flex-direction: column;
    padding: 30rpx; // 15px * 2 = 30rpx
    box-sizing: border-box;
    background-color: #fff;
    border-top-left-radius: 8rpx; // 4px * 2 = 8rpx
    border-top-right-radius: 8rpx; // 4px * 2 = 8rpx
  }

  .list-view-top {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: auto;
    align-items: center;

    .left-arrow {
      flex-shrink: 0;
      height: 24rpx; // 12px * 2 = 24rpx
      width: 24rpx; // 12px * 2 = 24rpx
      margin-right: 16rpx; // 8px * 2 = 16rpx
    }

    .list-view-title {
      width: 100%;
      height: auto;
      text-align: left;
      font-size: 28rpx; // 14px * 2 = 28rpx
      font-family: PingFangSC-Medium;
      color: #333333;
    }
  }

  .list-view-line {
    margin-top: 24rpx; // 12px * 2 = 24rpx
    width: 100%;
    height: 2rpx; // 1px * 2 = 2rpx
    flex-shrink: 0;
    background-color: #e4e4e4;
  }

  .list-view-empty {
    margin-top: 24rpx; // 12px * 2 = 24rpx
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    color: #999;
    font-size: 28rpx; // 14px * 2 = 28rpx
    font-family: PingFangSC-Regular;
  }

  .ProviderItem {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }
}
</style>
