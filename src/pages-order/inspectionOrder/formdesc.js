//巡检任务状态列表
export const taskStatusMap = {
  0: { key: 0, label: '未发布', color: '#666666', tagBack: '#F1F1F1' },
  1: { key: 1, label: '进行中', color: '#007BFF', tagBack: '#DCEDFF' },
  2: { key: 2, label: '已完成', color: '#0EACA1', tagBack: '#E7F5F4' },
}
export const taskStatusList = Object.values(taskStatusMap)

//紧急程序列表
export const OrderPriorityLevelMap = {
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
}
export const OrderPriorityLevelList = Object.values(OrderPriorityLevelMap)

//工单状态枚举
export const OrderStatus = {
  CLOSE: {
    label: '已关闭',
    key: 'CLOSE',
    query: 'close',
    color: '#999999',
    tagBack: '#F1F1F1',
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    query: 'cancel',
    color: '#765EC3',
    tagBack: '#EAE4FF',
  },
  DISCARD: {
    label: '已作废',
    key: 'DISCARD',
    query: 'discard',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
  READY_HANDLE: {
    label: '待处理',
    key: 'READY_HANDLE',
    query: 'readyHandle',
    color: '#FF8C41',
    tagBack: '#FFF1E8',
  },
  IN_HANDLE: {
    label: '处理中',
    key: 'READY_COMMENT',
    query: 'inHandle',
    color: '#0366FF',
    tagBack: '#ECF4FF',
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    query: 'finish',
    color: '#08C6B9',
    tagBack: '#E6FDFB',
  },
  READY_COMMENT: {
    label: '待验收',
    key: 'READY_COMMENT',
    query: 'readyComment',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
}
//状态配置列表
export const OrderStatusList = Object.keys(OrderStatus).map(
  (key) => OrderStatus[key]
)

export const KeyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
