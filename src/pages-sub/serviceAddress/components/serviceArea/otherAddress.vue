<template>
  <view class="flex flex-col w-full bg-[#ffffff] rounded-20rpx p-[20rpx] box-border">
    <text class="text-[32rpx] font-medium text-[#333333]">其他服务区域</text>
    <view class="text-[28rpx] text-[#666666] mt-8rpx">
      平台按照
      <text class="text-[#F98A0C]">【核心服务区域>重点服务区域>其余服务区域】的顺序</text>
      推送订单
    </view>
    <ItemCard
      class="mt-20rpx w-full"
      :required="true"
      title="核心服务区域"
      subTitle="（限选1个）"
      :dataList="coreAreaList"
      @click="onClickCoreArea"
      @reselectClick="onReselectCoreArea"
      @deleteClick="onDeleteCoreArea"
    ></ItemCard>
    <ItemCard
      class="mt-20rpx w-full"
      title="重点服务区域"
      subTitle="（非必选，限选择8个）"
      :count="8"
      :dataList="priorityAreaList"
      @click="onClickPriorityArea"
      @reselectClick="onReselectPriorityArea"
      @deleteClick="onDeletePriorityArea"
    ></ItemCard>
    <ItemCard
      class="mt-20rpx w-full"
      title="其余服务区域"
      subTitle="（非必选，限选择8个）"
      :count="8"
      :dataList="otherAreaList"
      @click="onClickOtherArea"
      @reselectClick="onReselectOtherArea"
      @deleteClick="onDeleteOtherArea"
    ></ItemCard>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import ItemCard from './itemCard.vue'
export default defineComponent({
  name: 'OtherAddress',
  components: { ItemCard },
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    coreAreaList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    priorityAreaList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    otherAreaList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    const state = reactive({ coreArea: '', priorityArea: '', otherArea: '' })

    const { coreArea, priorityArea, otherArea } = toRefs(state)
    function onClickCoreArea() {
      emit('onClickCoreArea')
    }
    function onClickPriorityArea() {
      emit('onClickPriorityArea')
    }
    function onClickOtherArea() {
      emit('onClickOtherArea')
    }

    function onReselectCoreArea(index) {
      emit('onReselectCoreArea', index)
    }
    function onReselectPriorityArea(index) {
      emit('onReselectPriorityArea', index)
    }
    function onReselectOtherArea(index) {
      emit('onReselectOtherArea', index)
    }

    function onDeleteCoreArea(index) {
      emit('onDeleteCoreArea', index)
    }

    function onDeletePriorityArea(index) {
      emit('onDeletePriorityArea', index)
    }
    function onDeleteOtherArea(index) {
      emit('onDeleteOtherArea', index)
    }
    onMounted(() => {})
    return {
      coreArea,
      priorityArea,
      otherArea,
      onClickCoreArea,
      onClickPriorityArea,
      onClickOtherArea,
      onReselectCoreArea,
      onReselectPriorityArea,
      onReselectOtherArea,
      onDeleteCoreArea,
      onDeletePriorityArea,
      onDeleteOtherArea,
    }
  },
})
</script>

<style lang="scss" scoped></style>
