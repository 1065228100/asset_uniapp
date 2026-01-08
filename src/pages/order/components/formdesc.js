
//紧急程序列表
export const OrderPriorityLevelList = [
  { key: 'URGENT', label: '紧急', color: 'red' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'NORMAL', label: '一般', color: 'blue' },
]
export const KeyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
