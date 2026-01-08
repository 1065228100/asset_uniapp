import { OrderStatus } from '@/utils/dataDict'

export class AlarmOrderListResponse {
  code: number
  data: AlarmOrderListData
  msg: string
  success: boolean

  constructor(res: Partial<AlarmOrderListResponse>) {
    this.code = res.code ?? 0
    this.data = new AlarmOrderListData(res.data || {})
    this.msg = res.msg || ''
    this.success = res.success ?? false
  }
}

export class AlarmOrderListData {
  empty: boolean
  result: AlarmOrderItem[]
  total: number

  constructor(data: Partial<AlarmOrderListData>) {
    this.empty = data.empty ?? false
    this.result = (data.result || []).map((item) => new AlarmOrderItem(item))
    this.total = data.total ?? 0
  }
}

export class AlarmOrderItem {
  id: string
  orderNo: string
  acceptedTime: string
  address: string
  approveTime: string | null
  childCustomerId: string | null
  commentFlag: boolean
  confirmStatus: string
  contact: string
  contactAddress: string
  contactTel: string
  createTime: string
  creator: string
  creatorName: string
  customerId: string
  customerMatterFlag: boolean
  customerName: string
  customerTenantId: string
  customerTenantName: string
  cycle: string
  desc: string
  description: string
  deviceAliasName: string
  deviceTypeName: string
  dispatchTime: string | null
  endTime: string | null
  engineerId: string | null
  engineerIds: string[]
  engineerList: AlarmOrderEngineer[]
  engineerNames: string
  faultTypeName: string
  finishTime: string | null
  maintainName: string
  matterType: string
  nextResponseTime: string | null
  pointInfo: string
  priorityLevel: string
  priorityLevelDesc: string
  projectName: string
  projectStatusDesc: string
  projectTypeId: string | null
  projectTypeName: string
  providerId: string
  providerName: string
  reachTime: string
  responseStatus: string
  sceneId: string
  sceneName: string
  settled: boolean
  source: number
  stageName: string
  startTime: string | null
  status: string
  statusDesc: string
  syncStatus: boolean
  taskName: string
  taskOrderNo: string
  taskTypeName: string
  tenantId: string
  tenantName: string
  type: number
  visitTime: string

  priorityLevelBg: string
  statusColor: string
  statusBg: string
  statusLabel: string
  constructor(data: Partial<AlarmOrderItem>) {
    this.id = data.id || ''
    this.orderNo = data.orderNo || ''
    this.acceptedTime = data.acceptedTime || ''
    this.address = data.address || ''
    this.approveTime = data.approveTime ?? null
    this.childCustomerId = data.childCustomerId ?? null
    this.commentFlag = data.commentFlag ?? false
    this.confirmStatus = data.confirmStatus || ''
    this.contact = data.contact || ''
    this.contactAddress = data.contactAddress || ''
    this.contactTel = data.contactTel || ''
    this.createTime = data.createTime || ''
    this.creator = data.creator || ''
    this.creatorName = data.creatorName || ''
    this.customerId = data.customerId || ''
    this.customerMatterFlag = data.customerMatterFlag ?? false
    this.customerName = data.customerName || ''
    this.customerTenantId = data.customerTenantId || ''
    this.customerTenantName = data.customerTenantName || ''
    this.cycle = data.cycle || ''
    this.desc = data.desc || ''
    this.description = data.description || ''
    this.deviceAliasName = data.deviceAliasName || ''
    this.deviceTypeName = data.deviceTypeName || ''
    this.dispatchTime = data.dispatchTime ?? null
    this.endTime = data.endTime ?? null
    this.engineerId = data.engineerId ?? null
    this.engineerIds = data.engineerIds || []
    this.engineerList = (data.engineerList || []).map((e) => new AlarmOrderEngineer(e))
    this.engineerNames = data.engineerNames || ''
    this.faultTypeName = data.faultTypeName || ''
    this.finishTime = data.finishTime ?? null
    this.maintainName = data.maintainName || ''
    this.matterType = data.matterType || ''
    this.nextResponseTime = data.nextResponseTime ?? null
    this.pointInfo = data.pointInfo || ''
    this.priorityLevel = data.priorityLevel || ''
    this.priorityLevelDesc = data.priorityLevelDesc || ''
    this.projectName = data.projectName || ''
    this.projectStatusDesc = data.projectStatusDesc || ''
    this.projectTypeId = data.projectTypeId ?? null
    this.projectTypeName = data.projectTypeName || ''
    this.providerId = data.providerId || ''
    this.providerName = data.providerName || ''
    this.reachTime = data.reachTime || ''
    this.responseStatus = data.responseStatus || ''
    this.sceneId = data.sceneId || ''
    this.sceneName = data.sceneName || ''
    this.settled = data.settled ?? false
    this.source = data.source ?? 0
    this.stageName = data.stageName || ''
    this.startTime = data.startTime ?? null
    this.status = data.status || ''
    this.statusDesc = data.statusDesc || ''
    this.syncStatus = data.syncStatus ?? false
    this.taskName = data.taskName || ''
    this.taskOrderNo = data.taskOrderNo || ''
    this.taskTypeName = data.taskTypeName || ''
    this.tenantId = data.tenantId || ''
    this.tenantName = data.tenantName || ''
    this.type = data.type ?? 0
    this.visitTime = data.visitTime || ''

    this.priorityLevelBg = 'linear-gradient(to right, #70A8FF, #0366FF)'
    if (data.priorityLevel === 'URGENT') {
      this.priorityLevelBg = 'linear-gradient(to right, #FFC589, #FFB347)'
    }
    if (data.priorityLevel === 'HIGH') {
      this.priorityLevelBg = 'linear-gradient(to right, #FF8692, #FF475A)'
    }
    if (data.priorityLevel === 'NORMAL') {
      this.priorityLevelBg = 'linear-gradient(to right, #70A8FF, #0366FF)'
    }
    const statusItem = OrderStatus[data.status]
    this.statusColor = statusItem?.color || ''
    this.statusBg = statusItem?.tagBack || ''
    this.statusLabel = statusItem?.label || ''
  }
}

export class AlarmOrderEngineer {
  avatar: string
  confirm: boolean
  dataId: string
  id: string
  name: string
  orderNo: string
  orderNum: number
  owner: boolean
  phone: string
  userName: string
  userNo: string
  valid: number

  constructor(data: Partial<AlarmOrderEngineer>) {
    this.avatar = data.avatar || ''
    this.confirm = data.confirm ?? false
    this.dataId = data.dataId || ''
    this.id = data.id || ''
    this.name = data.name || ''
    this.orderNo = data.orderNo || ''
    this.orderNum = data.orderNum ?? 0
    this.owner = data.owner ?? false
    this.phone = data.phone || ''
    this.userName = data.userName || ''
    this.userNo = data.userNo || ''
    this.valid = data.valid ?? 0
  }
}
