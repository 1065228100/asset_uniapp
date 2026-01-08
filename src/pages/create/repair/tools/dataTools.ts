export const validateCreateRepairData = (data) => {
  const obj = data || {}
  console.log('validateCreateRepairData', obj)
  const err = { msg: '暂无提交数据' }
  if (!obj.customerId || obj.customerId === '') {
    err.msg = '请选择报修网点'
    throw err
  }
  if (!obj.contact || obj.contact === '') {
    err.msg = '请输入报修人姓名'
    throw err
  }
  if (!obj.contactTel || obj.contactTel === '') {
    err.msg = '请输入报修电话'
    throw err
  }
  if (!obj.sceneId || obj.sceneId === '') {
    err.msg = '请选择服务场景'
    throw err
  }
  if (!obj.deviceTypeId || obj.deviceTypeId === '') {
    err.msg = '请选择设备类型'
    throw err
  }
  if (!obj.faultTypeId || obj.faultTypeId === '') {
    err.msg = '请选择故障类型'
    throw err
  }
  if (!obj.providerId || obj.providerId === '') {
    err.msg = '请选择服务站点'
    throw err
  }
  return data
}
