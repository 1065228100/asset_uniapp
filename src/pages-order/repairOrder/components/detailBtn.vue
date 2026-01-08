<template>
  <view class="detailBtn" v-if="showPage">
    <!-- 不是待协助的正常走 -->
    <template v-if="(detail.status?.value || props.orderDetail.status) !== 'ASSIST'">
      <!-- 自定义底部按钮布局 -->
      <view class="custom-bottom-btn">
        <!-- 工具箱按钮 - 最左边 -->
        <view
          v-if="OrderStatusConfig.handles?.length"
          class="detailBtn-tool"
          @click="openToolDialog"
        >
          <image :src="`${IMG_BASE_URL}/orderDetail_tool.png`" alt="" />
          <text>工具箱</text>
        </view>

        <!-- 工单预览按钮 - 中间 -->
        <view v-if="getConfig?.label === '审核'" class="preview-button-wrapper">
          <uv-button
            type="primary"
            color="#3c9cff"
            plain
            :customStyle="{ borderRadius: '50rpx' }"
            @click="onPreview"
          >
            工单预览
          </uv-button>
        </view>

        <!-- 主要操作按钮 - 右边 -->
        <view
          :class="
            getConfig?.label === '审核'
              ? 'main-button-with-preview-wrapper'
              : 'main-button-single-wrapper'
          "
        >
          <uv-button
            type="primary"
            round
            color="#3c9cff"
            :customStyle="{ borderRadius: '50rpx' }"
            @click="handleClick"
          >
            <view class="button-content">
              <text>{{ getConfig?.label }}</text>
              <view
                v-if="['READY_TO_GO', 'READY_REACH'].includes(getConfig?.status)"
                class="location-tip"
              >
                (将开始收集您的路线定位信息)
              </view>
            </view>
          </uv-button>
        </view>
      </view>

      <orgPopup
        :show="isShowPopup"
        :orgId="selectOrgId"
        position="bottom"
        defaultTitle="选择服务站"
        @onConfirm="changeOrg"
        @alertClose="isShowPopup = false"
        :dataList="treeData"
      />
    </template>
    <!-- 待协助双按钮 -->
    <template v-if="(detail.status?.value || props.orderDetail.status) == 'ASSIST'">
      <view class="bottomBtn fcc">
        <uv-button
          type="default"
          round
          plain
          :customStyle="{
            borderRadius: '50rpx',
            width: `calc(100% - 120rpx)`,
            marginLeft: '0rpx',
            marginRight: '10rpx',
            flex: 1,
            color: '#4080ff',
            borderColor: '#4080ff',
            backgroundColor: '#ffffff',
          }"
          @click="orderConfirm(false)"
        >
          不认可
        </uv-button>
        <uv-button
          type="primary"
          round
          color="#4080ff"
          :customStyle="{
            borderRadius: '50rpx',
            width: `calc(100% - 120rpx)`,
            marginLeft: '0rpx',
            marginRight: '0rpx',
            flex: 1,
          }"
          @click="orderConfirm(true)"
        >
          认可
        </uv-button>
      </view>
    </template>

    <uv-popup ref="popupRef" mode="bottom" :custom-style="{ height: '1000rpx' }" round="20rpx">
      <view class="popup-titleBox fbc">
        <view class="popup-title">工单工具箱</view>
        <view class="icon-crossBox fcc" @click="closeToolDialog">
          <view class="i-carbon-close icon-cross" />
        </view>
      </view>
      <view class="popup-container">
        <view
          class="item"
          v-for="(item, index) in OrderStatusConfig.handles"
          :key="index"
          @click="handleToolClick(item)"
        >
          <image class="item-icon" :src="`${IMG_BASE_URL}/order/${item.icon}.png`" alt="" />
          <text class="item-label">{{ item?.label }}</text>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, inject } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'
import { getFaceVerified } from '@/utils/index'
import { geocodeRegeo } from '@/service/app/map.js'

import orgPopup from '@/components/form/orgPicker/components/orgPopup.vue'
import { btnConfigList } from './formdesc.js'
import { OrderStatus, OrderOperates } from '@/utils/enums'

// 定义组件名称
defineOptions({
  name: 'detailBtn',
})

