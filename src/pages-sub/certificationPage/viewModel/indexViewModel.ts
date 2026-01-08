import { httpPost } from '@/utils/http'

export function usesCertificationModel(dataList) {
  function techniqueCertEngineerList() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/technique/cert/engineer/list')
          uni.hideLoading()
          if (res?.code !== 0) {
            return
          }
          dataList.value = res.data || []
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  return { techniqueCertEngineerList }
}
