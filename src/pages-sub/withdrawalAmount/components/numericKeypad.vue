<template>
  <view class="flex flex-col w-full p-[16rpx_0_0_16rpx] box-border shrink-0">
    <view class="flex flex-row w-full">
      <!-- 左侧数字区（3/4） -->
      <view class="flex-1 flex flex-col">
        <view class="flex flex-col w-full">
          <view
            v-for="(row, rIndex) in rows"
            :key="rIndex"
            class="flex flex-row"
            :class="rIndex < rows.length - 1 ? 'mb-16rpx' : ''"
          >
            <view
              v-for="(cell, cIndex) in row"
              :key="cell.id + cIndex"
              class="flex flex-col h-88rpx pr-[16rpx] box-border"
              :class="cell.span === 2 ? 'w-2/3' : 'w-1/3'"
            >
              <view
                class="flex flex-col w-full h-full items-center justify-center rounded-8rpx"
                :class="[
                  keyBaseCls,
                  cell.type === 'num' || cell.type === 'dot' ? 'active:opacity-70' : '',
                ]"
                @click.stop="handleKey(cell)"
              >
                <template v-if="cell.type === 'num' || cell.type === 'dot'">
                  {{ cell.label }}
                </template>
                <!-- 仅数字/点可点，其他类型暂无 -->
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 右侧功能区（1/4） -->
      <view class="flex flex-col w-1/4">
        <view class="flex flex-col w-full h-88rpx pr-[16rpx] box-border mb-16rpx">
          <view
            class="flex flex-col w-full h-full items-center justify-center rounded-8rpx"
            :class="['bg-[#ffffff]', keyBaseCls, 'active:opacity-70']"
            @click.stop="onDeleteClick()"
          >
            <image class="w-[60rpx] h-[60rpx]" :src="keypadDelete" />
          </view>
        </view>

        <view class="flex flex-col w-full h-284rpx pr-[16rpx] box-border mb-16rpx">
          <view
            class="flex flex-col w-full h-full rounded-8rpx confirm_button"
            :class="{ disabled: $props.disabled }"
            :style="{ background: backgroundColor }"
            @click.stop="onConfirmClick()"
          >
            <text class="text-[#ffffff] text-[34rpx] font-medium">确定</text>
          </view>
        </view>
      </view>
    </view>

    <view class="h-[20rpx] shrink-0"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { Icons } from '@/utils/iconGroups'

type KeyType = 'num' | 'dot'
interface KeyCell {
  id: string
  label: string
  type: KeyType
  /** 占几列：1=1/3，2=2/3 */
  span?: 1 | 2
}

export default defineComponent({
  name: 'NumericKeypad',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    disabled: { type: Boolean, default: true },
  },
  emits: {
    onClick: (v: string) => typeof v === 'string',
    onDeleteClick: () => true,
    onConfirmClick: () => true,
  },
  setup(props, { emit }) {
    const keypadDelete = Icons.mineIcons.keypadDelete
    const keyBaseCls = 'bg-[#ffffff] text-[#000000] text-[40rpx] font-bold'

    // 行配置：前三行每格 1/3；最后一行 0 占 2/3，"." 占 1/3
    const rows = computed<KeyCell[][]>(() => [
      [
        { id: '1', label: '1', type: 'num' },
        { id: '2', label: '2', type: 'num' },
        { id: '3', label: '3', type: 'num' },
      ],
      [
        { id: '4', label: '4', type: 'num' },
        { id: '5', label: '5', type: 'num' },
        { id: '6', label: '6', type: 'num' },
      ],
      [
        { id: '7', label: '7', type: 'num' },
        { id: '8', label: '8', type: 'num' },
        { id: '9', label: '9', type: 'num' },
      ],
      [
        { id: '0', label: '0', type: 'num', span: 2 },
        { id: 'dot', label: '.', type: 'dot', span: 1 },
      ],
    ])

    const backgroundColor = computed(() => (props.disabled ? '#99CDFF' : '#0366FF'))

    function handleKey(cell: KeyCell) {
      if (cell.type === 'num' || cell.type === 'dot') emit('onClick', cell.label)
    }
    function onDeleteClick() {
      emit('onDeleteClick')
    }
    function onConfirmClick() {
      if (!props.disabled) emit('onConfirmClick')
    }

    return {
      keypadDelete,
      keyBaseCls,
      rows,
      backgroundColor,
      handleKey,
      onDeleteClick,
      onConfirmClick,
    }
  },
})
</script>

<style lang="scss" scoped>
.confirm_button {
  align-items: center;
  justify-content: center;

  &:not(.disabled):active {
    opacity: 0.7;
  }
  &.disabled {
    pointer-events: none;
  }
}
</style>
