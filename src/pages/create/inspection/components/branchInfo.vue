<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="项目名称"
      required
      :content="orgName"
      placeholder="请选择网点名称"
      @onClick="onShowOrg"
    ></LabelCell>
    <LabelCell title="负责人" :placeholder="contact" :disabled="true"></LabelCell>
    <LabelCell title="负责人" :placeholder="contactTel" :disabled="true"></LabelCell>
    <areaLabelCell
      title="网点地址"
      required
      :defaultValue="defaultValue"
      :preventPopup="selectOrgId === ''"
      preventMsg="请选择网点名称"
      @dataChange="areaChange"
    ></areaLabelCell>

    <MapInputCell v-model:content="detailedAddress" :showLine="false"></MapInputCell>
    <OrgPopup
      :show="isShowPopup"
      :dataList="treeData"
      :org-id="selectOrgId"
      @onConfirm="onSelectOrg"
      @alertClose="isShowPopup = false"
    ></OrgPopup>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, onMounted, computed } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
import areaLabelCell from '@/components/cell/areaLabelCell.vue'
import MapInputCell from '@/components/cell/mapInputCell.vue'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'
import { httpGet } from '@/utils/http'
export default defineComponent({
  name: 'BranchInfo',
  components: { LabelCell, OrgPopup, areaLabelCell, MapInputCell },
  props: {
    maintainPlanId: {
      type: String,
      default: () => {
        return ''
      },
    },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const isShowPopup = ref(false)
    const treeData = ref<any[]>([]) // 树选择树的数据
    const selectOrgId = ref<string>('') // 选中的组织id

    const orgName = ref('')
    const contact = ref('')
    const contactTel = ref('')
    const branchAddress = ref('')
    const detailedAddress = ref('')

    const defaultValue = reactive([6, 69, 610])

    watch(
      () => props.maintainPlanId,
      (val) => {
        if (val !== '') {
          getCustomerRangeTree()
        }
        orgName.value = ''
        contact.value = ''
        contactTel.value = ''
        branchAddress.value = ''
        emit('dataChange', {})
      },
    )

    function onShowOrg() {
      if (props.maintainPlanId === '') {
        uni.showToast({ title: '请选择任务名称', icon: 'none' })
        return
      }
      isShowPopup.value = true
    }

    function onSelectOrg(data: any): void {
      selectOrgId.value = data.id
      orgName.value = data.name || ''
      contact.value = data.contact || ''
      contactTel.value = data.contactTel || ''
      const str = data.address || ''
      const arr = str.split('$')
      if (arr.length > 0) {
        detailedAddress.value = arr[arr.length - 1]
      }
      defaultValue[0] = data.province
      defaultValue[1] = data.city
      defaultValue[2] = data.area
      emit('dataChange', {
        customerId: selectOrgId.value,
        contact: contact.value,
        contactTel: contactTel.value,
        province: data.province,
        city: data.city,
        area: data.area,
        branchAddress: branchAddress.value,
        detailedAddress: detailedAddress.value,
      })
    }

    function areaChange(obj) {
      branchAddress.value = obj.branchAddress
      emit('dataChange', {
        customerId: selectOrgId.value,
        contact: contact.value,
        contactTel: contactTel.value,
        province: obj.province,
        city: obj.city,
        area: obj.area,
        branchAddress: branchAddress.value,
        detailedAddress: detailedAddress.value,
      })
    }

    const getCustomerRangeTree = async () => {
      try {
        const res = await httpGet('/drsp_elf/maintain/plan/customer/tree', {
          maintainPlanId: props.maintainPlanId,
        })
        if (res?.code !== 0) {
          return
        }
        const list = (res?.data as any).result || []
        treeData.value = handleData(list)
      } catch (error) {}
    }
    function handleData(tree) {
      tree.forEach((v) => {
        if (v.syncStatus === false || v.published === true) {
          v.disabled = true
        }
        if (v.children && v.children.length) {
          handleData(v.children)
        }
      })
      return tree
    }
    return {
      orgName,
      contact,
      contactTel,
      detailedAddress,
      defaultValue,
      isShowPopup,
      treeData,
      selectOrgId,
      onShowOrg,
      onSelectOrg,
      areaChange,
    }
  },
})
</script>

<style></style>
