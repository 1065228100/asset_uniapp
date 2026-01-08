<template>
  <view class="flex flex-col w-full h-full shrink-0">
    <view class="flex flex-row w-full shrink-0 box-border">
      <text class="text-[#333333] text-[28rpx] shrink-0">{{ $props.title }}</text>
      <view class="flex-1 flex flex-row-reverse">
        <view class="flex flex-col shrink-0">
          <uv-number-box
            v-model="innerValue"
            integer
            :min="$props.min"
            :buttonSize="25"
            :max="$props.max"
          ></uv-number-box>
          <text v-if="$props.desc" class="text-[#666666] text-[24rpx] mt-[8rpx] text-right">
            {{ $props.desc }}
          </text>
        </view>
      </view>
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF] mt-[20rpx]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, watch, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'NumberBoxCell',
  props: {
    title: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    value: { type: Number, default: 1 },
    min: {
      type: Number,
      default: () => {
        return 1
      },
    },
    max: {
      type: Number,
      default: () => {
        return Number.MAX_SAFE_INTEGER
      },
    },
    desc: { type: String, default: '' },
  },
  emits: ['update:value', 'change'],
  setup(props, { emit }) {
    const innerValue = computed<number>({
      get: () => {
        if (props.value < props.min) {
          emit('update:value', props.min)
          return props.min
        }
        return props.value
      },
      set: (val) => {
        emit('update:value', val)
        emit('change', val)
      },
    })
    onMounted(() => {})
    return { innerValue }
  },
})
</script>

<style lang="scss" scoped></style>
