import { httpGet } from '@/utils/http'
import { TechniqueTreeResponse, TechniqueNode } from '@/pages-sub/1/models/techniqueTreeResponse'

export function usesCategoryModel(dataList, preList) {
  function techniqueTree() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpGet<any>('/drsp_operation/technique/tree')
          uni.hideLoading()
          if (res?.code !== 0) {
            return
          }
          const model = new TechniqueTreeResponse(res)
          applyDisable(model, preList.value)
          dataList.value = model.data || []
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  const toKey = (v: any) => String(v)

  function buildPreIndex(preList: any[]) {
    const preIndex = new Map<string, Map<string, Set<string>>>()
    for (const preItem of preList ?? []) {
      const childMap = new Map<string, Set<string>>()
      for (const preChild of preItem?.children ?? []) {
        const ids = (preChild?.children ?? []).map((c: any) => toKey(c?.techniqueId))
        const set = new Set<string>(ids)
        childMap.set(toKey(preChild.techniqueId), set)
      }
      preIndex.set(toKey(preItem.tenantId), childMap)
    }
    return preIndex
  }

  function applyDisable(model: { data: any[] }, preList: any[]) {
    const preIndex = buildPreIndex(preList)

    for (const item of model.data ?? []) {
      const childMap = preIndex.get(toKey(item.tenantId))
      if (!childMap) continue
      item.disabled = true
      item.checkMark = true
      for (const child of item?.children ?? []) {
        const grandSet = childMap.get(toKey(child.techniqueId))
        if (!grandSet) continue
        for (const child1 of child?.children ?? []) {
          if (grandSet.has(toKey(child1.techniqueId))) {
            child1.disabled = true
          }
        }
      }
    }
  }

  const checkTitle = computed(() => {
    if (dataList.value.length === 0) {
      return '已选 0/0'
    }
    const total = dataList.value.length
    const sel = dataList.value.filter((i) => i.checkMark).length
    return `已选 ${sel}/${total}`
  })

  function onNextClick() {
    const selectedSkills = dataList.value.filter((item) => item.checkMark)
    if (selectedSkills.length === 0) {
      uni.showToast({ title: '请选择技能', icon: 'none' })
      return
    }
    uni.navigateTo({
      url: '/pages-sub/skillCentre/selectSkills',
      success: (res) => {
        res.eventChannel.emit('selectedSkills', selectedSkills)
      },
    })
  }

  return { checkTitle, techniqueTree, onNextClick }
}
