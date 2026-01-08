import { OrderOperates } from '@/utils/enums'

//紧急程序列表
export const OrderPriorityLevelList = [
  { key: 'URGENT', label: '紧急', color: 'red' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'NORMAL', label: '一般', color: 'blue' },
]
export const OrderPriorityLevelMap = {
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
}

export const btnConfigList = [
  {
    type: 3,
    status: 'READY_REPLY',
    label: '确认回复',
    title: '待回复',
    handle: 'confirmReply',
  },
  {
    type: 3,
    status: 'READY_DISPATCH',
    label: '确认派单',
    title: '待派单',
    handle: 'readyDispatch',
  },
  {
    type: 3,
    status: 'READY_ACCEPT',
    label: '确认接单',
    title: '待接单',
    handle: 'orderAccept',
  },
  {
    type: 3,
    status: 'READY_REACH',
    label: '确认到达',
    title: '待到达',
    handle: 'orderReach',
  },
  {
    type: 3,
    status: 'READY_COMPLETE',
    label: '完工',
    title: '待完工',
    handle: 'goCompletePage',
  },
  {
    type: 3,
    status: 'READY_APPROVE',
    label: '审核',
    title: '待审核',
    handle: 'goCompletePage',
  },
  {
    type: 3,
    status: 'BACK',
    label: '确认改派',
    title: '已退单',
    handle: 'changeDispatch',
  },
  {
    type: 3,
    status: 'SNATCH',
    label: '抢单',
    title: '抢单池',
    handle: 'orderAccept',
  },
  {
    type: 3,
    status: 'HANG',
    label: '恢复',
    title: '挂起中',
    handle: 'orderRecovery',
  },
  {
    type: 3,
    status: 'ASSIST',
    label: '认可',
    title: '待协助',
    handle: 'orderConfirm',
  },
  {
    type: 3,
    status: 'READY_TO_GO',
    label: '开始出发',
    title: '待出发',
    handle: 'goStart',
  },
]
//工单状态枚举
export const OrderStatus = {
  READY_CONFIRM: {
    label: '待确认',
    key: 'READY_CONFIRM',
    query: 'readyConfirm',
    color: '#1915D3',
    tagBack: '#EBEBFF',
    handles: [],
  },
  READY_REPLY: {
    label: '待回复',
    key: 'READY_REPLY',
    query: 'ready_reply',
    color: '#1915D3',
    tagBack: '#EBEBFF',
    handles: [],
  },
  READY_DISPATCH: {
    label: '待派单',
    key: 'READY_DISPATCH',
    query: 'ready_dispatch',
    color: '#F4A126',
    tagBack: '#FFFAF0',
    handles: [OrderOperates.cancel],
  },
  READY_ACCEPT: {
    label: '待接单',
    key: 'READY_ACCEPT',
    query: 'ready_accept',
    color: '#FF8C41',
    tagBack: '#FFF4EE',
    handles: [OrderOperates.backOrder],
  },
  READY_REACH: {
    label: '待到达',
    key: 'READY_REACH',
    query: 'ready_reach',
    color: '#EF55DC',
    tagBack: '#FFEEFD',
    handles: [
      OrderOperates.backOrder,
      OrderOperates.assist, // 工单协同
      // OrderOperates.assistReach, // 协同签到,
    ],
  },
  READY_COMPLETE: {
    label: '待完工',
    key: 'READY_COMPLETE',
    query: 'ready_complete',
    color: '#007BFF',
    tagBack: '#ECF5FF',
    //OrderOperates.changeDispatch,
    handles: [
      OrderOperates.suspend,
      OrderOperates.backOrder,
      OrderOperates.assist, // 工单协同
      OrderOperates.assistReach, // 协同签到,
    ],
  },
  HANG: {
    label: '挂起中',
    key: 'HANG',
    query: 'hang',
    color: '#A800ED',
    tagBack: '#F4E4F7',
    handles: [],
  },
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    query: 'ready_approve',
    color: '#00B2EC',
    tagBack: '#EBFAFF',
    handles: [],
  },
  FINISH: {
    label: '已完工',
    key: 'FINISH',
    query: 'finish',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
    handles: [OrderOperates.endOrder, OrderOperates.return, OrderOperates.back],
  },
  BACK: {
    label: '已退单',
    key: 'BACK',
    query: 'back',
    color: '#FA561C',
    tagBack: '#FFE2E8',
    handles: [OrderOperates.cancel],
  },
  CLOSE: {
    label: '已关单',
    key: 'CLOSE',
    query: 'close',
    color: '#666666',
    tagBack: '#F1F1F1',
    handles: [OrderOperates.back],
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    query: 'cancel',
    color: '#644ABA',
    tagBack: '#EAE4FF',
    handles: [OrderOperates.back],
  },
  DISCARD: {
    label: '已作废',
    key: 'DISCARD',
    query: 'discard',
    color: '#6D6D8F',
    tagBack: '#EDEDFF',
    handles: [],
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
