//
export const OrderOperates = {
  respond: {
    label: '响应',
    type: 'primary',
    key: 'respond',
    icon: 'guaqi_icon',
  },
  close: { label: '关单', type: 'default', key: 'close', icon: 'guaqi_icon' },
  back: { label: '返回', type: 'default', key: 'back', icon: 'guaqi_icon' },
  dispatch: {
    label: '派工',
    type: 'primary',
    key: 'dispatch',
    icon: 'guaqi_icon',
  },
  changeDispatch: {
    label: '改派',
    type: 'primary',
    key: 'changeDispatch',
    icon: 'guaqi_icon',
  },
  reminder: {
    label: '催单',
    type: 'primary',
    key: 'reminder',
    icon: 'guaqi_icon',
  },
  print: { label: '打印', type: 'default', key: 'print', icon: 'guaqi_icon' },
  follow: { label: '关注', type: 'default', key: 'follow', icon: 'guaqi_icon' },
  delete: { label: '删除', type: 'default', key: 'delete', icon: 'guaqi_icon' },
  audit: { label: '审核', type: 'primary', key: 'audit', icon: 'guaqi_icon' },
  approve: {
    label: '审核',
    type: 'primary',
    key: 'approve',
    icon: 'guaqi_icon',
  },
  publish: {
    label: '发布需求',
    type: 'primary',
    key: 'publish',
    icon: 'guaqi_icon',
  },
  modify: {
    label: '变更申请',
    type: 'primary',
    key: 'modify',
    icon: 'biangeng_icon',
  },
  inspectSelf: {
    label: '自检验收',
    type: 'primary',
    key: 'inspectSelf',
    icon: 'guaqi_icon',
  },
  inspect: {
    label: '验收',
    type: 'primary',
    key: 'inspect',
    icon: 'guaqi_icon',
  },
  reply: { label: '回复', type: 'primary', key: 'reply', icon: 'guaqi_icon' },
  estimate: {
    label: '验收',
    type: 'primary',
    key: 'estimate',
    icon: 'pingjia_icon',
  },
  //2023-11-06新增状态
  cancel: {
    label: '取消',
    type: 'default',
    key: 'cancel',
    icon: 'quxiao_icon',
  },
  endOrder: {
    label: '结单',
    type: 'primary',
    key: 'endOrder',
    icon: 'guaqi_icon',
  },
  return: {
    label: '退回',
    type: 'primary',
    key: 'return',
    icon: 'tuidan_icon',
  },
  //2024-04-08新增状态
  backOrder: {
    label: '退单',
    type: 'primary',
    key: 'backOrder',
    icon: 'tuidan_icon',
  },
  reappoint: {
    label: '重新预约',
    key: 'reappoint',
    icon: 'chongxinyuyue_icon',
  },
  suspend: { label: '挂起', key: 'suspend', icon: 'guaqi_icon' },
  //2024-08-05新增key
  assist: { label: '工单协同', key: 'assist', icon: 'gongdanxietong_icon' },
  assistReach: {
    label: '协同签到',
    key: 'assistReach',
    icon: 'xietongqiandao_icon',
  },
  goStart: {
    label: '出发',
    key: 'goStart',
    icon: 'guaqi_icon',
  },
}
///**************  全局工单状态 **************/
//2024-0719更新 此为工程单的项目状态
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
    //OrderOperates.changeDispatch,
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
//2023-11-6更新，将全局的工单状态全部统一
//状态配置obj
export const OrderStatus = {
  READY_CONFIRM: {
    label: '待确认',
    key: 'READY_CONFIRM',
    query: 'readyConfirm',
    // color: '#1915D3',
    color: '#FF8C41',
    // tagBack: '#EBEBFF',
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
  READY_REVISE: {
    label: '待修订',
    key: 'READY_REVISE',
    query: 'readyRevise',
    color: '#FF9800',
    tagBack: '#FFF7E2',
  },
  READY_REVISE_APPROVE: {
    label: '待修订审核',
    key: 'READY_REVISE_APPROVE',
    query: 'readyReviseApprove',
    color: '#00B2EC',
    tagBack: '#EBFAFF',
  },
  REJECTED: {
    label: '已驳回',
    key: 'REJECTED',
    query: 'rejected',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
  REVISED: {
    label: '已修订',
    key: 'REVISED',
    query: 'revised',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
  },
  READY_TO_GO: {
    label: '待出发',
    key: 'READY_TO_GO',
    query: 'ready_to_go',
    color: '#52C41A',
    tagBack: '#F6FFED',
    handles: [OrderOperates.reappoint],
  },

  ...engineeringOrderStatus,
}
//2024-05-01更新，将运维服务全局的工单状态全部统一
export const maintenanceServicesOrderStatus = {
  ...OrderStatus,
  //2023-11-8新增状态
  READY_HANDLE: {
    label: '待处理',
    key: 'READY_HANDLE',
    query: 'readyHandle',
    color: '#FF8C41',
    tagBack: '#FFF1E8',
  },
  IN_HANDLE: {
    label: '处理中',
    key: 'IN_HANDLE',
    query: 'inHandle',
    color: '#0366FF',
    tagBack: '#ECF4FF',
  },
  READY_COMMENT: {
    label: '待验收',
    key: 'READY_COMMENT',
    query: 'readyComment',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    query: 'finish',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
  },
  CLOSE: {
    label: '已关闭',
    key: 'CLOSE',
    query: 'close',
    color: '#666666',
    tagBack: '#F1F1F1',
  },
  //2024-04-23新增状态
  REJECTED: {
    label: '已驳回',
    key: 'REJECTED',
    query: 'readyComment',
    color: '#057877',
    tagBack: '#D6EEFF',
  },
}
const _OrderStatus = () => {
  const _OrderStatus = { ...OrderStatus }
  delete _OrderStatus.READY_REPLY
  return _OrderStatus
}
//状态配置列表
export const OrderStatusList = Object.keys(_OrderStatus()).map(
  (key) => _OrderStatus()[key]
)
//维修单状态单独配置，因为存在待回复状态
export const RepairOrderStatusList = Object.keys(OrderStatus).map(
  (key) => OrderStatus[key]
)
//根据status获取状态配置
export const getOrderStatus = (status) => {
  //使用维修单状态是因为这个更全一些
  return RepairOrderStatus[status] || {}
}

///**************  工单流程全部的key配置  **************/
export const OrderEvents = {
  // CREATE: { label: '创建工单', key: 'CREATE', operate: '提交申请' },
  CREATE: { label: '创建', key: 'CREATE', operate: '提交申请' },
  AUDIT: { label: '审核事件', key: 'AUDIT', operate: '审核工单' },
  PUBLISH: { label: '发布', key: 'PUBLISH', operate: '发布需求' },
  BID: { label: '竞标', key: 'BID', operate: '参与竞标' },
  DISPATCH: { label: '派单', key: 'DISPATCH', operate: '派单' },
  DISTRIBUTED: { label: '派单', key: 'DISTRIBUTED', operate: '派单' },
  ACCEPT: { label: '接单', key: 'ACCEPT', operate: '确认接单' },
  REDISPATCH: { label: '改派', key: 'REDISPATCH', operate: '订单改派' },
  COMPANION_ACCEPT: {
    label: '接单',
    key: 'COMPANION_ACCEPT',
    operate: '确认接单',
  },
  CANCEL: { label: '退单', key: 'CANCEL', operate: '提交退单' },
  COMPANION_CANCEL: {
    label: '退单',
    key: 'COMPANION_CANCEL',
    operate: '提交退单',
  },
  COMMIT: { label: '提交', key: 'COMMIT', operate: '提交完成' },
  FIRST_AUDIT: { label: '初审', key: 'FIRST_AUDIT', operate: '同意验收' },
  FINAL_AUDIT: { label: '终审', key: 'FINAL_AUDIT', operate: '同意验收' },
  REPLY: { label: '回复', key: 'REPLY', operate: '确认回复' },
  REACH: { label: '签到', key: 'REACH', operate: '签到完成' },
  COMPANION_REACH: {
    label: '签到',
    key: 'COMPANION_REACH',
    operate: '签到完成',
  },
  HANG: { label: '挂起', key: 'HANG', operate: '申请挂起' },
  COMPANION_HANG: { label: '挂起', key: 'COMPANION_HANG', operate: '申请挂起' },
  UN_HANG: { label: '取消挂起', key: 'UN_HANG', operate: '取消挂起' },
  COMPANION_UN_HANG: {
    label: '取消挂起',
    key: 'COMPANION_UN_HANG',
    operate: '取消挂起',
  },
  FINISH: { label: '完工', key: 'FINISH', operate: '已完成' },
  COMPANION_FINISH: {
    label: '完工',
    key: 'COMPANION_FINISH',
    operate: '已完成',
  },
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
  //2023-11-8新增状态
  DISCARD: { label: '废弃' },
  CANCELED: { label: '取消' },
  //2024-04-24新增状态
  RETURN: { label: '驳回' },
  RESUBMIT: { label: '提交' },
  CONFIRM: { label: '确认' },
  //2024-06-05新增状态
  REVISE: { label: '工单修订' },
  //2024-06-26新增状态
  EDIT: { label: '编辑项目', key: 'EDIT' },
  //2024-08-05新增状态
  ASSIST: { label: '工单协同', key: 'ASSIST' },
  ASSIST_REACH: { label: '协同签到', key: 'EDIT' },
  UPDATE_ADDRESS: { label: '地址变更', key: 'UPDATE_ADDRESS' },
  REMIND: { label: '提醒修订', key: 'REMIND' },
  SCHEDULING_DISPATCH: { label: '调度派单', key: 'SCHEDULING_DISPATCH' },
  SUBMIT: { label: '提交', key: 'SUBMIT' },
  SHIPMENT: { label: '发货', key: 'SHIPMENT' },
  START: { label: '出发', key: 'START' },
  BACK: { label: '退回', key: 'BACK' }
}
export const InspectionOrderEvents = {
  CREATE: { label: '创建', key: 'CREATE' },
  DISPATCH: { label: '派单', key: 'DISPATCH' },
  REDISPATCH: { label: '改派', key: 'REDISPATCH' },
  ACCEPT: { label: '接单', key: 'ACCEPT' },
  SNATCH: { label: '抢单', key: 'SNATCH' },
  FINISH: { label: '完工', key: 'FINISH' },
  REACH: { label: '签到', key: 'REACH' },
  APPROVE: { label: '审核', key: 'APPROVE' },
  APPROVED: { label: '已审核', key: 'APPROVED' },
  CLOSE: { label: '关单', key: 'CLOSE' },
  CLOSED: { label: '被关单', key: 'CLOSED' },
  COMMENT: { label: '验收', key: 'COMMENT' },
  REJECT: { label: '退回', key: 'REJECT' },
  REJECTED: { label: '被退回', key: 'REJECTED' },
  UPDATE_VISIT_TIME: { label: '修改预约时间' },
}
///**************  end  **************/

// 验收对应
export const commentMap = {
  1: '非常差',
  2: '差',
  3: '一般',
  4: '好',
  5: '非常好',
}
//工单type对应名称
export const orderTypeMap = {
  1: '维修单',
  2: '巡检单',
  3: '工程单',
  4: '事项单',
}
//紧急程序列表
export const OrderPriorityLevelList = [
  { key: 'NORMAL', label: '一般', color: 'blue' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'URGENT', label: '紧急', color: 'red' },
]
// 紧急程序列表keymap
export const OrderPriorityLevelMap = {
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
}
export const KeyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}

// 器材类型
export const equipmentType = {
  1: '信息化器材',
  2: '辅助器材',
  3: '其他结算器材',
}

// 备件流转单状态枚举
export const sparePartFlowStatus = {
  READY_ALLOCATION: {
    label: '待分配',
    key: 'READY_ALLOCATION',
    color: '#FF8C41',
    tagBack: '#FFF4EE',
  },
  BACK: {
    label: '已退回',
    key: 'BACK',
    color: '#FA561C',
    tagBack: '#FFE2E8',
  },
  READY_ACCEPTANCE: {
    label: '待领用',
    key: 'READY_ACCEPTANCE',
    color: '#007BFF',
    tagBack: '#ECF5FF',
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
  },
  // READY_CONFIRM 待确认
  READY_CONFIRM: {
    label: '待确认',
    key: 'READY_CONFIRM',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
}

///**************  备件流转单事件类型配置  **************/
export const SparePartFlowEvents = {
  APPLY: { label: '申请', key: 'APPLY' },
  BACK: { label: '退回', key: 'BACK' },
  ALLOCATION: { label: '分配', key: 'ALLOCATION' },
  ACCEPTANCE: { label: '领用', key: 'ACCEPTANCE' },
  // REALLOCATION: 重新分配
  REALLOCATION: { label: '重新分配', key: 'REALLOCATION' },
  REAPPLY: { label: '重新申请', key: 'REAPPLY' },
  // READY_CONFIRM 待确认
  READY_CONFIRM: { label: '待确认', key: 'READY_CONFIRM' },
}

///**************  备件流转单类型配置  **************/
export const sparePartFlowType = {
  ENGINEERING_REQUEST: {
    label: '工程申领',
    key: 'ENGINEERING_REQUEST',
  },
  REPAIR_REQUEST: {
    label: '维修申领',
    key: 'REPAIR_REQUEST',
  },
  RETURN_REQUEST: {
    label: '领用退回',
    key: 'RETURN_REQUEST',
  },
  OTHER: {
    label: '其他',
    key: 'OTHER',
  },
}

export const sparePartFlowTypeList = Object.values(sparePartFlowType)
