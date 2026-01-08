<template>
  <view class="flex flex-col w-full h-full overflow-hidden">
    <EmptyView v-if="list.length === 0" class="w-full h-full" :emptyText="emptyText"></EmptyView>
    <scroll-view v-else scroll-y enable-flex class="flex flex-col w-full h-full">
      <view
        class="flex flex-col w-full p-[20rpx_20rpx_0rpx_20rpx] box-border"
        v-for="(item, index) in list"
        :key="index"
      >
        <view class="flex flex-row w-full items-center mb-[20rpx]">
          <text class="flex-1 text-[30rpx] font-medium">{{ item.name || '' }}</text>
        </view>
        <view class="flex flex-row w-full flex-wrap gap-[20rpx]">
          <ListItem
            :edit="$props.edit"
            v-for="(child, index) in getChildren(item)"
            :key="index"
            :dataObj="child"
            @click="onListItem"
          ></ListItem>
        </view>
        <view
          v-if="index !== list.length - 1"
          class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-[30rpx]"
        ></view>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'

import ListItem from './listItem.vue'
import EmptyView from '@/components/emptyView/index.vue'

export default defineComponent({
  name: 'RightItem',
  components: { EmptyView, ListItem },
  props: {
    emptyText: { type: String, default: '暂无数据' },
    edit: { type: Boolean, default: false },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },

  emits: ['skillsChange'],
  setup(props, { emit }) {
    const list = reactive<{ name: string; active: boolean }[]>([])

    const getChildren = (item) => {
      return item.children || []
    }
    const syncList = () => {
      list.splice(
        0,
        list.length,
        ...props.dataList.map((item) => ({
          ...item,
          active: !!item.active,
        })),
      )
    }

    function onListItem(obj) {
      if (obj.disabled) {
        return
      }
      obj.active = !obj.active
      obj.checkMark = obj.active
      emit('skillsChange', obj)
    }
    watch(
      () => props.dataList,
      () => {
        syncList()
      },
      { deep: true },
    )
    onMounted(() => {
      syncList()
    })
    return { list, onListItem, getChildren }
  },
})
</script>

<style lang="scss" scoped></style>
