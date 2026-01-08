<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell
      title="服务站点"
      required
      :content="siteName"
      @onClick="onShowOrg"
      placeholder="请选择服务网点"
      :showLine="adminName !== ''"
    ></LabelCell>
    <LabelCell
      v-if="adminName"
      title="站点负责人"
      :placeholder="adminName"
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
import { defineComponent, ref, onMounted } from 'vue'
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
    const adminName = ref('')

    function onShowOrg() {
      isShowPopup.value = true
    }

    function onSelectOrg(data: any): void {
      selectOrgId.value = data.id
      siteName.value = data.name
      adminName.value = data.adminName
      emit('dataChange', data)
    }
    onMounted(async () => {
      try {
        const res = await getProviderChildTree({})
        if (res?.code !== 0) {
          return
        }
        const resObj = res.data || {}
        treeData.value = resObj.result || []
      } catch (e) {
        uni.showToast({ title: '网络异常', icon: 'none' })
      }
    })
    return { isShowPopup, treeData, siteName, adminName, selectOrgId, onShowOrg, onSelectOrg }
  },
})
</script>

<style></style>
