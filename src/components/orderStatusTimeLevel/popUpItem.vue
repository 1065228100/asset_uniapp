<template>
  <view
    class="flex flex-row items-center justify-center h-full w-[170rpx] shrink-0 active:opacity-70"
    @click="onShowPopup"
  >
    <text class="text-[#333333] text-[28rpx] font-bold">{{ $props.title }}</text>
    <view class="i-ic-twotone-arrow-drop-down text-[#000000] w-[46rpx] h-[46rpx]"></view>
    <uv-popup
      ref="orderStatusPopup"
      mode="bottom"
      :overlay="true"
      round="20rpx"
      :close-on-click-overlay="true"
      @close="closePopup"
      @maskClick="closePopup"
    >
      <view class="w-full shrink-0 pr-[30rpx] pb-[60rpx] pt-[60rpx] box-border">
        <view class="flex flex-col w-full">
          <view class="flex flex-row flex-wrap p-[0rpx_30rpx_0rpx_10rpx]">
            <view
              class="flex flex-col h-[52rpx] box-border items-center justify-center rounded-[8rpx] ml-[20rpx] mb-[20rpx]"
              v-for="(item, index) in $props.statusList"
              :key="index"
              :style="{
                border: activeKey === item.key ? '2rpx solid #0366FF' : '2rpx solid #EBEBEB',
                background: activeKey === item.key ? '#E2EEFF' : '#F9F9F9',
              }"
              @click="onItemClick(item)"
            >
              <text
                class="text-[#333333] text-[26rpx] font-500 ml-[32rpx] mr-[32rpx]"
                :style="{ color: activeKey === item.key ? '#207DF5' : '#708193' }"
              >
                {{ item.label }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'

export default defineComponent({
  name: 'PopUpItem',
  props: {
    statusList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    title: { type: String, default: '' },
    defaultValue: { type: String, default: '' },
  },
  emits: ['orderStatusChange'],
  setup(props, { emit }) {
    const orderStatusPopup = ref(null)
    const activeKey = ref(props.defaultValue)

    watch(
      () => props.defaultValue,
      () => {
        activeKey.value = props.defaultValue
      },
    )
    function onItemClick(item) {
      // if (activeKey.value === item.key) {
      //   return
      // }
      activeKey.value = item.key
      emit('orderStatusChange', item)
      orderStatusPopup?.value?.close()
    }

    function onShowPopup() {
      orderStatusPopup?.value?.open()
    }
    function closePopup() {}
    return { orderStatusPopup, activeKey, closePopup, onShowPopup, onItemClick }
  },
})
</script>

<style></style>
