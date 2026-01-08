import { httpGet } from '@/utils/http'
export function usesAreaPageModel(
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
) {
  const keyByPage: Record<number, 'provinceId' | 'cityId' | 'countyId' | 'streetId'> = {
    1: 'provinceId',
    2: 'cityId',
    3: 'countyId',
    4: 'streetId',
  }

  const keyByName: Record<number, 'provinceName' | 'cityName' | 'countyName' | 'streetName'> = {
    1: 'provinceName',
    2: 'cityName',
    3: 'countyName',
    4: 'streetName',
  }

  function updateCheckMark() {
    const key = keyByPage[pageIndex.value]
    if (!key) return
    // 统一成字符串，避免 '1' !== 1
    const toKey = (v: any) => (v == null ? '' : String(v))
    const selectedIdSet = new Set(
      selectList.value.map((s) => toKey((s as any)[key])).filter(Boolean),
    )
    dataList.value.forEach((item) => {
      item.checkMark = selectedIdSet.has(toKey(item.areaId))
    })
  }

  function updateDisable() {
    const key = keyByPage[pageIndex.value]
    if (!key) return
    // 统一成字符串，避免 '1' !== 1
    const toKey = (v: any) => (v == null ? '' : String(v))
    const disabledIdSet = new Set(
      disabledList.value.map((s) => toKey((s as any)[key])).filter(Boolean),
    )
    dataList.value.forEach((item) => {
      if (item.isLeaf) {
        item.disabled = disabledIdSet.has(toKey(item.areaId))
      } else {
        item.disabled = false
      }
    })
  }
  function areaQueryChild() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpGet<any>(`/drsp_operation/area/query/child/${parentId.value}`)
          uni.hideLoading()
          if (res?.code !== 0) {
            return
          }
          const obj = res.data || {}
          dataList.value = obj.result || []
          updateCheckMark()
          updateDisable()
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  function onItemClick(itemObj) {
    const keyId = keyByPage[pageIndex.value]
    const keyName = keyByName[pageIndex.value]
    selectObj.value[keyId] = itemObj.areaId
    selectObj.value[keyName] = itemObj.areaName
    if (itemObj.isLeaf) {
      disabled.value = false
      dataList.value.forEach((item) => {
        if (itemObj.areaId === item.areaId) {
          item.checkMark = true
        } else {
          item.checkMark = false
        }
      })
    } else {
      uni.navigateTo({
        url: '/pages-sub/serviceAddress/areaPage',
        success: (res) => {
          const obj = {
            type: type.value,
            pageIndex: pageIndex.value + 1,
            parentId: itemObj.areaId,
            selectList: selectList.value,
            disabledList: disabledList.value,
            selectObj: selectObj.value,
            mode: mode.value,
            reelectIndex: reelectIndex.value,
          }
          res.eventChannel.emit('serviceArea', obj)
          res.eventChannel.on('fromCoreArea', (data) => {
            const area = data.area || {}
            eventChannel.value.emit('fromCoreArea', {
              area,
              mode: mode.value,
              reelectIndex: reelectIndex.value,
            })
          })
          res.eventChannel.on('fromPriorityArea', (data) => {
            const area = data.area || {}
            eventChannel.value.emit('fromPriorityArea', {
              area,
              mode: mode.value,
              reelectIndex: reelectIndex.value,
            })
          })
          res.eventChannel.on('fromOtherArea', (data) => {
            const area = data.area || {}
            eventChannel.value.emit('fromOtherArea', {
              area,
              mode: mode.value,
              reelectIndex: reelectIndex.value,
            })
          })
        },
      })
    }
  }
  return { areaQueryChild, onItemClick }
}
