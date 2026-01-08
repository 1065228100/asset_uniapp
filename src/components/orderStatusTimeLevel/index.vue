<template>
  <view class="flex flex-col w-full shrink-0">
    <view class="flex flex-row items-center w-full h-[88rpx] shrink-0">
      <PopUpItem
        v-if="showStatus"
        title="工单状态"
        :statusList="$props.statusList"
        :defaultValue="$props.defaultValue"
        @orderStatusChange="onOrderStatus"
      ></PopUpItem>
      <TimeItem @onChange="dateChange"></TimeItem>
      <PopUpItem
        v-if="showLevel"
        title="优先级"
        :statusList="$props.levelList"
        :defaultValue="$props.defaultLevel"
        @orderStatusChange="onOrderLevel"
      ></PopUpItem>
      <view class="flex-1"></view>
    </view>
    <view v-if="$props.showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF] shrink-0"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import PopUpItem from './popUpItem.vue'
import TimeItem from './timeItem.vue'
export default defineComponent({
  name: 'OrderStatusTimeLevel',
  components: { PopUpItem, TimeItem },
  props: {
    statusList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    defaultValue: { type: String, default: '' },
    defaultLevel: { type: String, default: '' },
    levelList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    showLine: { type: Boolean, default: true },
  },

  emits: ['orderStatusChange', 'dateChange', 'levelChange'],
  setup(props, { emit }) {
    const showStatus = computed(() => {
      return props.statusList.length > 0
    })

    const showLevel = computed(() => {
      return props.levelList.length > 0
    })
    function onOrderStatus(obj) {
      emit('orderStatusChange', obj)
    }

    function dateChange(obj) {
      if (!obj) {
        return
      }
      emit('dateChange', obj)
    }
    function onOrderLevel(obj) {
      emit('levelChange', obj)
    }

    return { showStatus, showLevel, onOrderStatus, dateChange, onOrderLevel }
  },
})
</script>

<style lang="scss" scoped></style>
