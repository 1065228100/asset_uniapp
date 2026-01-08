import { formatDate } from '@/utils/index'

export class MessageListResponse {
  code: number
  data: MessageListData
  msg: string
  success: boolean

  constructor(res: Partial<MessageListResponse>) {
    this.code = res.code ?? 0
    this.data = new MessageListData(res.data || {})
    this.msg = res.msg || ''
    this.success = res.success ?? false
  }
}

export class MessageListData {
  empty: boolean
  result: MessageItem[]
  total: number

  constructor(data: Partial<MessageListData>) {
    this.empty = data.empty ?? false
    this.result = (data.result || []).map((item) => new MessageItem(item))
    this.total = data.total ?? 0
  }
}

export class MessageItem {
  id: string
  userNo: string
  title: string
  content: string
  messageType: string
  messageTypeDesc: string
  createTime: string
  createTimeDesc: string
  isRead: boolean
  moduleId: string
  moduleName: string
  moduleIcon: string
  pcUrl: string
  h5Url: string
  extras: string

  constructor(data: Partial<MessageItem>) {
    this.id = data.id || ''
    this.userNo = data.userNo || ''
    this.title = data.title || ''
    this.content = data.content || ''
    this.messageType = data.messageType || ''
    this.messageTypeDesc = data.messageTypeDesc || ''
    this.createTime = data.createTime || ''
    this.isRead = data.isRead ?? false
    this.moduleId = data.moduleId || ''
    this.moduleName = data.moduleName || ''
    this.moduleIcon = data.moduleIcon || ''
    this.pcUrl = data.pcUrl || ''
    this.h5Url = data.h5Url || ''
    this.extras = data.extras || ''
    this.createTimeDesc = ''
    if (this.createTime.length > 0) {
      this.createTimeDesc = formatDate(this.createTime, 'yyyy-MM-dd hh:mm')
    }
  }
}
