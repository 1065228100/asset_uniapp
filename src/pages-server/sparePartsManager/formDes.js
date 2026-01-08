// 流转状态枚举
export const FlowStatusEnum = {
  READY_APPLY: { key: 'READY_APPLY', label: '待申领', color: '#1890ff', tagBack: '#e6f7ff' },
  IN_APPLY: { key: 'IN_APPLY', label: '申领中', color: '#52c41a', tagBack: '#f6ffed' },
  BACK: { key: 'BACK', label: '已退回', color: '#fa8c16', tagBack: '#fff2e8' },
  FINISH: { key: 'FINISH', label: '已完成', color: '#0EACA1', tagBack: '#E7F5F4' },
  // CLOSE: { key: 'CLOSE', label: '已关单', color: '#f5222d', tagBack: '#fff1f0' },
  // READY_STOCK_OUT: { key: 'READY_STOCK_OUT', label: '待出库', color: '#722ed1', tagBack: '#f9f0ff' },
  // READY_RECEIVE: { key: 'READY_RECEIVE', label: '待领用', color: '#13c2c2', tagBack: '#e6fffb' },
}

// 流转状态列表
export const FlowStatusList = [
  { key: 'READY_APPLY', name: '待申领' },
  { key: 'IN_APPLY', name: '申领中' },
  { key: 'BACK', name: '已退回' },
  { key: 'FINISH', name: '已完成' },
  // { key: 'CLOSE', name: '已关单' },
  // { key: 'READY_STOCK_OUT', name: '待出库' },
  // { key: 'READY_RECEIVE', name: '待领用' },
]

// 分配发货状态枚举
export const DistributionStatusEnum = {
  READY_STOCK_OUT: {
    key: 'READY_STOCK_OUT',
    label: '待出库',
    color: '#fa8c16',
    tagBack: '#fff2e8',
  },
  READY_RECEIVE: { key: 'READY_RECEIVE', label: '待收货', color: '#1890ff', tagBack: '#e6f7ff' },
  FINISH: { key: 'FINISH', label: '已收货', color: '#52c41a', tagBack: '#f6ffed' },
  CLOSE: { key: 'CLOSE', label: '已关单', color: '#f5222d', tagBack: '#fff1f0' },
}

// 分配发货状态列表
export const DistributionStatusList = [
  { key: 'READY_STOCK_OUT', name: '待出库' },
  { key: 'READY_RECEIVE', name: '待收货' },
  { key: 'FINISH', name: '已收货' },
  { key: 'CLOSE', name: '已关单' },
]

// 移交单状态枚举
export const TransferStatusEnum = {
  READY_CONFIRM: { key: 'READY_CONFIRM', label: '待确认', color: '#1890ff', tagBack: '#e6f7ff' },
  FINISH: { key: 'FINISH', label: '已完成', color: '#52c41a', tagBack: '#f6ffed' },
  CLOSE: { key: 'CLOSE', label: '已关单', color: '#f5222d', tagBack: '#fff1f0' },
  BACK: { key: 'BACK', label: '已退回', color: '#fa8c16', tagBack: '#fff2e8' },
}

// 移交单状态列表
export const TransferStatusList = [
  { key: 'READY_CONFIRM', name: '待确认' },
  { key: 'FINISH', name: '已完成' },
  { key: 'CLOSE', name: '已关单' },
  { key: 'BACK', name: '已退回' },
]

// 工具函数：根据key获取label
export const KeyToLabel = (key, array) => {
  const item = array.find((item) => item.key === key)
  return item ? item.label : '--'
}
