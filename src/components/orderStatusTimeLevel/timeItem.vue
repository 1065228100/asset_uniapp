<template>
  <view
    class="flex flex-row items-center justify-center h-full w-[170rpx] shrink-0 active:opacity-70"
    @click="onShowTimePopup"
  >
    <text class="text-[#333333] text-[28rpx] font-bold">时间</text>
    <view class="i-ic-twotone-arrow-drop-down text-[#000000] w-[46rpx] h-[46rpx]"></view>
    <uv-popup
      ref="timePopup"
      mode="bottom"
      round="16rpx"
      :overlay="true"
      :close-on-click-overlay="true"
      @close="closePopup"
      @maskClick="closePopup"
    >
      <div class="w-full shrink-0 pr-[30rpx] min-h-[520rpx] pb-[60rpx] pt-[60rpx] box-border">
        <div class="flex flex-col w-full">
          <view class="flex flex-row flex-wrap p-[0rpx_30rpx_0rpx_10rpx]">
            <view
              class="flex flex-col h-[52rpx] box-border items-center justify-center rounded-[8rpx] ml-[20rpx] mb-[20rpx]"
              v-for="(item, index) in tabList"
              :key="index"
              :style="{
                border: timeTypeActive === item.key ? '2rpx solid #0366FF' : '2rpx solid #EBEBEB',
                background: timeTypeActive === item.key ? '#E2EEFF' : '#F9F9F9',
              }"
              @click="onClickTabItem(item)"
            >
              <text
                class="text-[#333333] text-[26rpx] font-500 ml-[32rpx] mr-[32rpx]"
                :style="{ color: timeTypeActive === item.key ? '#207DF5' : '#708193' }"
              >
                {{ item.label }}
              </text>
            </view>
          </view>
        </div>
        <view class="flex flex-col pl-[30rpx] box-border">
          <DateRange
            v-if="timeTypeActive === 'customize'"
            class="w-full mt-[30rpx]"
            @onConfirm="onConfirm"
          />
        </view>
      </div>
    </uv-popup>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import DateRange from './dateRange.vue'

import dayjs from 'dayjs'

export default defineComponent({
  name: 'TimeSelect',
  components: { DateRange },
  setup(props, { emit }) {
    const timePopup = ref(null)
    const timeTypeActive = ref('year')
    const selectTime = ref([]) // 自定义选择的时间
    const internalTime = ref([]) // 内部使用的时间值，用于替代直接修改props

    const tabList = ref([
      { key: 'week', label: '近一周' },
      { key: 'month', label: '近一月' },
      { key: 'year', label: '近一年' },
      { key: 'customize', label: '自定义' },
    ])

    function onShowTimePopup() {
      timePopup?.value?.open()
    }
    function onClickTabItem(data) {
      timeTypeActive.value = data.key
      // 自定义不隐藏
      if (data.key === 'customize') {
        return
      }
      let startDateTime = dayjs().format('YYYY-MM-DD')
      const endDateTime = dayjs().format('YYYY-MM-DD')
      if (data.key === 'week') {
        startDateTime = dayjs().subtract(1, 'week').format('YYYY-MM-DD')
      }
      if (data.key === 'month') {
        startDateTime = dayjs().subtract(1, 'month').format('YYYY-MM-DD')
      }
      if (data.key === 'year') {
        startDateTime = dayjs().subtract(1, 'year').format('YYYY-MM-DD')
      }
      emit('onChange', { beginTime: startDateTime, endTime: endDateTime })
      closePopup()
    }

    function changeTime(time) {
      selectTime.value = time
    }
    // 更新内部时间并发出事件
    function updateInternalTime(value) {
      internalTime.value = value
      selectTime.value = value
    }
    function onConfirm(obj) {
      emit('onChange', emit('onChange', { beginTime: obj.beginTime, endTime: obj.endTime }))
      closePopup()
    }

    function closePopup() {
      timePopup?.value?.close()
    }
    return {
      timePopup,
      tabList,
      timeTypeActive,
      internalTime,
      onShowTimePopup,
      closePopup,
      onClickTabItem,
      updateInternalTime,
      changeTime,
      onConfirm,
    }
  },
})
</script>

<style></style>
