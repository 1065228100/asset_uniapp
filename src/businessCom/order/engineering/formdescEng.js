/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-07-19 16:01:05
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 09:58:58
 */
// 紧急程序列表
export const OrderPriorityLevelMap = {
  NORMAL: { key: 'NORMAL', label: '一般', color: '#FFB551' },
  HIGH: { key: 'HIGH', label: '重要', color: '#FF485B' },
  URGENT: { key: 'URGENT', label: '紧急', color: 'red' },
}
export const OrderPriorityLevelList = Object.values(OrderPriorityLevelMap)

// 工程项目的状态枚举
export const engineerStatus = {
  UNDER_CONSTRUCTION: {
    key: 'UNDER_CONSTRUCTION',
    label: '进行中',
    color: '#8FB800',
    tagBack: '#F8FAE9',
  },
  FINISH: {
    key: 'FINISH',
    label: '已完成',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
  },
  CLOSE: {
    key: 'CLOSE',
    label: '已关单',
    color: '#333333',
    tagBack: '#EDEDED',
  },
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    query: 'ready_approve',
    color: '#00B2EC',
    tagBack: '#EBFAFF',
  },
  READY_ACCEPTANCE: {
    label: '待验收',
    key: 'READY_ACCEPTANCE',
    query: 'readyAcceptance',
    color: '#F98A0C',
    tagBack: '#FFF7E2',
  },
}
export const engineerStatusList = Object.values(engineerStatus)

export const detailToolList = [
  {
    label: '阶段视图',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_jdst',
    router: 'stepChart',
  },
  {
    label: '工单占比',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_gdzb',
    router: 'workOrderChart',
  },
  {
    label: '器材清单',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_qcqd',
    router: 'equipmentList',
    isMerge: true,
  },
  {
    label: '器材合并清单',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_qcqd',
    router: 'equipmentList',
    isMerge: false,
  },
  {
    label: '完成信息',
    showStatus: ['READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_wcxx',
    router: 'finishInfo',
  },
  {
    label: '绩效信息',
    showStatus: ['READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_jxxx',
    router: 'performanceInfo',
  },
  {
    label: '验收信息',
    showStatus: ['READY_APPROVE', 'FINISH', 'READY_ACCEPTANCE'],
    icon: 'engineering_ysxx',
    router: 'commentInfo',
  },
]

// 工程项目详情 - 工单占比echarts
export const pieOption = {
  tooltip: {
    trigger: 'item',
    formatter: (params) => {
      return (
        `工单总量：${params.data.orderTotalNum}<br/>` +
        `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${params.color}'></span>` +
        `${params.name}：${params.value}单  ${params.percent}%`
      )
    },
  },
  label: {
    alignTo: 'edge',
    formatter: '{name|{b}}\n{time|{c}单}\n{percent|{d}%}',
    minMargin: 5,
    edgeDistance: 1,
    lineHeight: 15,
    rich: {
      name: {
        fontFamily: 'PingFangSC-Bold',
        fontSize: 12,
        color: '#000',
      },
      time: {
        fontFamily: 'PingFangSC-Medium',
        fontSize: 10,
        color: '#999',
      },
      percent: {
        fontFamily: 'PingFangSC-Medium',
        fontSize: 10,
        color: '#999',
      },
    },
  },
  series: [
    {
      name: 'Access From',
      type: 'pie',
      radius: '50%',
      data: [
        { value: 1048, name: '林' },
        { value: 735, name: '马' },
        { value: 580, name: '王' },
        { value: 484, name: '何 Ads' },
        { value: 300, name: '蒙 Ads' },
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
      },
    },
  ],
}
export const KeyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
