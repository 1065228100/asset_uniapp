/**
 * 通用接口返回数据格式
 */
export interface IResData<T> {
  code: number
  msg: string
  data: T
}

/**
 * 任务项接口
 */
export interface ITaskItem {
  id: string
  title: string
  time: string
  location: string
  status: TaskStatus
  type: TaskType
  iconClass?: string
}

/**
 * 统计数据接口
 */
export interface IStatData {
  repairCount: number
  inspectionCount: number
  installCount: number
}

/**
 * 天气数据接口
 */
export interface IWeatherData {
  condition: string
  temperature: number
  airQuality: string
}
