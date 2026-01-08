<template>
  <view class="flex flex-col w-full">
    <view
      :class="[
        'flex flex-row w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center active:opacity-70',
      ]"
      @click="onClick"
    >
      <text v-if="required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0 mr-[16rpx]">
        {{ $props.title }}
      </text>
      <text v-if="!showPlaceholder" class="flex-1 text-right text-[#333333] text-[30rpx]">
        {{ content }}
      </text>
      <text v-if="showPlaceholder" class="flex-1 text-right text-[#999999] text-[28rpx]">
        {{ placeholder }}
      </text>
      <view class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]" />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
    <uv-datetime-picker
      ref="datetimePicker"
      v-model="dateTime"
      mode="datetime"
      :minDate="minDate"
      :maxDate="maxDate"
      :formatter="formatter"
      @confirm="confirm"
    ></uv-datetime-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { formatDate } from '@/utils/index'
export default defineComponent({
  name: 'DateTimePickerCell',
  props: {
    title: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const datetimePicker = ref(null)
    const content = ref('')
    const dateTime = ref(null)
    const now = new Date()
    const minDate = ref(Number(now))
    now.setFullYear(now.getFullYear() + 10)
    const maxDate = ref(Number(now))
    const placeholder = computed(() => {
      if (props.title === '') {
        return '请选择时间'
      }
      return `请选择${props.title}`
    })

    const showPlaceholder = computed(() => {
      if (content.value === '') {
        return true
      }
      return false
    })

    function formatter(type, value) {
      if (type === 'year') {
        return `${value}年`
      }
      if (type === 'month') {
        return `${value}月`
      }
      if (type === 'day') {
        return `${value}日`
      }
      return value
    }
    const onClick = () => {
      datetimePicker?.value.open()
    }
    const confirm = (obj: any) => {
      const value = obj.value
      content.value = formatDate(obj.value, 'yyyy-MM-dd hh:mm')
      emit('dataChange', {
        formatDate: 'yyyy-MM-dd hh:mm',
        dateTime: content.value,
        timestamp: value,
      })

      console.log(value)
    }

    onMounted(() => {
      const nowTime = new Date()
      nowTime.setHours(nowTime.getHours() + 3)
      const timestamp = Number(nowTime)
      dateTime.value = timestamp
      content.value = formatDate(`${timestamp}`, 'yyyy-MM-dd hh:mm')
      emit('dataChange', {
        formatDate: 'yyyy-MM-dd hh:mm',
        dateTime: content.value,
        timestamp: minDate.value,
      })
    })
    return {
      datetimePicker,
      minDate,
      maxDate,
      content,
      dateTime,
      showPlaceholder,
      placeholder,
      onClick,
      formatter,
      confirm,
    }
  },
})
</script>

<style></style>
