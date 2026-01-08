import { formatDate } from '@/utils/index'

export class RepairOrderVisitTimeResponse {
  empty: boolean
  total: number
  result: RepairOrderVisitTimeData[]

  constructor(data: {
    empty?: boolean
    total?: number
    result?: Partial<RepairOrderVisitTimeData>[]
  }) {
    this.empty = data.empty ?? false
    this.total = data.total ?? 0
    this.result = (data.result || []).map((item) => new RepairOrderVisitTimeData(item))
  }
}

export class RepairOrderVisitTimeData {
  id: string

  orderNo: string
  visitTime: string
  visitTimeDesc: string

  constructor(data: Partial<RepairOrderVisitTimeData>) {
    this.id = data.id || ''
    this.orderNo = data.orderNo || ''
    this.visitTime = data.visitTime || ''
    this.visitTimeDesc = this.visitTime ? formatDate(this.visitTime, 'yyyy-MM-dd hh:mm') : ''
  }
}
