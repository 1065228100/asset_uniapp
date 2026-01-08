<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="服务场景"
      required
      placeholder="请选择服务场景"
      :content="sceneObj.sceneName"
      @onClick="onShowScene"
    ></LabelCell>
    <LabelCell
      title="设备类型"
      required
      placeholder="请选择设备类型"
      :content="deviceTypObj.deviceTypeName"
      @onClick="onShowDeviceType"
    ></LabelCell>
    <LabelCell
      title="故障类型"
      required
      placeholder="请选择故障类型"
      :content="faultTypeObj.faultTypeName"
      @onClick="onShowFaultType"
    ></LabelCell>
    <InputCell
      title="设备名称"
      v-model:content="deviceAliasName"
      @inputChange="deviceAliasNameChange"
    ></InputCell>
    <TextareaCell
      title="故障描述"
      v-model:content="description"
      @inputChange="descriptionChange"
    ></TextareaCell>
    <PicturesAddCell title="故障图片" @dataChange="faultImgChange"></PicturesAddCell>
    <CheckBoxCell
      title="优先级"
      :checkBoxList="checkBoxList"
      @dataChange="priorityLevelChange"
    ></CheckBoxCell>
    <DateTimePickerCell
      title="预约上门时间"
      :showLine="false"
      @dataChange="timeChange"
    ></DateTimePickerCell>
    <uv-picker
      ref="pickerScene"
      :columns="sceneList"
      keyName="sceneName"
      @confirm="pickerSceneConfirm"
      confirmColor="#0366FF"
    ></uv-picker>
    <uv-picker
      ref="pickerDeviceType"
      :columns="deviceTypeList"
      keyName="name"
      @confirm="pickerDeviceTypeConfirm"
      confirmColor="#0366FF"
    ></uv-picker>
    <uv-picker
      ref="pickerFaultType"
      :columns="faultTypeList"
      keyName="name"
      @confirm="pickerFaultTypeConfirm"
      confirmColor="#0366FF"
    ></uv-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, watch } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
import InputCell from '@/components/cell/inputCell.vue'
import TextareaCell from '@/components/cell/textareaCell.vue'
import PicturesAddCell from '@/components/cell/picturesAddCell.vue'
import CheckBoxCell from '@/components/cell/checkBoxCell.vue'
import DateTimePickerCell from '@/components/cell/dateTimePickerCell.vue'
import { httpPost } from '@/utils/http'

