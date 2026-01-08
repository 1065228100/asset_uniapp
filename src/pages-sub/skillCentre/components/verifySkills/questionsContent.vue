<template>
  <view class="flex flex-col bg-[#ffffff] rounded-[20rpx] shrink-0">
    <QuestionsType :type="dataObj.type"></QuestionsType>
    <view class="flex flex-col w-full p-[0_30rpx_30rpx_30rpx] box-border">
      <view v-if="dataObj.contentImages" class="ratio-4-3">
        <image class="ratio-img" :src="dataObj.contentImages" mode="aspectFit" />
      </view>
      <text class="text-[#333333] text-[30rpx] mt-20rpx font-medium">{{ dataObj.content }}</text>
      <view class="flex flex-col w-full">
        <IssueItem
          class="mt-[20rpx]"
          v-for="(item, index) in dataObj.options"
          :key="index"
          :type="dataObj.type"
          :dataObj="item"
          @click="onItemClick"
        ></IssueItem>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import QuestionsType from './questionsType.vue'
import IssueItem from './issueItem.vue'
export default defineComponent({
  name: 'QuestionsContent',
  components: { QuestionsType, IssueItem },
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    let singleKey = { choice: false, key: '' }
    let questionId = ''
    function onItemClick(obj) {
      if (props.dataObj.type !== 'MULTIPLE_CHOICE' && questionId === props.dataObj.questionId) {
        if (singleKey.key === obj.key) {
          return
        }
        singleKey.choice = false
      } else {
        const options = props.dataObj.options
        const res = []
        options.forEach((item) => {
          if (item.choice) {
            res.push(item.key)
          }
        })
        if (res.length === 1 && obj.key === res[0]) {
          return
        }
      }
      singleKey = obj
      questionId = props.dataObj.questionId
      emit('onItemClick', obj, props.dataObj)
    }
    onMounted(() => {})
    return { onItemClick }
  },
})
</script>

<style lang="scss" scoped>
.ratio-4-3 {
  position: relative;
  width: 100%;
}
/* 4:3 = 高/宽 = 3/4 = 75% */
.ratio-4-3::before {
  display: block;
  padding-top: 75%;
  content: '';
}
.ratio-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
