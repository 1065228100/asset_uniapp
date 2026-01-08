<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建巡检工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<template>
  <view class="flex flex-col w-full h-full overflow-hidden">
    <scroll-view class="flex flex-1 w-full" enable-flex scroll-y>
      <view class="flex flex-col w-full p-[30rpx_30rpx_0_30rpx] box-border">
        <UsualCard title="站点信息">
          <siteInfo @dataChange="siteInfoChange"></siteInfo>
        </UsualCard>
        <UsualCard title="任务信息">
          <taskInfo :siteOrgId="siteOrgId" @taskChange="taskChange"></taskInfo>
        </UsualCard>
        <UsualCard title="项目信息">
          <projectInfo :dataObj="taskObj"></projectInfo>
        </UsualCard>
        <UsualCard class="mb-[30rpx]" title="网点信息">
          <branchInfo
            :maintainPlanId="params.maintainPlanId"
            @dataChange="branchInfoChange"
          ></branchInfo>
        </UsualCard>
      </view>
    </scroll-view>
    <BottomButton title="提交" @click="handleClick"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { reactive } from 'vue'
import UsualCard from '@/components/card/usualCard.vue'
import siteInfo from './components/siteInfo.vue'
import taskInfo from './components/taskInfo.vue'
import projectInfo from './components/projectInfo.vue'
import branchInfo from './components/branchInfo.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { httpPost } from '@/utils/http'

const siteOrgId = ref('')

const params = reactive({
  customerIds: [],
  maintainPlanId: '',
  pointInfo: {},
  address: '',
})

const taskObj = ref({})

const siteInfoChange = (obj) => {
  siteOrgId.value = obj.id
}

const taskChange = (obj) => {
  taskObj.value = obj
  params.maintainPlanId = obj.id
}

const branchInfoChange = (obj) => {
  params.customerIds = [obj.customerId]
  params.address = obj.branchAddress + obj.detailedAddress
}
async function handleClick() {
  if (siteOrgId.value === '') {
    uni.showToast({ title: '请选择服务站网点', icon: 'none' })
    return
  }
  if (params.maintainPlanId === '') {
    uni.showToast({ title: '请选择任务名称', icon: 'none' })
    return
  }
  uni.showLoading({
    title: '正在加载...',
    mask: true,
    complete: () => {
      networking()
    },
  })
}
async function networking() {
  try {
    const res = await httpPost('/drsp_elf/inspect/order/create', params)
    if (res?.code === 0) {
      uni.hideLoading()
      uni.showToast({ title: '巡检单提交成功', icon: 'none' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1400)
      return
    }
    uni.showToast({ title: '巡检单提交失败', icon: 'none' })
  } catch (error) {
  } finally {
    uni.hideLoading()
  }
}
</script>

<style lang="scss"></style>
