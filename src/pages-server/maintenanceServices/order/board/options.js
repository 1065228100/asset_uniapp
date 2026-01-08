/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2023-11-07 18:39:18
 * @LastEditors: hehua
 * @LastEditTime: 2023-11-15 10:15:50
 */
export const pieOption = {
  tooltip: {
    trigger: 'item',
    formatter: function (params) {
      return (
        `工单总量：${params.data.orderTotalNum}<br/>` +
        `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${params.color}'></span>` +
        `${params.name}：${params.value}单  ${params.percent}%`
      )
    },
  },
  legend: {
    top: '5%',
    left: 'center',
    top: 'bottom',
  },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: {
        show: false,
        position: 'center',
      },
      // emphasis: {
      //   label: {
      //     show: true,
      //     fontSize: 40,
      //     fontWeight: 'bold'
      //   }
      // },
      labelLine: {
        show: false,
      },
      data: [],
    },
  ],
}

export const barOption = {
  xAxis: {
    type: 'category',
    data: ['维修单', '巡检单'],
  },
  yAxis: {
    type: 'value',
  },
  tooltip: {
    trigger: 'axis',
  },
  series: [
    {
      data: [],
      type: 'bar',
    },
  ],
}

export const lineOption = {
  xAxis: {
    type: 'category',
    data: [],
  },
  tooltip: {
    trigger: 'axis',
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      data: [],
      type: 'line',
      smooth: true,
    },
  ],
}
