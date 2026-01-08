<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="报修网点"
      required
      placeholder="请选择报修网点"
      :content="orgName"
      @onClick="onShowOrg"
    />
    <InputCell
      title="报修人"
      required
      v-model:content="contact"
      @inputChange="contactChange"
    ></InputCell>
    <InputCell
      title="报修电话"
      required
      v-model:content="contactTel"
      @inputChange="contactTelChange"
    ></InputCell>
    <areaLabelCell
      title="工作地址"
      required
      :preventPopup="selectOrgId === ''"
      :defaultValue="defaultValue"
      preventMsg="请选择网点名称"
      @dataChange="areaChange"
    ></areaLabelCell>
    <MapInputCell
      v-model:content="detailAddress"
      :showLine="false"
      @inputChange="detailAddressChange"
    ></MapInputCell>
    <OrgPopup
      :show="isShowPopup"
      :dataList="treeData"
      :org-id="selectOrgId"
      disabledFiled="disable"
      @onConfirm="onSelectOrg"
      @alertClose="isShowPopup = false"
    ></OrgPopup>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
import InputCell from '@/components/cell/inputCell.vue'
import areaLabelCell from '@/components/cell/areaLabelCell.vue'
import MapInputCell from '@/components/cell/mapInputCell.vue'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'
import { getProviderMyOrderTree } from '@/service/app/store'
export default defineComponent({
  name: 'BranchInfo',
  components: { LabelCell, InputCell, areaLabelCell, MapInputCell, OrgPopup },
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
    const detailAddress = ref('')
    const pointInfo = ref({})

    const defaultValue = reactive([6, 69, 610])
    function onShowOrg() {
      isShowPopup.value = true
    }
    function onSelectOrg(data: any) {
      selectOrgId.value = data.id
      orgName.value = data.name || ''
      contact.value = data.contact || ''
      contactTel.value = data.contactTel || ''
      const str = data.address || ''
      const arr = str.split('$')
      if (arr.length > 0) {
        detailAddress.value = arr[arr.length - 1]
      }
      defaultValue[0] = data.province
      defaultValue[1] = data.city
      defaultValue[2] = data.area

      dataChange()
    }

    function areaChange(obj) {
      branchAddress.value = obj.branchAddress
      defaultValue[0] = obj.province
      defaultValue[1] = obj.city
      defaultValue[2] = obj.area
      dataChange()
    }

    function contactChange() {
      dataChange()
    }

    function contactTelChange() {
      dataChange()
    }
    function detailAddressChange() {
      dataChange()
    }
    function dataChange() {
      emit('dataChange', {
        customerId: selectOrgId.value,
        contact: contact.value,
        contactTel: contactTel.value,
        province: defaultValue[0],
        city: defaultValue[1],
        area: defaultValue[2],
        branchAddress: branchAddress.value,
        detailAddress: detailAddress.value,
        pointInfo: pointInfo.value,
      })
    }
    onMounted(async () => {
      try {
        const res = await getProviderMyOrderTree({ params: { includeChildAll: true } })
        if (res?.code !== 0) {
          return
        }
        const data = res?.data || {}
        treeData.value = data.result || []
      } catch (e) {
        uni.showToast({ title: '网络异常', icon: 'none' })
      }
    })
    return {
      selectOrgId,
      orgName,
      contact,
      contactTel,
      isShowPopup,
      treeData,
      detailAddress,
      defaultValue,
      onShowOrg,
      onSelectOrg,
      contactChange,
      contactTelChange,
      areaChange,
      detailAddressChange,
    }
  },
})
</script>

<style></style>
