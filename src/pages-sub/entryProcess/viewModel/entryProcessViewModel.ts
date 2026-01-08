import { httpPost } from '@/utils/http'

export function usesEntryProcessViewModel(
  dataList,
  userStore,
  userInfo,
  currentStep,
  onboardingObj,
) {
  dataList.value = [
    {
      step: 1,
      nextStep: 2,
      name: '实名认证',
      desc: '提交个人身份信息，完成实名认证',
      authentication: false,
      type: 'verifiedFlag',
      btnTitle: '开始认证',
      doneTitle: '已实名',
    },
    {
      step: 2,
      nextStep: 3,
      name: '上传无犯罪证明',
      desc: '上传无犯罪记录证明文件',
      authentication: false,
      type: 'noProofCrimeUploadFlag',
      btnTitle: '上传无犯罪证明',
      doneTitle: '重新编辑',
    },
    {
      step: 3,
      nextStep: 4,
      name: '设置个人服务范围、个人介绍',
      desc: '定义您的服务区域范围，撰写专业的个人介绍，展示您的专业背景',
      authentication: false,
      type: 'serviceScopeFlag',
      btnTitle: '添加服务范围',
      doneTitle: '重新编辑',
    },
    {
      step: 4,
      nextStep: 5,
      name: '设置个人技能',
      desc: '添加您的专业技能标签，展示技术专长和能力水平',
      authentication: false,
      type: 'techniqueFlag',
      btnTitle: '添加技能',
      doneTitle: '技能完善',
    },
    {
      step: 5,
      nextStep: 5,
      name: '完成入驻',
      desc: '审核通过后，您的工程师身份将升级为初级工程师',
      authentication: false,
      type: 'success',
      btnTitle: '',
      doneTitle: '',
    },
  ]

  async function fetchUserInfo() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const data = await userStore.fetchUserInfo()
          userInfo.value = data
          dataList.value = dataList.value.map((item) => {
            if (item.type === 'verifiedFlag') {
              item.authentication = data.verifiedFlag
            }
            if (item.type === 'noProofCrimeUploadFlag') {
              item.authentication = data.noProofCrimeUploadFlag
            }
            if (item.type === 'serviceScopeFlag') {
              item.authentication = data.serviceScopeFlag
            }
            if (item.authentication) {
              currentStep.value = item.nextStep
            }
            if (item.type === 'techniqueFlag') {
              item.authentication = data.techniqueFlag
              if (data.techniqueFlag) {
                currentStep.value = 5
              } else if (data.serviceScopeFlag) {
                currentStep.value = item.step
              }
            }

            return item
          })
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  async function handleClick() {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost('/drsp_operation/user/engineer/onboarding', {})
          if (res?.code === 0) {
            uni.showToast({ title: '申请成功', icon: 'success', mask: true })
            setTimeout(() => {
              uni.navigateBack()
            }, 1000)
          }
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  return { fetchUserInfo, handleClick }
}
