import { httpPost, httpGet } from '@/utils/http'
import { TechniqueEngineerTreeResponse } from '../../1/models/techniqueEngineerTreeModel'

// function requestLocation(locationSuccess, locationFail) {
//   uni.getSetting({
//     success(res) {
//       // 如果已经授权
//       if (res.authSetting['scope.userLocation']) {
//         uni.getLocation({ type: 'gcj02', success: locationSuccess, fail: locationFail })
//       } else {
//         // 尝试主动申请授权
//         uni.authorize({
//           scope: 'scope.userLocation',
//           success() {
//             // 授权通过
//             uni.getLocation({ type: 'gcj02', success: locationSuccess, fail: locationFail })
//           },
//           fail() {
//             // 用户拒绝，再弹框提示去设置页开启
//             uni.showModal({
//               title: '需要定位权限',
//               content: '请在“设置”中开启定位权限，否则无法获取当前位置',
//               confirmText: '去设置',
//               cancelText: '取消',
//               success(modalRes) {
//                 if (modalRes.confirm) {
//                   uni.openSetting()
//                 } else {
//                   locationFail && locationFail({ errMsg: '用户拒绝定位权限' })
//                 }
//               },
//             })
//           },
//         })
//       }
//     },
//   })
// }

export function usesKillCentreModel(
  tabbarList,
  unusableTechniqueTree,
  usableTechniqueTree,
  verifiedPage,
  waitVerifiedPage,
) {
  function techniqueEngineerTree() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpGet<any>('/drsp_operation/technique/engineer/tree')
          uni.hideLoading()
          if (res?.code === 0) {
            const model = new TechniqueEngineerTreeResponse(res)
            const dataObj = model.data || { unusableTechniqueTree: [], usableTechniqueTree: [] }
            unusableTechniqueTree.value = dataObj.unusableTechniqueTree || []
            usableTechniqueTree.value = dataObj.usableTechniqueTree || []
            const tabItem = tabbarList.value[0]
            const tabItem1 = tabbarList.value[1]
            tabItem.name = `已验证可接单(${usableTechniqueTree.value.length})`
            tabItem1.name = `待验证/审核不可接单(${unusableTechniqueTree.value.length})`
            setTimeout(() => {
              verifiedPage.value?.updateData()
              waitVerifiedPage.value?.updateData()
            }, 500)
            console.log('techniqueEngineerTree111')
          }
        } catch (error) {
          uni.hideLoading()
        }
      },
    })
  }

  return { techniqueEngineerTree }
}
