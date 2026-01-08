<template>
  <view class="status-list-background">
    <view
      class="status-item-bg"
      v-for="(item, index) in list"
      :key="index"
      @click="onItemClick(item)"
    >
      <view class="item-title" :class="{ active: item.active }">
        {{ item.name || '' }}
      </view>
      <view class="item-num" :class="{ active: item.active }" v-if="getItemNum(item).show">
        {{ getItemNum(item).text }}
      </view>
      <!-- <view class="timeout-title" v-if="getTimeoutNum(item).show">
        {{ '超时' + getTimeoutNum(item).text }}
      </view> -->
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue'

// 定义组件名称
defineOptions({
  name: 'StatusList',
})

// 定义props
interface StatusItem {
  name?: string
  num?: string | number
  timeoutNum?: string | number
  active?: boolean
  [key: string]: any
}

interface Props {
  list: StatusItem[]
}

const props = withDefaults(defineProps<Props>(), {
  list: () => [],
})

// 定义emits
const emit = defineEmits<{
  onItemClick: [item: StatusItem]
}>()

// 响应式数据
const activeObj = ref<StatusItem>({})

// 设置数据
const setData = () => {
  props.list.forEach((element) => {
    if (element.active) {
      activeObj.value = element
    }
  })
}

// 获取项目数量显示信息
const getItemNum = (obj: StatusItem) => {
  const num = (obj.num || '0') + ''
  const item = { text: num, show: false }
  if (parseInt(num) > 0) {
    item.show = true
  }
  if (parseInt(num) > 99) {
    item.text = '99+'
  }
  return item
}

// 获取超时数量显示信息
const getTimeoutNum = (obj: StatusItem) => {
  const timeoutNum = (obj.timeoutNum || '0') + ''
  const item = { text: timeoutNum, show: false }
  if (parseInt(timeoutNum) > 0) {
    item.show = true
  }
  if (parseInt(timeoutNum) > 99) {
    item.text = '99+'
  }
  return item
}

// 点击项目
const onItemClick = (obj: StatusItem) => {
  console.log(activeObj.value)
  activeObj.value.active = false
  obj.active = true
  activeObj.value = obj
  emit('onItemClick', obj)
}

// 监听list变化
watch(
  () => props.list,
  () => {
    setData()
  },
  { deep: true },
)

// 组件挂载时设置数据
onMounted(() => {
  setData()
})
</script>

<style lang="scss" scoped>
.status-list-background {
  display: flex;
  flex-direction: row;
  width: 100%;
  // padding: 30rpx;
  box-sizing: border-box;
  background: #fff;
  overflow: hidden;
  overflow-x: scroll;
  padding-top: 0;
  padding-bottom: 30rpx;

  .status-item-bg {
    position: relative;
    display: flex;
    align-items: center;
    width: auto;
    height: 60rpx;
    background-color: #f7f7f7;
    border-radius: 60rpx;
    padding-left: 20rpx;
    padding-right: 20rpx;
    box-sizing: border-box;
    margin-right: 16rpx;
    flex-shrink: 0;

    .item-title {
      font-size: 24rpx;
      color: #333333;
      flex-shrink: 0;
    }

    .item-title.active {
      color: #1770ff;
      font-family: PingFangSC-Bold;
    }

    .item-num {
      margin-left: 4rpx;
      font-size: 24rpx;
      color: #333333;
      flex-shrink: 0;
    }

    .item-num.active {
      color: #1770ff;
      font-family: PingFangSC-Bold;
    }

    .timeout-title {
      position: absolute;
      top: -20rpx;
      right: 10rpx;
      font-size: 20rpx;
      background: red;
      color: #fff;
      padding: 4rpx 8rpx 4rpx 8rpx;
      box-sizing: border-box;
      border-radius: 20rpx;
    }
  }
}
</style>
