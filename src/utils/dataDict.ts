import { Icons } from './iconGroups'
const updateIcon = Icons.orderIcons.updateIcon
const rebookIcon = Icons.orderIcons.rebookIcon
const orderCollaborateIcon = Icons.orderIcons.orderCollaborateIcon
const hangIcon = Icons.orderIcons.hangIcon
const ratingIcon = Icons.orderIcons.ratingIcon
const cancelIcon = Icons.orderIcons.cancelIcon
const backOrderIcon = Icons.orderIcons.backOrderIcon
const teamCheckInIcon = Icons.orderIcons.teamCheckInIcon

/**
 * 数据字典
 * 存放公共的字典数据，方便组件复用
 */
// 操作类型选项
export const operationTypeOptions = [
  { label: '全部', data: '' },
  { label: '入库', data: '1' },
  { label: '出库', data: '2' },
]

// 库房类型
export const warehouseTypeOptions = [
  { label: '新设备库', value: 'NEW' },
  { label: '维修库', value: 'REPAIR' },
  { label: '报废库', value: 'SCRAP' },
  { label: '旧设备库', value: 'OLD' },
  { label: '排查库', value: 'INVENTORY' },
  { label: '个人暂存库', value: 'STASH' },
]

// 入库类型
export const entryTypeOptions = [
  { label: '新购入库', value: 'NEW_IN' },
  { label: '旧件入库', value: 'OLD_IN' },
  { label: '归还入库', value: 'RETURN_IN' },
  { label: '报废入库', value: 'SCRAP_IN' },
  { label: '摸底入库', value: 'CHECK_IN' },
  { label: '维修入库', value: 'REPAIR_IN' },
  { label: '个人暂存入库', value: 'STASH_IN' },
]

// 出库类型
export const outTypeOptions = [
  { label: '维修出库', value: 'REPAIR_OUT' },
  { label: '个人暂存出库', value: 'STASH_OUT' },
]

// 出入库类型
export const inOutTypeOptions = [...entryTypeOptions, ...outTypeOptions]
/// **************  工单流程全部的key配置  **************/
export const OrderEvents = {
  CREATE: { label: '创建', key: 'CREATE', operate: '提交申请' },
  AUDIT: { label: '审核事件', key: 'AUDIT', operate: '审核工单' },
  PUBLISH: { label: '发布', key: 'PUBLISH', operate: '发布需求' },
  BID: { label: '竞标', key: 'BID', operate: '参与竞标' },
  DISPATCH: { label: '派单', key: 'DISPATCH', operate: '派单' },
  DISTRIBUTED: { label: '派单', key: 'DISTRIBUTED', operate: '派单' },
  ACCEPT: { label: '接单', key: 'ACCEPT', operate: '确认接单' },
  REDISPATCH: { label: '改派', key: 'REDISPATCH', operate: '订单改派' },
  COMPANION_ACCEPT: { label: '接单', key: 'COMPANION_ACCEPT', operate: '确认接单' },
  CANCEL: { label: '退单', key: 'CANCEL', operate: '提交退单' },
  COMPANION_CANCEL: { label: '退单', key: 'COMPANION_CANCEL', operate: '提交退单' },
  COMMIT: { label: '提交', key: 'COMMIT', operate: '提交完成' },
  FIRST_AUDIT: { label: '初审', key: 'FIRST_AUDIT', operate: '同意验收' },
  FINAL_AUDIT: { label: '终审', key: 'FINAL_AUDIT', operate: '同意验收' },
  REPLY: { label: '回复', key: 'REPLY', operate: '确认回复' },
  REACH: { label: '签到', key: 'REACH', operate: '签到完成' },
  COMPANION_REACH: { label: '签到', key: 'COMPANION_REACH', operate: '签到完成' },
  HANG: { label: '挂起', key: 'HANG', operate: '申请挂起' },
  COMPANION_HANG: { label: '挂起', key: 'COMPANION_HANG', operate: '申请挂起' },
  UN_HANG: { label: '取消挂起', key: 'UN_HANG', operate: '取消挂起' },
  COMPANION_UN_HANG: { label: '取消挂起', key: 'COMPANION_UN_HANG', operate: '取消挂起' },
  FINISH: { label: '完工', key: 'FINISH', operate: '已完成' },
  COMPANION_FINISH: { label: '完工', key: 'COMPANION_FINISH', operate: '已完成' },
  CLOSE: { label: '关单', key: 'CLOSE', operate: '已关闭' },
  CLOSED: { label: '关单', key: 'CLOSED', operate: '已关闭' },
  COMMENT: { label: '验收', key: 'COMMENT', operate: '完成验收' },
  ACCEPTANCE: { label: '验收事件', key: 'ACCEPTANCE', operate: '同意验收' },
  AUDIT_PASS: { label: '审核通过' },
  AUDIT_FAIL: { label: '审核不通过' },
  FIRST_AUDIT_PASS: { label: '初审通过' },
  FIRST_AUDIT_FAIL: { label: '初审不通过' },
  FINAL_AUDIT_PASS: { label: '终审通过' },
  FINAL_AUDIT_FAIL: { label: '终审不通过' },
  APPROVE: { label: '审核' },
  APPROVED: { label: '已审核' },
  REJECT: { label: '退回' },
  REJECTED: { label: '被退回' },
  SNATCH: { label: '抢单' },
  UPDATE_VISIT_TIME: { label: '修改预约时间' },
  DISCARD: { label: '废弃' },
  CANCELED: { label: '取消' },
  RETURN: { label: '驳回' },
  RESUBMIT: { label: '提交' },
  CONFIRM: { label: '确认' },
  REVISE: { label: '工单修订' },
  EDIT: { label: '编辑项目', key: 'EDIT' },
  ASSIST: { label: '工单协同', key: 'ASSIST' },
  ASSIST_REACH: { label: '协同签到', key: 'EDIT' },
  UPDATE_ADDRESS: { label: '地址变更', key: 'UPDATE_ADDRESS' },
}

