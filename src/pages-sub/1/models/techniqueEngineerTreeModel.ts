export class TechniqueEngineerTreeResponse {
  code: number
  data: {
    unusableTechniqueTree: TechniqueNode[]
    usableTechniqueTree: TechniqueNode[]
  }

  msg: string
  success: boolean

  constructor(res: Partial<TechniqueEngineerTreeResponse>) {
    this.code = res.code ?? 0
    this.data = {
      unusableTechniqueTree: (res.data?.unusableTechniqueTree || []).map(
        (item) => new TechniqueNode(item),
      ),
      usableTechniqueTree: (res.data?.usableTechniqueTree || []).map(
        (item) => new TechniqueNode(item),
      ),
    }
    this.msg = res.msg || ''
    this.success = res.success ?? false
  }
}

export class TechniqueNode {
  children: TechniqueNode[]
  content: string
  createTime: string
  examineFlag: number
  modifyTime: string
  name: string
  nameCopy: string
  nodeType: string
  parentId: string
  techniqueId: string
  techniqueType: string
  tenantId: string
  disabled: boolean
  checkMark: boolean
  checked: boolean
  selectNum: number

  constructor(data: Partial<TechniqueNode>) {
    // Recursively build child nodes
    this.children = (data.children || []).map((item) => new TechniqueNode(item))
    this.content = data.content || ''
    this.createTime = data.createTime || ''
    this.examineFlag = data.examineFlag ?? 0
    this.modifyTime = data.modifyTime || ''
    this.name = data.name || ''
    this.nameCopy = data.name || ''
    this.nodeType = data.nodeType || ''
    this.parentId = data.parentId || ''
    this.techniqueId = data.techniqueId || ''
    this.techniqueType = data.techniqueType || ''
    this.tenantId = data.tenantId || ''
    this.disabled = false
    this.checkMark = false
    this.selectNum = 0
  }
}
