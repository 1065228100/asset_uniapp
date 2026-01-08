<template>
  <view class="flex flex-row w-full h-full overflow-hidden pb-[20rpx] box-border">
    <view class="flex flex-col h-full w-[152rpx] shrink-0 ml-[20rpx]">
      <LeftItem
        ref="leftItem"
        class="w-full h-full"
        :dataList="$props.dataList"
        @onItemClick="onLeftItemClick"
      ></LeftItem>
    </view>
    <view class="flex-1 flex flex-col h-full">
      <RightItem
        class="w-full h-full"
        :dataList="rightList"
        :edit="$props.edit"
        :emptyText="$props.emptyText"
        @skillsChange="skillsChange"
      ></RightItem>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import LeftItem from './leftItem.vue'
import RightItem from './rightItem.vue'
export default defineComponent({
  name: 'PageContent',
  components: { LeftItem, RightItem },
  props: {
    title: { type: String, default: '' },
    emptyText: { type: String, default: '暂无数据' },
    dataList: {
      type: Array,
      default: () => {
        return []
      },
    },
    edit: { type: Boolean, default: true },
  },
  emits: ['skillsChange'],
  setup(props, { emit }) {
    const leftItem = ref(null)
    const state = reactive({ rightList: [] })

    const { rightList } = toRefs(state)
    function onLeftItemClick(obj) {
      rightList.value = obj.children || []
    }
    function skillsChange(obj) {
      emit('skillsChange', obj)
    }
    function updateData() {
      leftItem?.value.updateData()
    }
    onMounted(() => {})
    return { leftItem, rightList, onLeftItemClick, skillsChange, updateData }
  },
})
</script>

<style lang="scss" scoped></style>
