<template>
  <view class="flex flex-row w-full pt-[24rpx] pb-[24rpx] shrink-0 box-border">
    <view
      class="flex-1 flex flex-row h-[70rpx] rounded-full bg-[#FCFCFC] shrink-0 [border:1px_solid_rgba(0,100,255,0.06)] items-center"
    >
      <view class="i-lucide-search text-[#999999] w-[30rpx] h-[30rpx] shrink-0 ml-[30rpx]"></view>
      <input
        class="text-[30rpx] text-[#333333] flex-1 ml-[16rpx] text-left"
        placeholder-class="text-[#999999] text-[28rpx]"
        v-model="innerValue"
        :placeholder="$props.placeholder"
      />
      <view
        v-if="showClean"
        class="i-carbon-close-filled w-[40rpx] h-[40rpx] text-[#CDCDCD] ml-[10rpx] shrink-0 active:opacity-70"
        @click="clearInput"
      />
      <view
        class="flex flex-col items-center justify-center h-full p-[0_24rpx_0_24rpx] box-border shrink-0 active:opacity-70"
        @click="onSearch"
      >
        <text class="text-[#0A63F2] text-[28rpx] whitespace-nowrap shrink-0">搜索</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'SearchBar',
  props: {
    content: String,
    placeholder: {
      type: String,
      default: '请输入搜索内容',
    },
  },
  emits: ['search', 'update:content', 'inputChange'],
  setup(props, { emit }) {
    const emojiRegex = /[\uD800-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g
    const showClean = computed(() => {
      return innerValue.value && innerValue.value.length > 0
    })

    const innerValue = computed<string>({
      get: () => props.content || '',
      set: (val) => {
        let filtered = val.replace(emojiRegex, '')
        if (filtered.length > 30) filtered = filtered.slice(0, 30)
        emit('update:content', filtered)
        emit('inputChange', filtered)
      },
    })

    function clearInput() {
      innerValue.value = ''
    }
    const onSearch = () => {
      emit('search', innerValue)
    }
    return { innerValue, showClean, onSearch, clearInput }
  },
})
</script>

<style lang="scss" scoped></style>
