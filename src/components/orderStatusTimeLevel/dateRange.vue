<template>
  <view class="flex flex-col w-full shrink-0">
    <view class="flex flex-row w-full h-[72rpx] shrink-0 items-center">
      <!-- 开始时间显示区 -->
      <view
        class="flex-1 flex flex-row h-full items-center justify-center bg-[#F9F9F9] rounded-[8rpx]"
        @click.stop="openStartPicker"
      >
        <text v-if="!startTimeStr" class="text-[#999999] text-[28rpx]">请选择开始时间</text>
        <text v-else class="text-[#207DF5] text-[28rpx]">{{ startTimeStr }}</text>
      </view>

      <!-- 分隔线 -->
      <view class="w-[20rpx] h-[3rpx] bg-[#999999] mx-[16rpx] shrink-0"></view>

      <!-- 结束时间显示区 -->
      <view
        class="flex-1 flex flex-row h-full items-center justify-center bg-[#F9F9F9] rounded-[8rpx]"
        @click.stop="openEndPicker"
      >
        <text v-if="!endTimeStr" class="text-[#999999] text-[28rpx]">请选择结束时间</text>
        <text v-else class="text-[#207DF5] text-[28rpx]">{{ endTimeStr }}</text>
      </view>
    </view>
    <view
      class="flex flex-col items-center justify-center w-full h-[94rpx] mt-[120rpx] rounded-full bg-[#0366FF]"
      @click="onConfirmClick"
    >
      <text class="text-[32rpx] text-[#ffffff] font-medium">确定</text>
    </view>
    <!-- 隐藏的开始/结束选择器 -->
    <uv-datetime-picker
      ref="startTimePicker"
      v-model="startDateTime"
      mode="date"
      :zIndex="20075"
      :minDate="startMinDate"
      :maxDate="startMaxDate"
      :formatter="formatter"
      :closeOnClickOverlay="false"
      @confirm="startConfirm"
    ></uv-datetime-picker>
    <uv-datetime-picker
      ref="endTimePicker"
      v-model="endDateTime"
      mode="date"
      :zIndex="20075"
      :minDate="endMinDate"
      :maxDate="endMaxDate"
      :formatter="formatter"
      :closeOnClickOverlay="false"
      @confirm="endConfirm"
    ></uv-datetime-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch } from 'vue'
import { formatDate } from '@/utils/index'

export default defineComponent({
  name: 'DateRange',

  emits: ['onConfirm', 'onShowPopup'],
  setup(prop, { emit }) {
    // --- 计算“今天 00:00” 和 “一年前今天 00:00” 时间戳 ---
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayTs = Number(today)

    const oneYearAgo = new Date(today)
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
    const oneYearAgoTs = Number(oneYearAgo)

    // --- 响应式状态 ---
    const startDateTime = ref<number>(todayTs) // 选中的开始时间戳
    const endDateTime = ref<number>(todayTs) // 选中的结束时间戳

    const startMinDate = ref<number>(oneYearAgoTs) // 开始最小：一年以前
    const startMaxDate = ref<number>(todayTs) // 开始最大：初始为今天，后续受结束约束

    const endMinDate = ref<number>(oneYearAgoTs) // 结束最小：初始为一年以前，后续受开始约束
    const endMaxDate = ref<number>(todayTs) // 结束最大：今天

    const startTimeStr = ref<string>('') // 页面上显示的开始文字
    const endTimeStr = ref<string>('') // 页面上显示的结束文字

    // Picker 实例引用，用来 open()
    const startTimePicker = ref<any>(null)
    const endTimePicker = ref<any>(null)

    // 格式化器：年月日后缀
    function formatter(type: string, val: number) {
      if (type === 'year') return `${val}年`
      if (type === 'month') return `${val}月`
      if (type === 'day') return `${val}日`
      return val
    }

    // 打开选择器
    function openStartPicker() {
      emit('onShowPopup')
      startTimePicker.value?.open()
    }
    function openEndPicker() {
      emit('onShowPopup')
      endTimePicker.value?.open()
    }

    // 确认回调：只更新值，watch 里会处理显示和约束
    function startConfirm(obj: any) {
      startDateTime.value = obj.value
    }
    function endConfirm(obj: any) {
      endDateTime.value = obj.value
    }

    function onConfirmClick() {
      emit('onConfirm', { beginTime: startTimeStr.value, endTime: endTimeStr.value })
    }

    watch(
      startDateTime,
      (newVal) => {
        startTimeStr.value = formatDate(`${newVal}`, 'yyyy-MM-dd')
        endMinDate.value = newVal
        startMaxDate.value = Math.min(endDateTime.value, todayTs)
      },
      { immediate: true },
    )

    watch(
      endDateTime,
      (newVal) => {
        endTimeStr.value = formatDate(`${newVal}`, 'yyyy-MM-dd')
        startMaxDate.value = newVal
        endMinDate.value = Math.max(startDateTime.value, oneYearAgoTs)
      },
      { immediate: true },
    )

    // 初始挂载时，确保文本正确
    onMounted(() => {
      startTimeStr.value = formatDate(`${startDateTime.value}`, 'yyyy-MM-dd')
      endTimeStr.value = formatDate(`${endDateTime.value}`, 'yyyy-MM-dd')
    })

    return {
      startDateTime,
      endDateTime,
      startMinDate,
      startMaxDate,
      endMinDate,
      endMaxDate,
      startTimeStr,
      endTimeStr,
      formatter,
      openStartPicker,
      openEndPicker,
      startTimePicker,
      endTimePicker,
      startConfirm,
      endConfirm,
      onConfirmClick,
    }
  },
})
</script>

<style scoped>
/* 如需微调样式可在此处补充 */
</style>
