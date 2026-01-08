<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="bg-[#f4f7fc] flex flex-col w-full h-full">
    <!-- 固定部分 -->
    <view class="flex-none">
      <view class="bg-[#fff] border-1 border-solid border-[#fff] flex flex-col">
        <uv-search
          v-model="searchText"
          shape="round"
          :showAction="true"
          placeholder="请输入网点名称/工单号搜索"
          @search="onRefresh()"
          @clear="onRefresh()"
          @custom="onRefresh()"
          :customStyle="{
            padding: '0 24rpx',
            fontSize: '26rpx',
          }"
        />

        <!-- 机构树 -->
        <TreeSelect @onChange="onChangeIncludeChildAll" @onSelectOrg="onSelectOrg" />
      </view>

      <view class="flex justify-between items-center p-24rpx bg-[#f4f7fc]">
        <view class="text-[#1e293b] text-[32rpx] font-medium">工单列表</view>
        <uv-checkbox-group
          v-model="checkTimeoutValue"
          @change="onlyTimeoutChange"
          :customStyle="{ flex: 'initial' }"
        >
          <uv-checkbox
            shape="square"
            name="timeout"
            label="仅超时"
            labelSize="32rpx"
            labelColor="#64748b"
          ></uv-checkbox>
        </uv-checkbox-group>
      </view>
    </view>

    <!-- 可滚动部分 -->
    <view class="flex-1 overflow-hidden bg-[#f4f7fc]">
      <ScrollView
        class="w-full h-full"
        :data="orderList"
        :loadStatus="loadMoreStatus"
        :hasMore="!loadFinished"
        height="100%"
        :emptyText="'暂无工单数据'"
        :isFirstLoading="isFirstLoading"
        @loadMore="onLoadMore"
        @refresh="onRefresh"
        ref="scrollViewRef"
      >
        <template #default>
          <view v-for="(item, index) in orderList" :key="item.orderNo || item.id || index">
            <OrderItem from="allOrder" :list="[item]" type="repair"></OrderItem>
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- <bottomBtn label="返回" @click="navigateBack()" /> -->
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import OrderItem from './components/orderItem.vue'
import ScrollView from '@/components/scrollView/index.vue'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { btnConfigList as _btnConfigList } from './components/formdesc.js'
import { useUserStore } from '@/store/user'

// 用户store实例
const userStore = useUserStore()

// 响应式数据
const searchText = ref('')
const orderList = ref<any[]>([])
const repairOrgTree = ref<any[]>([])
const scrollViewRef = ref<any>(null)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('loadmore')
const loadFinished = ref(false)
const isFirstLoading = ref(true) // 添加首次加载状态
const checkTimeoutValue = ref<string[]>([]) // 添加复选框组的数据绑定
const title = ref('工单列表')

// 参数配置和类型定义
interface OrderParams {
  pageNo: number
  pageSize: number
  status: string
  customerName: string
  includeChildAll: boolean
  queryType: number
  responseStatus: string
  providerId: string
  beginTime: string
  endTime: string
  orderNo: any
  engineerQueryFlag?: any
  extStatusSet?: string[]
  [key: string]: any // 允许添加其他属性
}

// 参数配置
const params = reactive<OrderParams>({
  pageNo: 1,
  pageSize: 10,
  status: '',
  customerName: '',
  includeChildAll: true,
  queryType: 3,
  responseStatus: '',
  providerId: '',
  beginTime: '',
  endTime: '',
  orderNo: null,
})

// 路由参数
const routeParams = ref<any>({})

// 计算属性
const status = computed(() => {
  return routeParams.value.status || ''
})

const extStatus = computed(() => {
  return routeParams.value.extStatus || ''
})

// 按钮配置列表
const btnConfigList = reactive([..._btnConfigList, { status: 'READY_CONFIRM', title: '待确认' }])

// 监听params.responseStatus的变化，同步更新复选框状态
watch(
  () => params.responseStatus,
  (newVal) => {
    checkTimeoutValue.value = newVal === '1' ? ['timeout'] : []
  },
  { immediate: true }, // 立即执行一次，确保初始状态正确
)

// 方法
// 超时改变事件
const onlyTimeoutChange = () => {
  // 根据复选框是否选中来设置responseStatus值
  params.responseStatus = checkTimeoutValue.value.includes('timeout') ? '1' : ''
  onRefresh()
}

// 刷新列表
const onRefresh = async () => {
  params.pageNo = 1
  loadMoreStatus.value = 'loading'
  await getOrderList()
  loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
  if (scrollViewRef.value) {
    scrollViewRef.value.finishRefresh()
  }
}

// 加载更多
const onLoadMore = async () => {
  if (loadFinished.value) return
  loadMoreStatus.value = 'loading'
  params.pageNo++
  await getOrderList()
  loadMoreStatus.value = loadFinished.value ? 'nomore' : 'loadmore'
}