export default defineComponent({
  name: 'OderInfo',
  components: {
    LabelCell,
    InputCell,
    TextareaCell,
    PicturesAddCell,
    CheckBoxCell,
    DateTimePickerCell,
  },
  props: {
    customerId: { type: String, default: '' },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const pickerScene = ref(null)
    const pickerDeviceType = ref(null)
    const pickerFaultType = ref(null)
    const sceneObj = reactive({ sceneId: '', sceneName: '' })
    const deviceTypObj = reactive({ deviceTypeId: '', deviceTypeName: '' })
    const faultTypeObj = reactive({ faultTypeId: '', faultTypeName: '' })

    const deviceAliasName = ref('')
    const description = ref('')
    const priorityLevel = ref('NORMAL')
    const faultImgList = reactive([])
    const visitTime = ref('')

    const sceneList = reactive([[]])
    const deviceTypeList = reactive([[]])
    const faultTypeList = reactive([[]])

    watch(
      () => props.customerId,
      (val) => {
        restData()
      },
    )
    const checkBoxList = [
      { name: '一般', value: 'NORMAL', checked: true },
      { name: '重要', value: 'HIGH', checked: false },
      { name: '紧急', value: 'URGENT', checked: false },
    ]

    function onShowScene() {
      if (props.customerId === '') {
        uni.showToast({ title: '请选择报修网点', icon: 'none' })
        return
      }
      if (sceneList.length === 0) {
        uni.showToast({ title: '该报修网点下暂无数据', icon: 'none' })
        return
      }
      pickerScene?.value.open()
    }

    function onShowDeviceType() {
      if (sceneObj.sceneId === '') {
        uni.showToast({ title: '请选择服务场景', icon: 'none' })
        return
      }
      if (deviceTypeList.length === 0) {
        uni.showToast({ title: '该服务场景下暂无设备类型', icon: 'none' })
        return
      }
      pickerDeviceType?.value.open()
    }

    function onShowFaultType() {
      if (deviceTypObj.deviceTypeId === '') {
        uni.showToast({ title: '请选择设备类型', icon: 'none' })
        return
      }
      if (faultTypeList.length === 0) {
        uni.showToast({ title: '该设备类型下暂无故障类型', icon: 'none' })
        return
      }
      pickerFaultType?.value.open()
    }

    function pickerSceneConfirm(obj) {
      const list = obj.value || []
      if (list.length > 0) {
        const item = list[0]
        let isGetDeviceTypeList = false
        if (sceneObj.sceneId !== item.sceneId) {
          isGetDeviceTypeList = true
        }
        sceneObj.sceneName = item.sceneName
        sceneObj.sceneId = item.id
        if (isGetDeviceTypeList) {
          deviceTypObj.deviceTypeId = ''
          deviceTypObj.deviceTypeName = ''
          faultTypeObj.faultTypeId = ''
          faultTypeObj.faultTypeName = ''
          dataChange()
          getDeviceTypeList()
        }
      }
    }

    function pickerDeviceTypeConfirm(obj) {
      const list = obj.value || []
      if (list.length > 0) {
        const item = list[0]
        let isGetFaultTypeList = false
        if (deviceTypObj.deviceTypeId !== item.id) {
          isGetFaultTypeList = true
        }
        deviceTypObj.deviceTypeName = item.name
        deviceTypObj.deviceTypeId = item.id
        if (isGetFaultTypeList) {
          faultTypeObj.faultTypeId = ''
          faultTypeObj.faultTypeName = ''
          dataChange()
          getFaultTypeList()
        }
      }
    }

    function pickerFaultTypeConfirm(obj) {
      const list = obj.value || []
      if (list.length > 0) {
        const item = list[0]
        faultTypeObj.faultTypeName = item.name
        faultTypeObj.faultTypeId = item.id
        dataChange()
      }
    }

    function deviceAliasNameChange() {
      dataChange()
    }
    function faultImgChange(list) {
      faultImgList.values = list
      dataChange()
    }
    function priorityLevelChange(obj) {
      priorityLevel.value = obj.value
      dataChange()
    }

    function descriptionChange() {
      dataChange()
    }

    function timeChange(obj) {
      visitTime.value = obj.dateTime
      dataChange()
    }

    function restData() {
      sceneObj.sceneId = ''
      sceneObj.sceneName = ''
      deviceTypObj.deviceTypeId = ''
      deviceTypObj.deviceTypeName = ''
      faultTypeObj.faultTypeId = ''
      faultTypeObj.faultTypeName = ''
      serviceSceneListByProvider()
    }
    function dataChange() {
      emit('dataChange', {
        sceneId: sceneObj.sceneId,
        deviceTypeId: deviceTypObj.deviceTypeId,
        faultTypeId: faultTypeObj.faultTypeId,
        deviceAliasName: deviceAliasName.value,
        description: description.value,
        faultImgList,
        priorityLevel: priorityLevel.value,
        visitTime: visitTime.value + ':00',
      })
    }

    async function serviceSceneListByProvider() {
      const res = await httpPost('/drsp_elf/serviceScene/list/by/provider', {
        orgId: props.customerId,
      })
      if (res?.code !== 0) {
        return
      }
      sceneList.length = 0
      const list = (res?.data as any) || []
      if (list.length === 1) {
        const item = list[0]
        sceneObj.sceneName = item.sceneName
        sceneObj.sceneId = item.id
        dataChange()
        getDeviceTypeList()
      }
      sceneList.push([...list])
    }

    async function getDeviceTypeList() {
      const res = await httpPost('/drsp_elf/serviceScene/content/list', {
        sceneId: sceneObj.sceneId,
        type: 1,
      })
      if (res?.code !== 0) {
        return
      }
      const list = (res?.data as any) || []
      if (list.length === 1) {
        const item = list[0]
        deviceTypObj.deviceTypeName = item.name
        deviceTypObj.deviceTypeId = item.id
        dataChange()
        getFaultTypeList()
      }
      deviceTypeList.length = 0
      deviceTypeList.push([...list])
    }

    async function getFaultTypeList() {
      const res = await httpPost('/drsp_elf/serviceScene/content/list', {
        sceneId: sceneObj.sceneId,
        pid: deviceTypObj.deviceTypeId,
        type: 2,
      })
      if (res?.code !== 0) {
        return
      }
      const list = (res?.data as any) || []
      if (list.length === 1) {
        const item = list[0]
        faultTypeObj.faultTypeName = item.name
        faultTypeObj.faultTypeId = item.id
        dataChange()
      }
      faultTypeList.length = 0
      faultTypeList.push([...list])
    }

    return {
      pickerScene,
      pickerDeviceType,
      pickerFaultType,
      sceneList,
      deviceTypeList,
      faultTypeList,
      checkBoxList,
      sceneObj,
      deviceTypObj,
      faultTypeObj,
      deviceAliasName,
      description,
      onShowScene,
      onShowDeviceType,
      onShowFaultType,
      pickerSceneConfirm,
      pickerDeviceTypeConfirm,
      pickerFaultTypeConfirm,
      deviceAliasNameChange,
      priorityLevelChange,
      faultImgChange,
      descriptionChange,
      timeChange,
    }
  },
})
</script>

<style></style>
