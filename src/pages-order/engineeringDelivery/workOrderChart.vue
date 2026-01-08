<!--
 * @Descripttion: 全部工程-工程详情-工单占比图
 * @Author: hehua
 * @Date: 2024-07-11 16:42:07
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 13:58:58
-->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单占比',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>
<template>
  <view class="workOrderChart">
    <view style="width: 95%; height: 750rpx">
      <qiun-data-charts v-if="isLoad === 'TRUE'" type="pie" :chartData="chartData" />
      <uv-empty v-if="isLoad === 'FALSE'" text="暂无工单占比信息" />
    </view>
    <BottomBtn label="返回" @click="goBack" />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpPost } from '@/utils/http'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 响应式数据
const chartData = ref({})
const isLoad = ref('') // 'TRUE' | 'FALSE'
const orderNo = ref('')

// 获取路由参数
onLoad((options) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = currentPage?.options || {}
  orderNo.value = routeOptions.orderNo || options?.orderNo || ''

  if (orderNo.value) {
    getEngineerList()
  } else {
    isLoad.value = 'FALSE'
  }
})

// 获取工程师工单占比数据
const getEngineerList = async () => {
  try {
    uni.showLoading({ title: '工单占比信息获取中...', mask: true })

    const res = await httpPost('/drsp_elf/engineering/project/engineer/list', {
      orderNo: orderNo.value,
    })

    if (res.code === 0) {
      const engineerList = res.data?.result || []
      const orderTotalNum = engineerList.reduce((sumData, key) => {
        return sumData + (key.orderNum || 0)
      }, 0)

      // 处理数据格式，转换为uCharts需要的格式
      const chartDataList = engineerList.map((v) => {
        return {
          name: v.name || '未知',
          value: v.orderNum || 0,
          orderTotalNum,
        }
      })

      isLoad.value = engineerList && engineerList.length ? 'TRUE' : 'FALSE'

      if (isLoad.value === 'TRUE') {
        chartData.value = {
          series: [
            {
              data: chartDataList,
            },
          ],
        }
      }
    } else {
      isLoad.value = 'FALSE'
      uni.showToast({ title: res.msg || '获取数据失败', icon: 'none' })
    }
  } catch (error) {
    console.error('获取工单占比数据失败:', error)
    isLoad.value = 'FALSE'
    uni.showToast({ title: '网络错误，请稍后重试', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.workOrderChart {
  background-color: #fff;
  margin: 32rpx;
  box-sizing: border-box;
  padding: 0;
  font-family: PingFangSC-Medium;
  min-height: 100vh;
}
</style>