// 定义props
interface OrderDetail {
  orderNo: string
  status?: string
  signFlag?: boolean
  commentFlag?: boolean
  [key: string]: any
}

interface OrgItem {
  id: string
  name: string
  [key: string]: any
}

interface Props {
  orderDetail: OrderDetail
  type: number
  orgTree: OrgItem[]
}

const props = defineProps<Props>()

// 定义emits
const emit = defineEmits<{
  success: []
  assistReach: []
}>()

// 注入detail
const detail = inject<any>('detail', {})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 响应式数据
const currentConfig = ref<any>({})
const popupRef = ref()
const showPage = ref(true)
const isShowPopup = ref(false)
const treeData = ref([])
const selectOrgId = ref('')

const handleToolClickConfig = {
  cancel: 'cancelOrder',
  backOrder: 'backOrder',
  reappoint: 'reappointOrder',
  suspend: 'suspendOrder',
  return: 'returnOrder',
  assist: 'assist',
}

// 计算属性
const getConfig = computed(() => {
  // 与原页面保持一致：this.detail.status || this.orderDetail.status
  // 但新页面中 detail.status 是 computed，需要 .value 访问
  const status = detail.status?.value || props.orderDetail.status
  console.log('detailBtn getConfig:', {
    type: props.type,
    status,
    detailStatus: detail.status?.value,
    orderDetailStatus: props.orderDetail.status,
  })

  const currentConfigValue = btnConfigList.find((item) => {
    const isType = item.type === props.type
    const isStatus = item.status === status
    return isType && isStatus
  })

  // 设置数据，与原页面保持一致
  currentConfig.value = currentConfigValue || false
  showPage.value = !!currentConfigValue || false

  console.log('detailBtn currentConfig:', currentConfigValue)
  return currentConfigValue || false
})

const OrderStatusConfig = computed(() => {
  // 与原页面保持一致：this.detail.status || this.orderDetail.status
  // 但新页面中 detail.status 是 computed，需要 .value 访问
  const status = detail.status?.value || props.orderDetail.status
  let config = { ...OrderStatus[status] } || { handles: [] }

  console.log('detailBtn OrderStatusConfig:', { status, config })

  // 处理READY_REACH【待出发、待到达】状态的特殊逻辑，与原页面保持一致
  if (status === 'READY_REACH' || status === 'READY_TO_GO') {
    config = {
      ...config,
      handles: [OrderOperates.reappoint, OrderOperates.backOrder, OrderOperates.assist],
    }
  }

  // 处理READY_COMPLETE状态的特殊逻辑，与原页面保持一致
  if (status === 'READY_COMPLETE') {
    // 从orderDetail获取signFlag和commentFlag，与原页面保持一致
    // 新页面中 detail.orderDetail 是 ref，需要 .value 访问
    const orderDetail = detail.orderDetail?.value || props.orderDetail
    const { signFlag, commentFlag } = orderDetail
    const baseHandles = [OrderOperates.reappoint, OrderOperates.suspend, OrderOperates.assist]

    let handles = []

    if (signFlag) {
      handles = [...baseHandles]
    } else {
      handles = [...baseHandles, OrderOperates.assistReach]
    }

    if (!commentFlag) {
      handles.push(OrderOperates.backOrder)
    }

    config = { ...config, handles }
    console.log('detailBtn READY_COMPLETE handles:', handles)
  }

  console.log('detailBtn OrderStatusConfig final:', config)

  return config
})

// 方法
const handleClick = () => {
  const config = getConfig.value
  console.log('detailBtn handleClick:', config)
  if (!config) return

  const handle = config.handle
  switch (handle) {
    case 'confirmReply':
      confirmReply()
      break
    case 'readyDispatch':
      readyDispatch()
      break
    case 'orderAccept':
      orderAccept()
      break
    case 'orderReach':
      orderReach()
      break
    case 'goCompletePage':
      goCompletePage()
      break
    case 'changeDispatch':
      changeDispatch()
      break
    case 'orderRecovery':
      orderRecovery()
      break
    case 'orderConfirm':
      orderConfirm(true)
      break
    case 'goStart':
      orderGoStart()
      break
    default:
      break
  }
}

