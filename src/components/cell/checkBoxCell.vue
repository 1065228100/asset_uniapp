<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center">
      <text v-if="$props.required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0 mr-[16rpx]">
        {{ $props.title }}
      </text>
      <view class="flex flex-row flex-1">
        <uv-checkbox-group
          :customStyle="{ flexShrink: 0, justifyContent: 'flex-end' }"
          v-model="checkboxValue"
          @change="onCheckboxChange"
          shape="circle"
        >
          <uv-checkbox
            :customStyle="{ marginRight: '16rpx' }"
            v-for="(item, index) in $props.checkBoxList"
            :key="index"
            :label="item.name"
            :name="item.value"
            @change="checkBoxChange(index)"
          ></uv-checkbox>
        </uv-checkbox-group>
      </view>
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
interface CheckBoxItem {
  name: string
  value: string | number
  checked: boolean
}
/// 目前支持单选 （多选-后期新增）
export default defineComponent({
  name: 'CheckBoxCell',
  props: {
    title: String,
    content: String,
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
    checkBoxList: {
      type: Array as () => CheckBoxItem[],
      default: () => {
        return []
      },
    },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const checkboxValue = ref([])
    let checkBoxItem = reactive<CheckBoxItem>({
      name: '',
      value: '',
      checked: false,
    })
    function checkBoxChange(index) {
      const item = props.checkBoxList[index]
      checkBoxItem.checked = false
      item.checked = true
      checkBoxItem = item
      emit('dataChange', item)
    }
    function onCheckboxChange() {
      checkboxValue.value = [checkBoxItem.value]
    }
    onMounted(() => {
      props.checkBoxList.forEach((item) => {
        if (item.checked) {
          checkboxValue.value.push(item.value)
        }
      })
    })
    return { checkboxValue, checkBoxChange, onCheckboxChange }
  },
})
</script>

<style>
.demo {
  flex-direction: row-reverse;
  justify-content: flex-end;
}
</style>
