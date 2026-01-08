<template>
  <view class="flex flex-col w-full h-full overflow-hidden">
    <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
      <view
        v-for="(item, index) in list"
        :key="index"
        class="flex flex-col w-full h-[100rpx] items-center justify-center text-[30rpx] pl-16rpx pr-10rpx box-border"
        :class="[
          item.active ? 'bg-[#ffffff]' : 'bg-[#FAFAFA]',
          item.active ? 'text-[#0366FF]' : 'text-[#666666]',
          item.roundedTr ? 'rounded-tr-[16rpx]' : 'rounded-tr-[0]',
          item.roundedBr ? 'rounded-br-[16rpx]' : 'rounded-br-[0]',
        ]"
        @click.stop="onClick(item)"
      >
        <text class="overflow-hidden line-clamp-2">
          {{ item.name || '' }}
        </text>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'

export default defineComponent({
  name: 'LeftItem',
  props: {
    title: { type: String, default: '' },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  emits: ['onItemClick'],
  setup(props, { emit }) {
    const list = reactive<
      { name: string; active: boolean; roundedTr: boolean; roundedBr: boolean }[]
    >([])

    function applyRounding() {
      list.forEach((i) => {
        i.roundedTr = false
        i.roundedBr = false
        if (i.active) {
          emit('onItemClick', i)
        }
      })
      const idx = list.findIndex((i) => i.active)
      if (idx > 0) {
        list[idx - 1].roundedBr = true
      }

      if (idx >= 0 && idx < list.length - 1) {
        list[idx + 1].roundedTr = true
      }
    }

    const syncList = () => {
      props.dataList.forEach((item, idx) => {
        item.active = item.active || false
        item.roundedTr = false
        item.roundedBr = false
      })

      if (!props.dataList.some((item) => item.active) && props.dataList.length > 0) {
        const item = props.dataList[0]
        item.active = true
      }
      list.splice(0, list.length, ...props.dataList)
      applyRounding()
    }

    function updateData() {
      syncList()
    }

    function onClick(obj) {
      list.forEach((i) => (i.active = false))
      obj.active = true
      applyRounding()
    }
    onMounted(() => {
      syncList()
    })
    return { list, onClick, updateData }
  },
})
</script>

<style lang="scss" scoped></style>
