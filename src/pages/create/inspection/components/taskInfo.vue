<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="任务名称"
      required
      :content="taskName"
      @onClick="onShowPicker"
      placeholder="请选择任务名称"
      :showLine="taskName !== ''"
    ></LabelCell>
    <LabelCell v-if="taskName" title="巡检周期" :placeholder="cycle" :disabled="true"></LabelCell>
    <LabelCell
      v-if="taskName"
      title="巡检起止日期"
      :placeholder="startEndDate"
      :showLine="false"
      :disabled="true"
    ></LabelCell>
    <uv-picker
      ref="picker"
      :columns="pickerList"
      @confirm="pickerConfirm"
      confirmColor="#0366FF"
    ></uv-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, ref } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
import { httpPost } from '@/utils/http'
import { timeFormat } from '@/utils/index'
export default defineComponent({
  name: 'TaskInfo',
  components: { LabelCell },
  props: {
    siteOrgId: {
      type: String,
      default: () => {
        return ''
      },
    },
  },
  emits: ['taskChange'],
  setup(props, { emit }) {
    const picker = ref(null)
    const planList = reactive([])
    const pickerList = reactive([])
    const taskName = ref('')
    const cycle = ref('')
    const startEndDate = ref('')

    watch(
      () => props.siteOrgId,
      (val) => {
        getMaintainPlanList()
        taskName.value = ''
        cycle.value = ''
        startEndDate.value = ''
        emit('taskChange', {})
      },
    )

    function onShowPicker() {
      if (props.siteOrgId === '') {
        uni.showToast({ title: '请选择服务站网点', icon: 'none' })
        return
      }
      if (planList.length === 0) {
        uni.showToast({ title: '该服务站网点下暂无任务', icon: 'none' })
        return
      }
      picker.value?.open?.()
    }

    function pickerConfirm(obj) {
      const indexs = obj.indexs || []
      if (indexs.length > 0) {
        const index = indexs[0]
        const item = planList[index]
        taskName.value = item.taskName || ''
        cycle.value = item.cycle || ''
        const startTime = timeFormat(item.startTime, 'YYYY-MM-DD')
        const endTime = timeFormat(item.endTime, 'YYYY-MM-DD')
        startEndDate.value = `${startTime} ~ ${endTime}`
        emit('taskChange', item)
      }
    }
    const getMaintainPlanList = async () => {
      try {
        const res = await httpPost('/drsp_elf/maintain/plan/list', {
          includeChildAll: false,
          providerId: props.siteOrgId,
          status: 1,
        })
        if (res?.code !== 0) {
          return
        }
        const list = (res?.data as any)?.result || []
        planList.length = 0
        pickerList.length = 0
        planList.push(...list)
        const taskList = []
        planList.forEach((item) => {
          taskList.push(item.taskName)
        })
        pickerList.push(taskList)
      } catch (error) {}
    }
    return { picker, pickerList, taskName, cycle, startEndDate, onShowPicker, pickerConfirm }
  },
})
</script>

<style></style>
