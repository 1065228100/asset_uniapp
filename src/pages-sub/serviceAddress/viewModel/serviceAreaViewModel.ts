import { httpPost } from '@/utils/http'

export function usesServiceAreaViewModel(dataObj, coreAreaList, priorityAreaList, otherAreaList) {
  function changeAddress(obj) {
    dataObj.value.address = obj.address
    dataObj.value.location = { fullAddress: obj.address, location: { lat: obj.lat, lng: obj.lng } }
    dataObj.value.serviceDistance = obj.serviceDistance * 1000
  }
  function onClickCoreArea() {
    const selectList = [...coreAreaList.value]
    const disabledList = [...priorityAreaList.value, ...otherAreaList.value]
    navigateTo('CORE', selectList, disabledList, '', 0)
  }

  function onClickPriorityArea() {
    const selectList = []
    const disabledList = [...coreAreaList.value, ...otherAreaList.value, ...priorityAreaList.value]
    console.log('disabledList: ', disabledList)
    navigateTo('FOCUS', selectList, disabledList, '', 0)
  }

  function onClickOtherArea() {
    const selectList = []
    const disabledList = [...coreAreaList.value, ...priorityAreaList.value, ...otherAreaList.value]
    navigateTo('OTHER', selectList, disabledList, '', 0)
  }

  function onReselectPriorityArea(index) {
    const selectList = []
    const disabledList = [...coreAreaList.value, ...otherAreaList.value]
    priorityAreaList.value.forEach((element, idx) => {
      if (index === idx) {
        selectList.push(element)
      } else {
        disabledList.push(element)
      }
    })
    navigateTo('FOCUS', selectList, disabledList, 'reelect', index)
  }
  function onReselectOtherArea(index) {
    const selectList = []
    const disabledList = [...coreAreaList.value, ...priorityAreaList.value]
    otherAreaList.value.forEach((element, idx) => {
      if (index === idx) {
        selectList.push(element)
      } else {
        disabledList.push(element)
      }
    })
    navigateTo('FOCUS', selectList, disabledList, 'reelect', index)
  }

  function onDeleteCoreArea(index) {
    coreAreaList.value.splice(index, 1)
  }
  function onDeletePriorityArea(index) {
    priorityAreaList.value.splice(index, 1)
  }
  function onDeleteOtherArea(index) {
    otherAreaList.value.splice(index, 1)
  }
  function onSubmit() {
    const address = dataObj.value.address || ''
    const serviceDistance = dataObj.value.serviceDistance || 0
    if (!address) {
      uni.showToast({ title: '请选择常驻接单地址', icon: 'none' })
      return
    }
    if (serviceDistance === 0) {
      uni.showToast({ title: '请选择服务范围', icon: 'none' })
      return
    }
    if (coreAreaList.value.length === 0) {
      uni.showToast({ title: '请选择核心区域', icon: 'none' })
      return
    }
    const scopeInfos = []
    coreAreaList.value.forEach((item) => {
      scopeInfos.push({
        cityId: item.cityId,
        countyId: item.countyId,
        provinceId: item.provinceId,
        scopeType: item.scopeType,
        streetId: item.streetId,
      })
    })
    priorityAreaList.value.forEach((item) => {
      scopeInfos.push({
        cityId: item.cityId,
        countyId: item.countyId,
        provinceId: item.provinceId,
        scopeType: item.scopeType,
        streetId: item.streetId,
      })
    })
    otherAreaList.value.forEach((item) => {
      scopeInfos.push({
        cityId: item.cityId,
        countyId: item.countyId,
        provinceId: item.provinceId,
        scopeType: item.scopeType,
        streetId: item.streetId,
      })
    })
    dataObj.value.scopeInfos = scopeInfos
    userServiceScopeCreate()
    console.log('scopeInfos', dataObj.value)
  }
  function navigateTo(type, selectList, disabledList, mode, reelectIndex) {
    uni.navigateTo({
      url: '/pages-sub/serviceAddress/areaPage',
      success: ({ eventChannel }) => {
        eventChannel.emit('serviceArea', {
          type,
          pageIndex: 1,
          parentId: '0',
          selectList,
          disabledList,
          mode,
          reelectIndex,
        })
        const isEmpty = (obj: any) => !obj || Object.keys(obj).length === 0
        const upsert =
          (listRef: any) =>
          (data: any = {}) => {
            const { area = {}, mode = '', reelectIndex = 0 } = data
            if (isEmpty(area)) return
            if (mode === 'reelect' && listRef.value?.[reelectIndex]) {
              listRef.value[reelectIndex] = {
                ...listRef.value[reelectIndex],
                ...area,
              }
            } else {
              listRef.value = [...listRef.value, area]
            }
          }
        eventChannel.on('fromCoreArea', (data: any = {}) => {
          const { area = {} } = data
          if (isEmpty(area)) return
          coreAreaList.value = [area]
        })
        eventChannel.on('fromPriorityArea', upsert(priorityAreaList))
        eventChannel.on('fromOtherArea', upsert(otherAreaList))
      },
    })
  }

  function userServiceScopeList() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>('/drsp_operation/user/service_scope/list', {
            userId: dataObj.value.userId,
          })
          uni.hideLoading()
          if (res?.code !== 0) {
            return
          }
          const obj = res.data || {}
          dataObj.value.address = obj.address || ''
          dataObj.value.serviceDistance = obj.serviceDistance || 0
          dataObj.value.memo = obj.memo || ''
          const locationInfo = obj.locationInfo || {}
          const location = locationInfo.location || {}
          dataObj.value.location.fullAddress = obj.address || ''
          dataObj.value.location.location.lat = location.lat || ''
          dataObj.value.location.location.lng = location.lng || ''

          const scopeInfos = obj.scopeInfos || []
          const grouped = scopeInfos.reduce((acc, it) => {
            const key = it.scopeType || 'UNKNOWN'
            ;(acc[key] ??= []).push(it)
            return acc
          }, {})
          coreAreaList.value = grouped.CORE || []
          priorityAreaList.value = grouped.FOCUS || []
          otherAreaList.value = grouped.OTHER || []
          console.log('dataObj.value: ', dataObj.value)
        } catch (error) {
        } finally {
          uni.hideLoading()
        }
      },
    })
  }

  function userServiceScopeCreate() {
    uni.showLoading({
      title: '加载数据...',
      mask: true,
      complete: async () => {
        try {
          const res = await httpPost<any>(
            '/drsp_operation/user/service_scope/create',
            dataObj.value,
          )
          uni.hideLoading()
          if (res?.code !== 0) {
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

  return {
    userServiceScopeList,
    changeAddress,
    onClickCoreArea,
    onClickPriorityArea,
    onClickOtherArea,
    onReselectPriorityArea,
    onReselectOtherArea,
    onDeleteCoreArea,
    onDeletePriorityArea,
    onDeleteOtherArea,
    onSubmit,
  }
}
