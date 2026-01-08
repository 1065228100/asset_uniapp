//值守单按钮配置
export const btnConfigList = [
  {
    type: 1,
    status: 'READY_DISPATCH',
    label: '确认派单',
    title: '待派单',
    handle: 'readyDispatch',
  },
  {
    type: 1,
    status: 'READY_ACCEPT',
    label: '确认接单',
    title: '待接单',
    handle: 'orderAccept',
  },
  {
    type: 1,
    status: 'READY_REACH',
    label: '确认到达',
    title: '待到达',
    handle: 'orderReach',
  },
  {
    type: 1,
    status: 'READY_COMPLETE',
    label: '完工',
    title: '待完工',
    handle: 'goCompletePage',
  },
  {
    type: 1,
    status: 'READY_APPROVE',
    label: '审核',
    title: '待审核',
    handle: 'goApprovePage',
  },
  {
    type: 1,
    status: 'BACK',
    label: '确认改派',
    title: '已退单',
    handle: 'changeDispatch',
  },
  {
    type: 1,
    status: 'HANG',
    label: '恢复',
    title: '挂起中',
    handle: 'orderRecovery',
  },
  {
    type: 1,
    status: 'ASSIST',
    label: '认可',
    title: '待协助',
    handle: 'orderConfirm',
  },
  {
    type: 1,
    status: 'READY_TO_GO',
    label: '开始出发',
    title: '待出发',
    handle: 'goStart',
  },
]

//工单状态枚举
export const OrderStatus = {
  READY_DISPATCH: {
    label: '待派单',
    key: 'READY_DISPATCH',
    query: 'ready_dispatch',
    color: '#702BD0',
    tagBack: '#F8F0FF',
  },
  READY_ACCEPT: {
    label: '待接单',
    key: 'READY_ACCEPT',
    query: 'ready_accept',
    color: '#26C6C6',
    tagBack: '#E7FFFB',
  },
  READY_REACH: {
    label: '待到达',
    key: 'READY_REACH',
    query: 'ready_reach',
    color: '#FA561C',
    tagBack: '#FFE2E8',
  },
  READY_COMPLETE: {
    label: '待完工',
    key: 'READY_COMPLETE',
    query: 'ready_complete',
    color: '#F42D38',
    tagBack: '#FEdFdF',
  },
  HANG: {
    label: '挂起中',
    key: 'HANG',
    query: 'hang',
    color: '#0578c4',
    tagBack: '#D6EEFF',
  },
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    query: 'ready_approve',
    color: '#283593',
    tagBack: '#ECEFF1',
  },
  BACK: {
    label: '已退单',
    key: 'BACK',
    query: 'back',
    color: '#FA561C',
    tagBack: '#FFE2E8',
  },
  CLOSE: {
    label: '已关闭',
    key: 'CLOSE',
    query: 'close',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    query: 'cancel',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
  DISCARD: {
    label: '已作废',
    key: 'DISCARD',
    query: 'discard',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
  READY_ACCEPTANCE: {
    label: '待验收',
    key: 'READY_ACCEPTANCE',
    query: 'ready_acceptance',
    color: '#51C318',
    tagBack: '#F6FFEE',
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    query: 'finish',
    color: '#51C318',
    tagBack: '#F6FFEE',
  },
  READY_TO_GO: {
    label: '待出发',
    key: 'READY_TO_GO',
    query: 'ready_to_go',
    color: '#FA561C',
    tagBack: '#FFE2E8',
  },
}

//状态配置列表
export const OrderStatusList = Object.keys(OrderStatus).map((key) => OrderStatus[key])

export const KeyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