// 获取工单列表
const getOrderList = async () => {
  try {
    const paramsCopy = { ...params }
    if (searchText.value.includes('XJ') && searchText.value.length === 14) {
      paramsCopy.orderNo = searchText.value
      paramsCopy.customerName = null
    } else {
      paramsCopy.orderNo = null
      paramsCopy.customerName = searchText.value
    }

    let res
    if (status.value === 'SNATCH') {
      // 抢单池列表
      delete paramsCopy.status
      // 使用httpPost替代原来的API调用
      res = await httpPost('/drsp_elf/aggregate/ready_accept/list', paramsCopy)
    } else if (status.value === 'ASSIST') {
      // 待协助列表
      delete paramsCopy.status
      res = await httpPost('/drsp_elf/engineer/assist/list', paramsCopy)
    } else {
      res = await httpPost('/drsp_elf/inspect/order/page', paramsCopy)
    }

    const { result, total } = res.data

    const resultOrderList = result || []
    resultOrderList.forEach((v: any) => {
      v.startTimeDesc = timeFormat(v.startTime, 'YYYY-MM-DD')
      v.endTimeDesc = timeFormat(v.endTime, 'YYYY-MM-DD')
    })

    orderList.value =
      params.pageNo === 1 ? resultOrderList : [...orderList.value, ...resultOrderList]
    loadFinished.value = orderList.value.length >= total

    // 首次加载完成后，设置 isFirstLoading 为 false
    if (isFirstLoading.value) {
      isFirstLoading.value = false
    }
  } catch (error) {
    console.error('获取工单列表失败', error)
    loadFinished.value = true
    isFirstLoading.value = false
  } finally {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 获取工单维度的数量
const getOrderStat = async () => {
  try {
    let res
    if (status.value === 'SNATCH') {
      // 抢单池列表
      res = await httpPost('/drsp_elf/aggregate/order_stat', { ...params, countType: 2 })
    } else if (status.value === 'ASSIST') {
      // 待协助列表
      res = await httpPost('/drsp_elf/engineer/assist/count', params)
    } else {
      res = await httpPost('/drsp_elf/aggregate/order_stat', params)
    }
  } catch (error) {
    console.error('获取工单统计失败', error)
  }
}

// 获取服务站列表
const queryOrgTree = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree', { source: 'all' })
    const orgTree = data.result || []
    if (orgTree.length > 0) {
      params.providerId = orgTree[0].id
    }
    repairOrgTree.value = JSON.parse(JSON.stringify(orgTree))
  } catch (error) {
    console.error('获取服务站列表失败', error)
  }
}

// 点击选择包含辖内
const onChangeIncludeChildAll = (value: boolean) => {
  params.pageNo = 1
  params.includeChildAll = value
  onRefresh()
}

// 选择机构确定按钮
const onSelectOrg = (data: any) => {
  params.providerId = data.id ? data.id : userStore.userInfo.orgId
  onRefresh()
}

// 筛选弹窗字段更改事件
const filterChange = (obj: any) => {
  orderList.value = []
  params.providerId = obj.orgId
  params.beginTime = obj.beginTime
  params.endTime = obj.endTime
  params.includeChildAll = obj.includeChildAll
  onRefresh()
}

// 用于页面返回
const navigateBack = () => {
  uni.navigateBack({
    delta: 1,
    fail: () => {
      // 如果没有可返回的页面，则跳转到首页
      uni.switchTab({
        url: '/pages/order/index',
      })
    },
  })
}

// 生命周期钩子
onLoad((options: any) => {
  // 保存路由参数
  routeParams.value = options || {}

  // 处理extStatus
  if (extStatus.value) {
    params.extStatusSet = ['READY_REVISE', 'REJECTED']
  }

  // 重写title
  const _arr = btnConfigList.find((v) => v.status === status.value)
  title.value = _arr ? _arr.title : '工单列表'

  // 设置导航栏标题
  uni.setNavigationBarTitle({
    title: title.value,
  })

  // 设置工程师查询标志
  params.engineerQueryFlag = options.engineerQueryFlag || null

  // 初始化数据
  if (status.value) {
    params.status = extStatus.value ? '' : status.value
    queryOrgTree().then(() => {
      onRefresh()
    })
  } else {
    uni.showToast({
      title: '状态异常',
      icon: 'none',
      duration: 1000,
      success: () => {
        setTimeout(() => {
          uni.switchTab({
            url: '/pages/order/index',
          })
        }, 1000)
      },
    })
  }
})

// 页面显示时刷新数据（从详情页面返回时会触发）
onShow(() => {
  // 只有在页面已经加载完成后才刷新数据，避免首次加载时重复请求
  if (orderList.value.length > 0) {
    console.log('页面显示，刷新巡检工单列表数据')
    onRefresh()
  }
})

// 页面搬运完成说明：
// 1. 已完整搬运原页面 ban/drsp-wechat/src/views/apply/inspectionOrder/order/list.vue 的所有功能
// 2. 样式布局与参考页面 ban/AssetManageUniApp/src/pages-order/eventOrder/list.vue 保持一致
// 3. 接口调用已适配为 httpGet/httpPost 方式
// 4. 组件引用已适配为新项目结构
// 5. 生命周期和数据处理逻辑已完整搬运
// 6. 样式单位已统一使用rpx
</script>

<style lang="scss">
.vaList-notList :deep(.van-list__finished-text) {
  display: none;
}
</style>
