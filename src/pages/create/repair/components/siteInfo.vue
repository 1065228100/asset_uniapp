<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="服务站点"
      required
      placeholder="请选择服务站点"
      :content="siteName"
      :showLine="ownerUserName !== ''"
      @onClick="onShowOrg"
    ></LabelCell>
    <LabelCell
      v-if="ownerUserName"
      title="站点负责人"
      :placeholder="ownerUserName"
      :showLine="false"
      :disabled="true"
    ></LabelCell>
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
import { defineComponent } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'
import { getProviderChildTree } from '@/service/app/store'
export default defineComponent({
  name: 'SiteInfo',
  components: {
    LabelCell,
    OrgPopup,
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const isShowPopup = ref(false)
    const treeData = ref<any[]>([]) // 树选择树的数据
    const selectOrgId = ref<string>('') // 选中的组织id
    const siteName = ref<string>('')
    const ownerUserName = ref('')
    const ownerUserTel = ref('')
    function onShowOrg() {
      isShowPopup.value = true
    }

    function onSelectOrg(data: any) {
      selectOrgId.value = data.id
      siteName.value = data.name
      ownerUserName.value = data.adminName
      ownerUserTel.value = data.adminContactTel
      emit('dataChange', {
        providerId: selectOrgId.value,
        ownerUserName: ownerUserName.value,
        ownerUserTel: ownerUserTel.value,
      })
    }

    async function getProviderChildTreeData() {
      const res = await getProviderChildTree({})
      if (res?.code !== 0) {
        return
      }
      const data = res?.data || {}
      treeData.value = data.result || []
    }
    onMounted(async () => {
      getProviderChildTreeData()
    })
    return { siteName, ownerUserName, isShowPopup, treeData, selectOrgId, onShowOrg, onSelectOrg }
  },
})
</script>

<style lang="scss" scoped></style>