// 工单操作类型(这里的展示按钮不再维护， 到对应的工单文件夹下 order --> common --> buttonConfig 进行管理)
export const OrderOperates = {
  respond: { label: '响应', type: 'primary', key: 'respond', icon: hangIcon },
  close: { label: '关单', type: 'default', key: 'close', icon: hangIcon },
  back: { label: '返回', type: 'default', key: 'back', icon: hangIcon },
  dispatch: { label: '派工', type: 'primary', key: 'dispatch', icon: hangIcon },
  changeDispatch: { label: '改派', type: 'primary', key: 'changeDispatch', icon: hangIcon },
  reminder: { label: '催单', type: 'primary', key: 'reminder', icon: hangIcon },
  print: { label: '打印', type: 'default', key: 'print', icon: hangIcon },
  follow: { label: '关注', type: 'default', key: 'follow', icon: hangIcon },
  delete: { label: '删除', type: 'default', key: 'delete', icon: hangIcon },
  audit: { label: '审核', type: 'primary', key: 'audit', icon: hangIcon },
  approve: { label: '审核', type: 'primary', key: 'approve', icon: hangIcon },
  publish: { label: '发布需求', type: 'primary', key: 'publish', icon: hangIcon },
  modify: { label: '变更申请', type: 'primary', key: 'modify', icon: updateIcon },
  inspectSelf: { label: '自检验收', type: 'primary', key: 'inspectSelf', icon: hangIcon },
  inspect: { label: '验收', type: 'primary', key: 'inspect', icon: hangIcon },
  reply: { label: '回复', type: 'primary', key: 'reply', icon: hangIcon },
  estimate: { label: '验收', type: 'primary', key: 'estimate', icon: ratingIcon },
  cancel: { label: '取消', type: 'default', key: 'cancel', icon: cancelIcon },
  endOrder: { label: '结单', type: 'primary', key: 'endOrder', icon: hangIcon },
  return: { label: '退回', type: 'primary', key: 'return', icon: backOrderIcon },
  backOrder: { label: '退单', type: 'primary', key: 'backOrder', icon: backOrderIcon },
  reappoint: { label: '重新预约', key: 'reappoint', icon: rebookIcon },
  suspend: { label: '挂起', key: 'suspend', icon: hangIcon },
  assist: { label: '工单协同', key: 'assist', icon: orderCollaborateIcon },
  assistReach: { label: '协同签到', key: 'assistReach', icon: teamCheckInIcon },
}

/// **************  全局工单状态 **************/
// 2024-0719更新 此为工程单的项目状态
export const engineeringOrderStatus = {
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
    handles: [OrderOperates.reappoint],
  },
  READY_COMPLETE: {
    label: '待完工',
    key: 'READY_COMPLETE',
    query: 'ready_complete',
    color: '#007BFF',
    tagBack: '#ECF5FF',
    // OrderOperates.changeDispatch,
    handles: [OrderOperates.reappoint, OrderOperates.suspend],
  },
  HANG: {
    label: '挂起中',
    key: 'HANG',
    query: 'hang',
    color: '#A800ED',
    tagBack: '#F4E4F7',
    handles: [OrderOperates.reappoint],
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

// 2023-11-6更新，将全局的工单状态全部统一
// 状态配置obj
export const OrderStatus = {
  READY_CONFIRM: {
    label: '待确认',
    key: 'READY_CONFIRM',
    query: 'readyConfirm',
    color: '#FF8C41',
    tagBack: '#FFF1E8',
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
  READY_ACCEPTANCE: {
    label: '待验收',
    key: 'READY_ACCEPTANCE',
    query: 'readyAcceptance',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
  ...engineeringOrderStatus,
}

export const assetManagerLayoutHome = {}

export const OrderPriorityLevelMap = {
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
}

// 巡检任务状态列表
export const taskStatusMap = {
  '0': { key: '0', label: '未发布', color: '#666666', tagBack: '#F1F1F1' },
  '1': { key: '1', label: '进行中', color: '#007BFF', tagBack: '#DCEDFF' },
  '2': { key: '2', label: '已完成', color: '#0EACA1', tagBack: '#E7F5F4' },
}

export const taskStatusList = Object.values(taskStatusMap)
