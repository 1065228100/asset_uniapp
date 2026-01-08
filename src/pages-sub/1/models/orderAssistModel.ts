export class OrderAssistResponse {
  code: number
  data: OrderAssistListData
  msg: string
  success: boolean

  constructor(data: Partial<OrderAssistResponse>) {
    this.code = data.code ?? 0
    this.data = new OrderAssistListData(data.data || {})
    this.msg = data.msg || ''
    this.success = data.success ?? false
  }
}

export class OrderAssistListData {
  empty: boolean
  result: OrderAssistItem[]
  total: number

  constructor(data: Partial<OrderAssistListData>) {
    this.empty = data.empty ?? false
    this.result = (data.result || []).map((item) => new OrderAssistItem(item))
    this.total = data.total ?? 0
  }
}

export class OrderAssistItem {
  avatar: string
  choice: boolean
  contactTel: string
  createTime: string
  enable: boolean
  name: string
  orgId: string
  owner: boolean
  phone: string
  realName: string
  userId: string
  userNo: string
  loginUserId: string
  disableChecked: boolean

  constructor(data: Partial<OrderAssistItem>) {
    this.avatar = data.avatar || ''
    this.choice = data.choice ?? false
    this.contactTel = data.contactTel || ''
    this.createTime = data.createTime || ''
    this.enable = data.enable ?? false
    this.name = data.name || ''
    this.orgId = data.orgId || ''
    this.owner = data.owner ?? false
    this.phone = data.phone || ''
    this.realName = data.realName || ''
    this.userId = data.userId || ''
    this.userNo = data.userNo || ''
    this.loginUserId = ''
    this.disableChecked = false
  }
}
