<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '验证技能',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full">
      <EmptyView v-if="issues.length === 0" class="w-full h-full" emptyText="暂无数据"></EmptyView>
      <view v-else class="flex flex-col w-full h-full p-[32rpx] box-border">
        <QuestionsContent :dataObj="issuesObj" @onItemClick="onItemClick"></QuestionsContent>
      </view>
    </view>
    <view class="flex flex-row w-full shrink-0">
      <BottomDoubleBtn
        class="flex-1"
        left-title="上一步"
        :right-title="showConfirm ? '确认提交' : '下一步'"
        :disabledLeft="disabledLeft"
        @left-click="onPrevStepClick"
        @right-click="onNextClick"
      ></BottomDoubleBtn>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import EmptyView from '@/components/emptyView/index.vue'
import QuestionsContent from './components/verifySkills/questionsContent.vue'
import BottomDoubleBtn from '@/components/button/bottomDoubleBtn.vue'
import { deepCopy } from '@/utils/index'
import { usesVerifySkillsModel } from '@/pages-sub/skillCentre/viewModel/verifySkillsModel'

const state = reactive({
  techniqueIds: [],
  issues: [],
  issuesObj: { answered: false },
  answers: [],
  issueIndex: 0,
  answeringTime: '',
})

const { techniqueIds, issues, issuesObj, answers, issueIndex, answeringTime } = toRefs(state)

const { techniqueEngineerQuestions, techniqueEngineerExamineResult } = usesVerifySkillsModel(
  techniqueIds,
  issues,
  answers,
  issuesObj,
  answeringTime,
)

const disabledLeft = computed(() => {
  return issueIndex.value === 0
})

const showConfirm = computed(() => {
  return issues.value.length === answers.value.length && issueIndex.value > 0
})
function onPrevStepClick() {
  issueIndex.value = issueIndex.value - 1
  if (issueIndex.value < 0) {
    issueIndex.value = 0
  }
  issuesObj.value = issues.value[issueIndex.value]
}

function onNextClick() {
  if (showConfirm.value) {
    techniqueEngineerExamineResult()
    return
  }
  if (!issuesObj.value.answered) {
    uni.showToast({ title: '请回答该题目', icon: 'none' })
    return
  }
  issueIndex.value = issueIndex.value + 1
  if (issueIndex.value > issues.value.length - 1) {
    issueIndex.value = issues.value.length - 1
  }
  issuesObj.value = issues.value[issueIndex.value]
}

function onItemClick(obj, parent) {
  parent.answered = true
  obj.choice = !obj.choice
  const options = parent.options || []
  const results = []
  options.forEach((option) => {
    if (option.choice) {
      results.push(option.key)
    }
  })
  const item = { questionId: parent.questionId, results }
  const idx = answers.value.findIndex((a) => a.questionId === item.questionId)

  if (idx === -1) {
    answers.value = [...answers.value, item]
  } else {
    const updated = { ...answers.value[idx], results: item.results }
    answers.value = answers.value.map((a, i) => (i === idx ? updated : a))
  }
}

onLoad((options) => {
  const vm = getCurrentInstance()!.proxy as any
  const eventChannel = vm.getOpenerEventChannel()
  eventChannel.on('verifySkills', (data) => {
    techniqueIds.value = deepCopy(data || [])
    techniqueEngineerQuestions()
  })
})
</script>

<style lang="scss" scoped></style>
