/**
 * 单个部门信息
 */
export class Department {
  departmentId: string
  departmentName: string
  isManagerEmployee: boolean

  constructor(data: Partial<Department>) {
    this.departmentId = data.departmentId || ''
    this.departmentName = data.departmentName || ''
    this.isManagerEmployee = data.isManagerEmployee ?? false
  }
}

/**
 * 单个角色信息
 */
export class Role {
  roleId: string
  roleName: string
  roleType: string
  status: number
  valid: number
  viewType: number

  constructor(data: Partial<Role>) {
    this.roleId = data.roleId || ''
    this.roleName = data.roleName || ''
    this.roleType = data.roleType || ''
    this.status = data.status ?? 0
    this.valid = data.valid ?? 0
    this.viewType = data.viewType ?? 0
  }
}

/**
 * 用户数据模型
 */
export class UserModel {
  account: string
  address: string
  avatar: string
  avatarUrl: string
  bindWeChat: boolean
  contactTel: string
  createTime: string
  departmentId: string
  departmentList: Department[]
  departmentName: string
  employeeId: string
  employeeName: string
  employeeSex: number
  enable: boolean
  leaderEmployeeId: string | null
  leaderEmployeeName: string
  location: string
  name: string
  nickname: string
  orgCode: string
  orgId: string
  orgName: string
  phone: string
  positionId: string | null
  positionName: string
  realName: string
  roleNames: string[]
  roles: Role[]
  status: number
  tenantId: string
  tenantType: string
  userId: string
  userNo: string
  valid: number
  verified: number

  constructor(data: Partial<UserModel>) {
    this.account = data.account || ''
    this.address = data.address || ''
    this.avatar = data.avatar || ''
    this.avatarUrl = data.avatarUrl || ''
    this.bindWeChat = data.bindWeChat ?? false
    this.contactTel = data.contactTel || ''
    this.createTime = data.createTime || ''
    this.departmentId = data.departmentId || ''
    this.departmentList = (data.departmentList || []).map((d) => new Department(d))
    this.departmentName = data.departmentName || ''
    this.employeeId = data.employeeId || ''
    this.employeeName = data.employeeName || ''
    this.employeeSex = data.employeeSex ?? 0
    this.enable = data.enable ?? false
    this.leaderEmployeeId = data.leaderEmployeeId ?? null
    this.leaderEmployeeName = data.leaderEmployeeName || ''
    this.location = data.location || ''
    this.name = data.name || ''
    this.nickname = data.nickname || ''
    this.orgCode = data.orgCode || ''
    this.orgId = data.orgId || ''
    this.orgName = data.orgName || ''
    this.phone = data.phone || ''
    this.positionId = data.positionId ?? null
    this.positionName = data.positionName || ''
    this.realName = data.realName || ''
    this.roleNames = data.roleNames || []
    this.roles = (data.roles || []).map((r) => new Role(r))
    this.status = data.status ?? 0
    this.tenantId = data.tenantId || ''
    this.tenantType = data.tenantType || ''
    this.userId = data.userId || ''
    this.userNo = data.userNo || ''
    this.valid = data.valid ?? 0
    this.verified = data.verified ?? 0
  }
}
