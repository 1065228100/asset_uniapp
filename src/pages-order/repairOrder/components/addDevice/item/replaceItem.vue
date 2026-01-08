<template>
  <view class="replace-item-bg">
    <DeviceScan
      v-if="isRepairObjEmpty"
      title="换下设备"
      type="repair"
      @onScanClick="onRepairScanClick"
    ></DeviceScan>
    <view class="device-content-bg" v-else>
      <DeviceItem
        title="换下设备"
        type="repair"
        :dataObj="dataObj.repair"
        @deleteClick="deleteClick"
      ></DeviceItem>
    </view>
    <view style="height: 20rpx; flex-shrink: 0"></view>
    <DeviceScan
      v-if="isReplaceObjEmpty"
      title="替换设备"
      type="replace"
      @onScanClick="onReplaceScanClick"
    ></DeviceScan>

    <view class="device-content-bg" v-else>
      <DeviceItem
        title="替换设备"
        type="replace"
        :dataObj="dataObj.replace"
        @deleteClick="deleteClick"
      ></DeviceItem>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import DeviceScan from './relaceItem/deviceScan.vue'
import DeviceItem from './relaceItem/deviceItem.vue'

// 定义组件名称
defineOptions({
  name: 'ReplaceItem',
})

// 定义props
interface Props {
  dataObj?: {
    repair: { isObjEmpty: boolean; [key: string]: any }
    replace: { isObjEmpty: boolean; [key: string]: any }
  }
}

const props = withDefaults(defineProps<Props>(), {
  dataObj: () => ({
    repair: { isObjEmpty: true },
    replace: { isObjEmpty: true },
  }),
})

// 定义emits
const emit = defineEmits<{
  onRepairScanClick: [data: any]
  onReplaceScanClick: [data: any]
  deleteClick: []
}>()

// 计算属性
const isRepairObjEmpty = computed(() => {
  return props.dataObj.repair.isObjEmpty
})

const isReplaceObjEmpty = computed(() => {
  return props.dataObj.replace.isObjEmpty
})

// 方法
const onRepairScanClick = () => {
  emit('onRepairScanClick', props.dataObj.repair)
}

const onReplaceScanClick = () => {
  emit('onReplaceScanClick', props.dataObj)
}

const deleteClick = () => {
  emit('deleteClick')
}
</script>

<style lang="scss" scoped>
.replace-item-bg {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  background: #f9fafe;
  border-radius: 10rpx;
  padding: 20rpx;

  .device-content-bg {
    display: flex;
    flex-direction: column;
    width: 100%;
  }
}
</style>
