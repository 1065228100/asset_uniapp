// 全局要用的类型放到这里

declare global {
  type IResData<T> = {
    code: number
    msg: string
    data: T
  }

  // uni.uploadFile文件上传参数
  type IUniUploadFileOptions = {
    file?: File
    files?: UniApp.UploadFileOptionFiles[]
    filePath?: string
    name?: string
    formData?: any
  }

  type IUserInfo = {
    nickname?: string
    avatar?: string
    /** 微信的 openid，非微信没有这个字段 */
    openid?: string
    token?: string
  }

  // 工单任务类型定义
  type TaskType = 'repair' | 'inspection' | 'inventory'

  // 工单任务状态
  type TaskStatus = 'pending' | 'in-progress' | 'completed'

  // 工单任务项
  interface ITaskItem {
    id: string
    title: string
    time: string
    location: string
    status: TaskStatus
    type: TaskType
    iconClass?: string
  }

  // 天气数据接口
  interface IWeatherData {
    condition: string
    temperature: number
    airQuality: string
  }

  // 统计数据接口
  interface IStatData {
    repairCount: number
    inspectionCount: number
    installCount: number
  }
}

export {} // 防止模块污染
