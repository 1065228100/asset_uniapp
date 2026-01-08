<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '设置区域',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden">
      <scroll-view scroll-y enable-flex class="flex flex-col w-full h-full">
        <view
          class="flex flex-col w-full bg-[#ffffff] p-[0rpx_32rpx_0rpx_32rpx] box-border mt-20rpx"
        >
          <ListItem
            v-for="(item, index) in dataList"
            :key="index"
            :show-line="index !== dataList.length - 1"
            :dataObj="item"
            @onItemClick="onItemClick"
          ></ListItem>
        </view>
      </scroll-view>
    </view>
    <BottomButton
      class="mt-30rpx"
      title="提交"
      :disabled="disabled"
      @click="onSubmit"
    ></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import ListItem from './components/areaPage/listItem.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { deepCopy } from '@/utils/index'

import { usesAreaPageModel } from './viewModel/areaPageModel'

const state = reactive({
  eventChannel: null,
  disabled: true,
  type: '',
  dataList: [],
  pageIndex: 1,
  selectList: [],
  disabledList: [],
  parentId: '0',
  mode: '',
  reelectIndex: 0,
  selectObj: {
    cityId: '',
    cityName: '',
    countyId: '',
    countyName: '',
    provinceId: '',
    provinceName: '',
    scopeType: '',
    streetId: '',
    streetName: '',
  },
})

const {
  eventChannel,
  disabled,
  type,
  dataList,
  pageIndex,
  selectList,
  disabledList,
  parentId,
  mode,
  reelectIndex,
  selectObj,
} = toRefs(state)

const { areaQueryChild, onItemClick } = usesAreaPageModel(
  eventChannel,
  disabled,
  type,
  dataList,
  pageIndex,
  selectList,
  disabledList,
  parentId,
  mode,
  reelectIndex,
  selectObj,
)

function onSubmit() {
  let keyStr = ''
  if (type.value === 'CORE') {
    keyStr = 'fromCoreArea'
  }
  if (type.value === 'FOCUS') {
    keyStr = 'fromPriorityArea'
  }
  if (type.value === 'OTHER') {
    keyStr = 'fromOtherArea'
  }
  eventChannel.value.emit(keyStr, { area: selectObj.value })
  uni.navigateBack({ delta: pageIndex.value })
}

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  eventChannel.value = vm.getOpenerEventChannel()
  eventChannel.value.on('serviceArea', (data) => {
    const obj = deepCopy(data)
    type.value = obj.type || ''
    parentId.value = obj.parentId || '0'
    pageIndex.value = obj.pageIndex || 1
    selectList.value = obj.selectList || []
    disabledList.value = obj.disabledList || []
    mode.value = obj.mode || ''
    reelectIndex.value = obj.reselectIndex || 0
    if (pageIndex.value !== 1) {
      selectObj.value = obj.selectObj || {
        cityId: '',
        cityName: '',
        countyId: '',
        countyName: '',
        provinceId: '',
        provinceName: '',
        scopeType: '',
        streetId: '',
        streetName: '',
      }
      selectObj.value.scopeType = obj.type || ''
    }
    areaQueryChild()
  })
})
</script>

<style lang="scss" scoped></style>
