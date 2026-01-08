import { httpPost } from '@/utils/http'
import dayjs from 'dayjs'
export function usesVerifySkillsModel(techniqueIds, issues, answers, issuesObj, answeringTime) {
  function techniqueEngineerQuestions() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/technique/engineer/questions', {
            techniqueIds: techniqueIds.value,
          })
          if (res?.code !== 0) {
            return
          }
          issues.value = res.data || []
          answeringTime.value = dayjs().format('YYYY-MM-DD HH:mm:ss')
          issues.value.forEach((item) => {
            item.answered = false
            const options = item.options || []
            options.forEach((option) => {
              option.choice = false
            })
          })
          if (issues.value.length > 0) {
            issuesObj.value = issues.value[0]
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  function techniqueEngineerExamineResult() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/technique/engineer/examine/result', {
            answers: answers.value,
            startTime: answeringTime.value,
          })
          if (res?.code !== 0) {
            uni.showToast({ title: '提交失败', icon: 'none', mask: true })
            return
          }
          uni.showToast({
            title: '提交成功',
            icon: 'success',
            mask: true,
            complete: () => {
              setTimeout(() => {
                uni.navigateBack()
              }, 1000)
            },
          })
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  return { techniqueEngineerQuestions, techniqueEngineerExamineResult }
}
