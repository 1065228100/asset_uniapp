<route lang="json5">
{
  style: {
    navigationBarTitleText: '备案管理',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="page-container">
    <OrgItem :dataObj="orgObj" @orgChange="orgChange"></OrgItem>
    <ItemInfos :dataObj="baseStat"></ItemInfos>
    <ListViewProvider
      v-if="!showUsers"
      :providerList="providerList"
      @onProviderItemClick="onProviderItemClick"
    ></ListViewProvider>
    <ListViewEngineer v-else :userList="userList" @onBackClick="onBackClick"></ListViewEngineer>
    <BottomBtn class="bottom-btn" label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OrgItem from '@/pages-server/filingManage/item/orgItem.vue'
import ItemInfos from '@/pages-server/filingManage/item/itemInfos.vue'
import ListViewProvider from '@/pages-server/filingManage/item/listViewProvider.vue'
import ListViewEngineer from '@/pages-server/filingManage/item/listViewEngineer.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 类型定义
interface UserInfo {
  orgId?: string
  [key: string]: any
}

interface OrgObj {
  orgId?: string
  [key: string]: any
}

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const baseStat = ref({})
const providerList = ref([])
const userList = ref([])
const showUsers = ref(false)
const orgObj = ref<OrgObj>({})
const orgId = ref('')

// 计算属性
const moduleId = computed(() => {
  const moduleId = uni.getStorageSync('moduleId')
  return moduleId || ''
})

// 初始化
onMounted(() => {
  const userInfo = getUserInfo()
  orgId.value = userInfo.orgId
  orgObj.value = userInfo
  getUserModuleAccessInfo()
})
// 方法定义
const getUserModuleAccessInfo = async () => {
  uni.showLoading({ title: '加载中...' })
  try {
    const res = await httpGet('/drsp_operation/user/module/access/info', {
      moduleId: moduleId.value,
      clientType: 'APP',
    })
    const resObj = res.data || {}
    const accessTreeList = resObj.accessTreeList || []
    if (accessTreeList.length > 0) {
      networking()
    } else {
      uni.hideLoading()
      uni.redirectTo({ url: '/pages/404/index' })
    }
    console.log(res.data)
  } catch (error) {
    uni.redirectTo({ url: '/pages/404/index' })
    uni.hideLoading()
  }
}

const networking = async (showLoading?: boolean) => {
  if (showLoading) {
    uni.showLoading({ title: '加载中...' })
  }

  try {
    providerList.value = []
    showUsers.value = false
    const params = { orgId: orgObj.value.orgId }
    const res1 = await httpGet('/drsp_elf/external_service_provider/base/stat', params)
    baseStat.value = res1.data || {}
    console.log('res1.data', res1.data)
    const res2 = await httpGet('/drsp_elf/external_service_provider/list', params)
    providerList.value = res2.data || []
    console.log('res2.data', res2.data)
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
  }
}
const orgChange = (obj: any) => {
  orgId.value = obj.id
  orgObj.value = obj || {}
  networking(true)
}

const onProviderItemClick = (obj: any) => {
  showUsers.value = true
  userList.value = []
  getExternalUserList(obj)
}

const onBackClick = () => {
  showUsers.value = false
}

const getExternalUserList = async (obj: any) => {
  uni.showLoading({ title: '加载中...' })
  const params = {
    orgId: orgObj.value.orgId,
    externalProviderId: obj.id,
    status: 'PASS',
  }
  try {
    const res = await httpPost('/drsp_elf/external_user/list', params)
    const resObj = res.data || {}
    userList.value = resObj.result || []
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
  }
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page-container {
  width: 100%;
  background-color: #f4f5f7;
  padding: 30rpx;
  box-sizing: border-box;
  margin-bottom: 144rpx; // 1.92rem * 75 = 144rpx
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
}
</style>
