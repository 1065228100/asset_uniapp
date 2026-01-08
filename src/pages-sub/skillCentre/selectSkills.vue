<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '选择技能',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full">
      <view class="flex flex-row w-full h-full bg-[#ffffff]">
        <view class="flex flex-col h-full w-[152rpx] shrink-0 ml-[20rpx]">
          <LeftItem
            class="w-full h-full"
            ref="leftItem"
            :dataList="leftList"
            @onItemClick="onLeftItemClick"
          ></LeftItem>
        </view>
        <view class="flex-1 flex flex-col h-full">
          <RightItem
            class="w-full h-full"
            :dataList="rightList"
            :edit="true"
            emptyText="暂无可接单的技能"
            @skillsChange="skillsChange"
          ></RightItem>
        </view>
      </view>
    </view>
    <view class="flex flex-row w-full mt-30rpx shrink-0">
      <BottomDoubleBtn
        class="flex-1"
        left-title="上一步"
        right-title="添加技能"
        @left-click="onLeftClick"
        @right-click="addSkills"
      ></BottomDoubleBtn>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import LeftItem from './components/view/leftItem.vue'
import RightItem from './components/view/rightItem.vue'
import BottomDoubleBtn from '@/components/button/bottomDoubleBtn.vue'
import { usesSkillsModel } from './viewModel/selectSkillsModel'
import { deepCopy } from '@/utils/index'
const leftItem = ref(null)
const state = reactive({ leftList: [], rightList: [], techniqueObjs: [] })

const { leftList, rightList, techniqueObjs } = toRefs(state)
const { adjustParentName, addSkills } = usesSkillsModel(leftList, techniqueObjs)

function onLeftItemClick(obj) {
  rightList.value = obj.children || []
}

function skillsChange(obj) {
  const delta = obj.checkMark ? 1 : -1
  if (obj.checkMark) {
    techniqueObjs.value.push(obj)
  } else {
    const idx = techniqueObjs.value.findIndex((item) => item.techniqueId === obj.techniqueId)
    if (idx !== -1) {
      techniqueObjs.value.splice(idx, 1)
    }
  }
  adjustParentName(leftList.value, obj.techniqueId, delta)
}

function onLeftClick() {
  uni.navigateBack()
}

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('selectedSkills', (data) => {
    leftList.value = deepCopy(data || [])
    nextTick(() => {
      leftItem?.value.updateData()
    })
  })
})
</script>

<style lang="scss" scoped></style>
