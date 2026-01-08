<template>
  <view class="list-view-container">
    <view class="list-view-title">{{ title }}</view>
    <view class="list-view-line"></view>
    <view class="ProviderItem">
      <ProviderItem
        v-for="(item, index) in providerList"
        :dataObj="item"
        :key="index + item.id"
        @onItemClick="onItemClick"
      ></ProviderItem>
      <view class="list-view-empty" v-if="providerList.length == 0">
        <uv-empty text="暂无数据" mode="data"></uv-empty>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import ProviderItem from './listItem/provider.vue'

// 定义 props
interface ProviderItem {
  id: string | number
  [key: string]: any
}

const props = defineProps<{
  providerList: ProviderItem[]
}>()

// 定义 emits
const emit = defineEmits<{
  onProviderItemClick: [obj: any]
}>()

// 计算标题
const title = computed(() => {
  if (props.providerList.length == 0) {
    return '服务商详情'
  }
  return `服务商详情（${props.providerList.length}）`
})

// 方法
const onItemClick = (obj: any) => {
  emit('onProviderItemClick', obj)
}
</script>

<style lang="scss" scoped>
.list-view-container {
  margin-top: 20rpx; // 10px * 2 = 20rpx
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 30rpx 30rpx 10rpx 30rpx; // 15px 15px 5px 15px * 2 = 30rpx 30rpx 10rpx 30rpx
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 8rpx; // 4px * 2 = 8rpx

  .list-view-title {
    width: 100%;
    height: auto;
    text-align: left;
    font-size: 28rpx; // 14px * 2 = 28rpx
    font-family: PingFangSC-Medium;
    color: #333333;
  }

  .list-view-line {
    margin-top: 24rpx; // 12px * 2 = 24rpx
    margin-bottom: 24rpx; // 12px * 2 = 24rpx
    width: 100%;
    height: 2rpx; // 1px * 2 = 2rpx
    flex-shrink: 0;
    background-color: #e4e4e4;
  }

  .ProviderItem {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }

  .list-view-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    color: #999;
    font-size: 28rpx; // 14px * 2 = 28rpx
    font-family: PingFangSC-Regular;
    margin-bottom: 20rpx; // 10px * 2 = 20rpx
  }
}
</style>
