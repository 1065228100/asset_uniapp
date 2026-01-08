<template>
  <view class="w-full bg-[#f4f5f6]">
    <view
      v-for="(row, rIndex) in rows"
      :key="rIndex"
      class="flex flex-row w-full"
      :class="rIndex ? 'mt-2rpx' : ''"
    >
      <view
        v-for="(key, i) in row"
        :key="key.id"
        class="flex-1 flex h-[108rpx] items-center justify-center"
        :class="[
          textCls,
          key.type !== 'blank' ? 'active:opacity-70' : '',
          key.type === 'num' ? 'bg-[#ffffff]' : 'bg-[#f4f5f6]',
          i !== 2 ? 'mr-2rpx' : '',
        ]"
        @click.stop="handleKey(key)"
      >
        <template v-if="key.type === 'num'">{{ key.label }}</template>
        <template v-else-if="key.type === 'del'">
          <image class="w-[60rpx] h-[60rpx]" :src="keypadDelete" />
        </template>
        <!-- blank 不渲染内容 -->
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { Icons } from '@/utils/iconGroups'

interface KeyItem {
  id: string
  type: 'num' | 'del' | 'blank'
  label?: string
}

export default defineComponent({
  name: 'NumericKeypad',
  emits: {
    onClick: (value: string) => typeof value === 'string',
    onDeleteClick: () => true,
  },
  setup(props, { emit }) {
    const keypadDelete = Icons.mineIcons.keypadDelete
    const textCls = 'text-[44rpx] font-medium'

    const keys = computed<KeyItem[]>(() => [
      { id: '1', type: 'num', label: '1' },
      { id: '2', type: 'num', label: '2' },
      { id: '3', type: 'num', label: '3' },
      { id: '4', type: 'num', label: '4' },
      { id: '5', type: 'num', label: '5' },
      { id: '6', type: 'num', label: '6' },
      { id: '7', type: 'num', label: '7' },
      { id: '8', type: 'num', label: '8' },
      { id: '9', type: 'num', label: '9' },
      { id: 'blank', type: 'blank' },
      { id: '0', type: 'num', label: '0' },
      { id: 'del', type: 'del' },
    ])

    const rows = computed<KeyItem[][]>(() => {
      const out: KeyItem[][] = []
      for (let i = 0; i < keys.value.length; i += 3) {
        out.push(keys.value.slice(i, i + 3))
      }
      return out
    })

    function handleKey(key: KeyItem) {
      if (key.type === 'num' && key.label) emit('onClick', key.label)
      else if (key.type === 'del') emit('onDeleteClick')
      // blank：不处理
    }

    return { keypadDelete, textCls, rows, handleKey }
  },
})
</script>

<style lang="scss" scoped></style>
