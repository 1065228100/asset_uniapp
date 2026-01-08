<template>
  <view class="flex flex-col w-full shrink-0">
    <view class="flex flex-row w-full h-[88rpx] shrink-0 items-center">
      <image class="w-[48rpx] h-[48rpx] shrink-0 mr-[16rpx]" :src="siteName" mode="aspectFill" />
      <view class="flex-1 flex flex-row items-center active:opacity-70" @click="onClick">
        <text class="truncate text-[#333333] text-[30rpx] font-bold">{{ orgName }}</text>
        <view class="i-ic-twotone-arrow-drop-down text-[#000000] w-[46rpx] h-[46rpx]"></view>
      </view>
      <text class="text-[#708193] text-[26rpx] shrink-0 mr-[16rpx]">包含辖内</text>
      <uv-switch v-model="switchModel" size="32rpx" @change="onChange" />
    </view>
    <view v-if="$props.showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF] shrink-0"></view>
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
import { defineComponent, watch, onMounted, ref, nextTick } from 'vue'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'
import { useUserStore } from '@/store/user'
import { getProviderChildTree } from '@/service/app/store'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'OrgSelect',
  components: { OrgPopup },
  props: {
    includeChildAll: { type: Boolean, default: true },
    showLine: { type: Boolean, default: true },
  },
  emits: ['dataChange', 'initCallBackOrgInfo'],
  setup(props, { emit }) {
    const siteName = Icons.orderIcons.siteName

    const switchModel = ref(true)
    const orgName = ref('')
    const treeData = ref<any[]>([]) // 树选择树的数据
    const selectOrgId = ref<string>('') // 选中的组织id
    const isShowPopup = ref(false)

    // 初始化用户信息
    let userStore: any = null
    let orgId = ''

    const initUserInfo = () => {
      userStore = useUserStore()
      orgName.value = userStore?.userInfo?.orgName || ''
      orgId = userStore?.userInfo?.orgId || ''
      selectOrgId.value = orgId
    }

    watch(
      () => props.includeChildAll,
      (val) => {
        switchModel.value = val
      },
    )

    function onClick() {
      isShowPopup.value = true
    }
    const onChange = () => {
      dataChange(true)
    }

    function onSelectOrg(data, isConfirm) {
      selectOrgId.value = data.id
      orgName.value = data.name
      dataChange(isConfirm)
    }
    function dataChange(isConfirm) {
      emit(
        'dataChange',
        { orgId: selectOrgId.value, includeChildAll: switchModel.value },
        isConfirm,
      )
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
      // 在组件挂载后初始化用户信息
      initUserInfo()

      nextTick(() => {
        emit('initCallBackOrgInfo', userStore?.userInfo || {})
      })
      getProviderChildTreeData()
    })
    return {
      siteName,
      switchModel,
      orgName,
      isShowPopup,
      treeData,
      selectOrgId,
      onClick,
      onChange,
      onSelectOrg,
    }
  },
})
</script>

<style lang="scss" scoped></style>
