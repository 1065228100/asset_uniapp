<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row items-center">
      <text v-if="required" class="text-[#ee0a24] text-[30rpx] font-medium">*</text>
      <text class="text-[32rpx] font-medium text-[#333333]">{{ $props.title }}</text>
      <text class="text-[28rpx] text-[#666666]">{{ $props.subTitle }}</text>
    </view>
    <ContentItem
      class="w-full"
      v-for="(item, index) in dataList"
      :key="index"
      :dataObj="item"
      @click="onReselectClick(index)"
      @deleteClick="deleteClick(index)"
    ></ContentItem>
    <PlaceholderItem v-if="showSelect" @click="onClick"></PlaceholderItem>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import ContentItem from './item/contentItem.vue'
import PlaceholderItem from './item/placeholderItem.vue'
export default defineComponent({
  name: 'ItemCard',
  components: { ContentItem, PlaceholderItem },
  props: {
    title: { type: String, default: '' },
    subTitle: { type: String, default: '' },
    required: { type: Boolean, default: false },
    count: { type: Number, default: 1 },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  emits: ['click', 'reselectClick', 'deleteClick'],
  setup(props, { emit }) {
    const showSelect = computed(() => {
      return props.count > props.dataList.length
    })
    function onClick() {
      emit('click')
    }
    function onReselectClick(index) {
      emit('reselectClick', index)
    }
    function deleteClick(index) {
      emit('deleteClick', index)
    }
    onMounted(() => {})
    return { showSelect, onClick, onReselectClick, deleteClick }
  },
})
</script>

<style lang="scss" scoped></style>
