<template>
  <view
    class="flex flex-col w-full pl-[30rpx] pr[50rpx] box-border shrink-0 bg-[#ffffff]"
    :class="[
      '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)] box-border',
    ]"
  >
    <view
      class="flex flex-row w-full mt-[30rpx] items-center"
      :style="{ marginBottom: isSafeArea ? '0' : '30rpx' }"
    >
      <view
        v-if="showToolbar"
        class="flex flex-col items-center shrink-0 ml-[20rpx] mr-[30rpx] active:opacity-70"
        @click="onToolsClick"
      >
        <image class="w-[72rpx] h-[72rpx]" :src="toolsIcon" />
        <text class="text-[#666666] text-[26rpx]">工具箱</text>
      </view>
      <view class="flex-1 flex flex-row h-[92rpx] active:opacity-70">
        <view
          v-for="(item, index) in $props.buttonList"
          :key="index"
          class="flex-1 flex basis-0 ml-[20rpx] font-medium text-[32rpx] justify-center items-center rounded-[46rpx]"
          :style="{ color: item.color, background: item.background, border: item.border }"
          @click.stop="handleClick(item)"
        >
          {{ item.name }}
        </view>
      </view>
    </view>
    <uv-popup
      v-if="showToolbar"
      ref="popup"
      mode="bottom"
      round="20rpx"
      :overlay="true"
      :custom-style="{ width: '100%' }"
    >
      <BottomToolBtnList
        :dataList="$props.toolbarList"
        @close="onClose"
        @itemClick="itemClick"
      ></BottomToolBtnList>
    </uv-popup>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, computed, onMounted, toRefs } from 'vue'
import BottomToolBtnList from './cell/bottomToolBtnList.vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'FooterToolbar',
  components: { BottomToolBtnList },
  props: {
    buttonList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    toolbarList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },

  emits: ['onClick', 'toolItemClick'],
  setup(props, { emit }) {
    const toolsIcon = Icons.orderIcons.toolsIcon
    const state = reactive({ popup: null, isSafeArea: false })
    const { popup, isSafeArea } = toRefs(state)
    const showButton = computed(() => {
      return props.buttonList.length > 0
    })
    const showToolbar = computed(() => {
      return props.toolbarList.length > 0
    })

    function onToolsClick() {
      popup?.value?.open()
    }
    function handleClick(item) {
      emit('onClick', item)
    }
    function itemClick(item) {
      popup?.value?.close()
      emit('toolItemClick', item)
    }
    function onClose() {
      popup?.value?.close()
    }
    onMounted(() => {
      const res = uni.getWindowInfo()
      isSafeArea.value = false
      if (res?.safeAreaInsets.bottom > 0) {
        isSafeArea.value = true
      }
    })
    return {
      toolsIcon,
      showButton,
      showToolbar,
      popup,
      isSafeArea,
      onToolsClick,
      onClose,
      handleClick,
      itemClick,
    }
  },
})
</script>

<style lang="scss" scoped></style>