const openToolDialog = () => {
  if (popupRef.value) {
    popupRef.value.open()
  }
}

const closeToolDialog = () => {
  if (popupRef.value) {
    popupRef.value.close()
  }
}

const handleToolClick = (item: any) => {
  closeToolDialog()

  // 特殊处理协同签到
  if (item.key === 'assistReach') {
    return assistReach()
  }

  // 其他工具通过路由跳转
  const routeName = handleToolClickConfig[item.key as keyof typeof handleToolClickConfig]
  if (routeName) {
    // 与原页面保持一致：this.orderDetail.orderNo
    const orderNo = props.orderDetail.orderNo
    uni.navigateTo({
      url: `/pages-order/publicTool/${routeName}?orderNo=${orderNo}&type=event`,
    })
  }
}

// 具体的业务方法
const confirmReply = () => {
  // 维修单-待回复-确认回复-打开选择机构弹窗
  isShowPopup.value = true
}

const readyDispatch = async () => {
  try {
    uni.showLoading({ title: '派单中...' })

    // 新页面中需要使用 .value 访问响应式数据
    const engineerUserList = detail.engineerUserList?.value || []
    const ownerUserNo = detail.ownerUserNo?.value || ''
    const selectedCars = detail.selectedCars?.value || []
    const activeTab = detail.activeTab?.value ?? 0 // 当前激活的tab，0=选择工程师，1=选择车辆
    const { providerId, ownerUserName, ownerUserTel } = detail.orderDetail?.value || {}

    // 根据当前tab进行不同的校验
    if (activeTab === 1) {
      // 选择车辆tab时，校验车辆
      if (!selectedCars.length) {
        uni.hideLoading()
        return uni.showToast({ title: '请选择车辆', icon: 'none' })
      }
    } else {
      // 选择工程师tab时，校验工程师和负责人
      if (!engineerUserList?.length) {
        uni.hideLoading()
        return uni.showToast({ title: '未选择工程师', icon: 'none' })
      }
      if (!ownerUserNo) {
        uni.hideLoading()
        return uni.showToast({ title: '未设置负责人', icon: 'none' })
      }
    }

    // 构建派单参数
    const dispatchParams: any = {
      providerId,
      ownerUserName,
      ownerUserTel,
      orderNo: detail.orderNo?.value,
    }

    // 根据当前tab添加不同的参数
    if (activeTab === 1) {
      // 选择车辆tab时，添加车辆信息
      if (selectedCars.length > 0) {
        const selectedCar = selectedCars[0]
        dispatchParams.repairCarId = selectedCar.carId
        dispatchParams.repairCarNumber = selectedCar.licensePlateNum || ''
      }
    } else {
      // 选择工程师tab时，添加工程师信息
      dispatchParams.engineerUserNos = engineerUserList.map((i: any) => i.userNo)
      dispatchParams.ownerUserNo = ownerUserNo
    }

    await httpPost('/drsp_elf/order/dispatch', dispatchParams)

    // 清空选择的工程师和车辆，新页面中需要使用 .value 访问
    if (detail.engineerUserList) {
      detail.engineerUserList.value = []
    }
    if (detail.ownerUserNo) {
      detail.ownerUserNo.value = ''
    }
    if (detail.selectedCars) {
      detail.selectedCars.value = []
    }

    uni.hideLoading()
    uni.showToast({ title: '派单成功', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('派单失败:', error)
  }
}

const orderAccept = async () => {
  // 检查用户是否完成实名认证
  const hasFace = getFaceVerified()
  if (hasFace) {
    try {
      uni.showLoading({ title: '接单中...' })

      const result = await httpPost('/drsp_elf/order/accept', {
        orderNo: detail.orderNo?.value,
      })

      uni.hideLoading()

      if (result.data === 1) {
        // 后续根据产品要求，是否访问全部工单列表
        uni.showModal({
          title: '提示',
          content: '持有维修单过多',
          showCancel: false,
        })
      } else {
        uni.showToast({ title: '接单成功', icon: 'success' })
        setTimeout(() => {
          emit('success')
        }, 1000)
      }
    } catch (error) {
      uni.hideLoading()
      console.error('接单失败:', error)
    }
  }
}
const orderGoStart = async () => {
  try {
    // 新页面中需要使用 .value 访问响应式数据
    const orderDetail = detail.orderDetail?.value || {}
    const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
    let customerId = orderDetail.customerId

    // checkList为巡检单标志性参数，若当前为巡检单，那么需要传childCustomerId
    if (orderDetail.checkList) {
      customerId = orderDetail.childCustomerId
    }

    let params = { customerId, orderNo, locationData: {} }

    uni.showLoading({ title: '确认中...' })

    // 获取位置信息
    const locationData = await getLocation()
    params = { ...params, ...locationData }
    console.log('params', params)
    // 执行到达签到
    await httpPost('/drsp_elf/order/start', params)

    uni.hideLoading()
    uni.showToast({ title: '已确认出发', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('确认出发失败:', error)
  }
}
const orderReach = async () => {
  try {
    // 新页面中需要使用 .value 访问响应式数据
    const orderDetail = detail.orderDetail?.value || {}
    const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
    let customerId = orderDetail.customerId

    // checkList为巡检单标志性参数，若当前为巡检单，那么需要传childCustomerId
    if (orderDetail.checkList) {
      customerId = orderDetail.childCustomerId
    }

    let params = { customerId, orderNo, locationData: {} }

    uni.showLoading({ title: '确认中...' })

    // 获取位置信息
    const locationData = await getLocation()
    params = { ...params, ...locationData }

    // 检查位置
    const checkResult = await httpPost('/drsp_elf/order/point/confirm', params)
    params = { ...params, ...checkResult.data }

    uni.hideLoading()

    // 打开签到确认弹窗
    await openSignInDialog(checkResult.data.signType)

    uni.showLoading({ title: '签到中...' })

    // 执行到达签到
    await httpPost('/drsp_elf/order/reach', params)

    uni.hideLoading()
    uni.showToast({ title: '已确认到达', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('确认到达失败:', error)
  }
}

const goCompletePage = () => {
  // 新页面中需要使用 .value 访问响应式数据
  const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
  const status = detail.orderDetail?.value?.status || props.orderDetail.status // 根据状态进行不同的逻辑，目前该页面为完工，审核共用

  console.log('detailBtn goCompletePage params:', { orderNo, status })

  // 手动构建查询参数
  const params = []
  if (orderNo) params.push(`orderNo=${encodeURIComponent(orderNo)}`)
  if (status) params.push(`status=${encodeURIComponent(status)}`)

  uni.navigateTo({
    url: `/pages-order/repairOrder/complete?${params.join('&')}`,
  })
}

const changeDispatch = async () => {
  try {
    uni.showLoading({ title: '改派中...' })

    // 新页面中需要使用 .value 访问响应式数据
    const engineerUserList = detail.engineerUserList?.value || []
    const ownerUserNo = detail.ownerUserNo?.value || ''
    const selectedCars = detail.selectedCars?.value || []
    const activeTab = detail.activeTab?.value ?? 0 // 当前激活的tab，0=选择工程师，1=选择车辆
    const { providerId, ownerUserName, ownerUserTel } = detail.orderDetail?.value || {}

    // 根据当前tab进行不同的校验
    if (activeTab === 1) {
      // 选择车辆tab时，校验车辆
      if (!selectedCars.length) {
        uni.hideLoading()
        return uni.showToast({ title: '请选择车辆', icon: 'none' })
      }
    } else {
      // 选择工程师tab时，校验工程师和负责人
      if (!engineerUserList?.length) {
        uni.hideLoading()
        return uni.showToast({ title: '未选择工程师', icon: 'none' })
      }
      if (!ownerUserNo) {
        uni.hideLoading()
        return uni.showToast({ title: '未设置负责人', icon: 'none' })
      }
    }

    // 构建改派参数
    const redispatchParams: any = {
      providerId,
      ownerUserName,
      ownerUserTel,
      orderNo: detail.orderNo?.value,
    }

    // 根据当前tab添加不同的参数
    if (activeTab === 1) {
      // 选择车辆tab时，添加车辆信息
      if (selectedCars.length > 0) {
        const selectedCar = selectedCars[0]
        redispatchParams.repairCarId = selectedCar.carId
        redispatchParams.repairCarNumber = selectedCar.licensePlateNum || ''
      }
    } else {
      // 选择工程师tab时，添加工程师信息
      redispatchParams.engineerUserNos = engineerUserList.map((i: any) => i.userNo)
      redispatchParams.ownerUserNo = ownerUserNo
    }

    await httpPost('/drsp_elf/order/redispatch', redispatchParams)

    // 清空选择的工程师和车辆，新页面中需要使用 .value 访问
    if (detail.engineerUserList) {
      detail.engineerUserList.value = []
    }
    if (detail.ownerUserNo) {
      detail.ownerUserNo.value = ''
    }
    if (detail.selectedCars) {
      detail.selectedCars.value = []
    }

    uni.hideLoading()
    uni.showToast({ title: '操作成功', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('改派失败:', error)
  }
}

const orderRecovery = async () => {
  try {
    // 新页面中需要使用 .value 访问响应式数据
    const orderDetail = detail.orderDetail?.value || {}
    const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
    let customerId = orderDetail.customerId

    // checkList为巡检单标志性参数，若当前为巡检单，那么需要传childCustomerId
    if (orderDetail.checkList) {
      customerId = orderDetail.childCustomerId
    }

    let params = { customerId, orderNo, locationData: {} }

    uni.showLoading({ title: '恢复中...' })

    // 获取位置信息
    const locationData = await getLocation()
    params = { ...params, ...locationData }

    // 检查位置
    const checkResult = await httpPost('/drsp_elf/order/point/confirm', params)
    params = { ...params, ...checkResult.data }

    uni.hideLoading()

    // 打开签到确认弹窗
    await openSignInDialog(checkResult.data.signType)

    uni.showLoading({ title: '签到中...' })

    // 执行恢复
    await httpPost('/drsp_elf/order/recovery', params)

    uni.hideLoading()
    uni.showToast({ title: '已取消挂起', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('恢复失败:', error)
  }
}

const orderConfirm = async (confirmFlag: boolean) => {
  try {
    uni.showLoading({ title: '确认中...' })

    await httpPost('/drsp_elf/order/confirm', {
      confirmFlag,
      orderNo: detail.orderNo?.value || props.orderDetail.orderNo,
    })

    uni.hideLoading()
    uni.showToast({ title: '确认成功', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('确认失败:', error)
  }
}

// 协同签到方法
const assistReach = async () => {
  try {
    // 新页面中需要使用 .value 访问响应式数据
    const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
    let params = { orderNo, locationData: {} }

    uni.showLoading({ title: '协同签到中...' })

    // 获取位置信息
    const locationData = await getLocation()
    params = { ...params, ...locationData }

    // 检查位置
    const checkResult = await httpPost('/drsp_elf/order/point/confirm', params)
    params = { ...params, ...checkResult.data }

    uni.hideLoading()

    // 打开签到确认弹窗
    await openSignInDialog(checkResult.data.signType)

    uni.showLoading({ title: '协同签到中...' })

    // 执行协同签到
    await httpPost('/drsp_elf/order/engineer/assist/sign', params)

    uni.hideLoading()
    uni.showToast({ title: '协同签到成功', icon: 'success' })

    emit('assistReach')
  } catch (error) {
    uni.hideLoading()
    console.error('协同签到失败:', error)
  }
}

// 获取位置信息
const getLocation = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      success: async (res) => {
        const locationData: any = {
          latitude: res.latitude,
          longitude: res.longitude,
        }

        try {
          // 使用公共的地图API方法获取地址信息
          const address = await geocodeRegeo(`${res.longitude},${res.latitude}`)
          locationData.pointInfo = address
        } catch (error) {
          console.error('逆地理编码失败:', error)
          locationData.pointInfo = '未知地址'
        }

        resolve(locationData)
      },
      fail: (error) => {
        console.log(error)
        uni.showToast({ title: '很抱歉，您暂未授权定位', icon: 'none' })
        setTimeout(() => {
          // reject(error)
          resolve({})
        }, 2000)
      },
    })
  })
}

// 打开签到确认弹窗
const openSignInDialog = (signType: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    const isRemote = signType === 1
    const title = isRemote ? '异地签到确认' : '现场签到确认'
    const content = isRemote
      ? '当前未到达客户地址范围内，是否异地签到？'
      : '当前已到达客户地址范围内，是否现场签到？'

    uni.showModal({
      title,
      content,
      confirmText: isRemote ? '异地签到' : '现场签到',
      confirmColor: isRemote ? '#FF475A' : '#007BFF',
      success: (res) => {
        if (res.confirm) {
          resolve()
        } else {
          reject(new Error('用户取消签到'))
        }
      },
    })
  })
}

// 获取选择树的数据
const getTreeData = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree')
    const resObj = data || {}
    treeData.value = resObj.result || []
    // 设置当前选中的组织
    const currentOrg = treeData.value.find((item: any) => item.id === props.orderDetail.providerId)
    selectOrgId.value = currentOrg?.id || ''
  } catch (error) {
    console.error('获取组织树失败:', error)
  }
}

// 工单预览
const onPreview = () => {
  // 新页面中需要使用 .value 访问响应式数据
  const orderNo = detail.orderNo?.value || props.orderDetail.orderNo
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${orderNo}`,
  })
}

// 组织选择相关方法
const changeOrg = async (item: any) => {
  if (!isShowPopup.value) return
  try {
    uni.showLoading({ title: '订单确认中...' })

    await httpPost('/drsp_elf/repair/order/reply', undefined, {
      orderNo: props.orderDetail.orderNo,
      providerId: item.id,
    })

    uni.hideLoading()
    uni.showToast({ title: '已确认订单', icon: 'success' })
    setTimeout(() => {
      emit('success')
    }, 1000)
  } catch (error) {
    uni.hideLoading()
    console.error('确认订单失败:', error)
  }
}

// 组件挂载时获取树数据
import { onMounted } from 'vue'
onMounted(() => {
  getTreeData()
})
</script>

<style lang="scss" scoped>
.detailBtn {
  .preview-btn {
    box-shadow: none !important;
    :deep(.uv-button__text) {
      font-family:
        PingFangSC,
        PingFang SC;
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
    }
  }

  .custom-bottom-btn {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    background-color: #fff;
    height: 144rpx;
    padding: 30rpx;
    box-sizing: border-box;
    box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
    gap: 0; /* 移除默认间距，通过margin控制 */
  }

  .detailBtn-tool {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 120rpx;
    height: 100rpx;
    background-color: #fff;
    border-radius: 8rpx;
    padding: 10rpx;
    box-sizing: border-box;
    flex-shrink: 0; /* 防止被压缩 */

    image {
      width: 48rpx;
      height: 48rpx;
      margin-bottom: 8rpx;
    }

    text {
      font-size: 20rpx;
      color: #007bff;
      font-weight: 500;
    }
  }

  /* uv-button wrapper 样式控制 */
  .preview-button-wrapper {
    width: calc(100% - 160rpx);
    margin-left: 20rpx;
    margin-right: 20rpx;
  }

  .main-button-with-preview-wrapper {
    width: calc(100% - 160rpx);
    margin-left: 20rpx;
  }

  .main-button-single-wrapper {
    width: 100%;
    margin-left: 0rpx;
  }

  /* 按钮内容样式 */
  .button-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.2;
  }

  .location-tip {
    font-size: 24rpx;
    margin-top: 4rpx;
    opacity: 0.8;
  }
}

.popup-titleBox {
  padding: 40rpx 32rpx 20rpx;
  border-bottom: 2rpx solid #f5f5f5;

  .popup-title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }

  .icon-crossBox {
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    background-color: #f5f5f5;

    .icon-cross {
      font-size: 32rpx;
      color: #666;
    }
  }
}

.popup-container {
  padding: 40rpx 32rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 40rpx;

  .item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 120rpx;
    height: 120rpx;

    .item-icon {
      width: 60rpx;
      height: 60rpx;
      margin-bottom: 16rpx;
    }

    .item-label {
      font-size: 24rpx;
      color: #333;
      text-align: center;
    }
  }
}

/* 通用flex布局类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  height: 144rpx;
  padding: 30rpx;
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.bottomBtn :deep(.uv-button-wrapper) {
  flex-direction: inherit;
  flex: 1;
}
</style>
