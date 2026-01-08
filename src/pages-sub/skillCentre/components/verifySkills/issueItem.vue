<template>
  <view
    class="flex flex-row w-full p-[20rpx] bg-[#F9FAFE] rounded-[8rpx] box-border"
    @click.stop="onClick"
  >
    <CheckBoxIconBtn :value="$props.dataObj.choice" class="mr-16rpx"></CheckBoxIconBtn>
    <view class="flex-1 flex flex-row items-start">
      <text class="text-[#333333] text-[30rpx] font-medium" v-if="$props.type !== 'TRUE_OR_FALSE'">
        {{ dataObj.key }}、
      </text>
      <text class="text-[#333333] text-[30rpx] font-medium">
        {{ dataObj.content }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import CheckBoxIconBtn from '@/components/checkBox/checkBoxIcon.vue'
export default defineComponent({
  name: 'IssueItem',
  components: { CheckBoxIconBtn },
  props: {
    type: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    function onClick() {
      emit('click', props.dataObj)
    }
    onMounted(() => {})
    return { onClick }
  },
})
</script>

<style lang="scss" scoped></style>
