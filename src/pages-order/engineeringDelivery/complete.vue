<route lang="json5">
{
  style: {
    navigationBarTitleText: '完工',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="complete-form">
    <uv-form ref="formRef" :model="params" :rules="rules" @submit="handleClick">
      <view class="content-wrapper">
        <view class="content-card">
          <view class="detail-title">完工信息</view>

          <!-- 工程阶段选择器 -->
          <FormSelect
            v-model="params.stageId"
            label="工程阶段"
            placeholder="请选择工程阶段"
            :options="stageTypeList"
            :isRequired="true"
            prop="stageId"
            @change="handleStageChange"
            labelPosition="left"
            :border="'none'"
            :borderBottom="true"
            labelWidth="90"
          />

          <!-- 工程事项选择器 -->
          <FormSelect
            v-model="params.taskTypeId"
            label="工程事项"
            placeholder="请选择工程事项"
            :options="matterTypeList"
            :isRequired="true"
            prop="taskTypeId"
            labelPosition="left"
            :border="'none'"
            :borderBottom="true"
            labelWidth="90"
          />

          <!-- 处理说明 -->
          <FormTextarea
            v-model="params.description"
            label="处理说明"
            placeholder="请输入处理说明"
            :maxlength="120"
            :isRequired="true"
            labelPosition="top"
            :border="'none'"
            :borderBottom="true"
            :autoHeight="true"
            :count="true"
            prop="description"
            yPadding="20rpx"
          />

          <!-- 完工前图片 -->
          <FormBatchUploadFile
            v-model="params.beforeFileUrls"
            label="完工前"
            :maxCount="9"
            labelPosition="top"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 完工后图片 -->
          <FormBatchUploadFile
            v-model="params.afterFileUrls"
            label="完工后"
            :maxCount="9"
            :isRequired="true"
            labelPosition="top"
            prop="afterFileUrls"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 凭证图片 -->
          <FormBatchUploadFile
            v-model="params.voucherFileUrls"
            label="凭证图片"
            :maxCount="9"
            labelPosition="top"
            prop="voucherFileUrls"
            yPadding="20rpx"
          />
        </view>

        <!-- 添加器材信息 -->
        <AddEquipments
          ref="addEquipmentsRef"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig"
        />

        <!-- 添加交通绩效信息 -->
        <TrafficPerformance
          v-show="status !== 'READY_REVISE'"
          ref="trafficPerformanceRef"
          :orderDetail="orderDetail"
          :signRecordList="orderDetail.signRecordList || []"
        />

        <!-- 参与信息 -->
        <AddParticipation
          v-show="status !== 'READY_REVISE'"
          ref="addParticipationRef"
          :orderDetail="orderDetail"
          :orderNo="orderNo"
          :moduleConfig="orderDetail.moduleConfig"
          :status="status"
        />
      </view>
    </uv-form>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc" v-if="status === 'READY_APPROVE'">
      <uv-button
        type="primary"
        round
        color="#4080ff"
        :customStyle="{
          borderRadius: '50rpx',
          width: `calc(100% - 120rpx)`,
          marginLeft: '0rpx',
          marginRight: '10rpx',
          flex: 1,
        }"
        @click="goReturn"
      >
        退回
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
        @click="handleClick"
      >
        通过
      </uv-button>
    </view>

    <BottomBtn
      v-else-if="status === 'READY_COMPLETE'"
      :isShowBack="true"
      label="确认完工"
      @click="handleClick"
    />

    <BottomBtn
      v-else-if="status === 'READY_REVISE'"
      label="确认修订"
      :isShowBack="true"
      @click="handleClick"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import { geocodeRegeo } from '@/service/app/map.js'

// 导入组件
import FormTextarea from '@/components/form/formTextarea.vue'
import FormSelect from '@/components/form/select.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import AddEquipments from '@/pages-order/components/addEquipments/index.vue'
import TrafficPerformance from '@/pages-order/components/trafficPerformance.vue'
import AddParticipation from '@/pages-order/components/addParticipation.vue'

defineOptions({
  name: 'Complete',
})

// 接口定义
interface OrderDetail {
  orderNo: string
  finishSignEnable?: boolean
  moduleConfig?: string[]
  projectId?: string
  stageId?: string
  taskTypeId?: string
  finishDescription?: string
  finishInfo?: any
  signRecordList?: any[]
  [key: string]: any
}

interface StageType {
  stageId: string
  stageName: string
  key?: string
  label?: string
}

interface MatterType {
  taskTypeId: string
  taskTypeName: string
  key?: string
  label?: string
}

// 响应式数据
const formRef = ref()
const addEquipmentsRef = ref()
const trafficPerformanceRef = ref()
const addParticipationRef = ref()

const orderDetail = ref<OrderDetail>({} as OrderDetail)
const stageTypeList = ref<StageType[]>([])
const matterTypeList = ref<MatterType[]>([])

const params = reactive({
  orderNo: '',
  description: '',
  beforeFileUrls: [],
  afterFileUrls: [],
  voucherFileUrls: [],
  stageId: '',
  taskTypeId: '',
})

const rules = reactive({
  stageId: [{ required: true, message: '请选择工程阶段' }],
  taskTypeId: [{ required: true, message: '请选择工程事项' }],
  description: [{ required: true, message: '请输入处理说明' }],
  afterFileUrls: [{ required: true, message: '请上传完工后图片' }],
  // voucherFileUrls: [{ required: true, message: '请上传凭证图片' }],
})

// 路由参数
const orderNo = ref('')
const status = ref('')

// 是否需要完工签到
const finishSignEnable = computed(() => {
  return orderDetail.value?.finishSignEnable
})

// 生命周期
onLoad((options) => {
  // 在 onLoad 中获取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const pageOptions = (currentPage as any)?.options || options || {}

  orderNo.value = pageOptions.orderNo || ''
  status.value = pageOptions.status || ''
  params.orderNo = orderNo.value
})

onMounted(() => {
  // 动态设置页面标题
  const title = status.value === 'READY_APPROVE' ? '审核' : '完工'
  uni.setNavigationBarTitle({ title })
  getEngineeringOrderDetail()
})

// 方法
// 获取工程单详情
const getEngineeringOrderDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const { data } = await httpGet('/drsp_elf/engineering/order/detail', {
      orderNo: orderNo.value,
    })

    orderDetail.value = data

    // 填充基本信息
    Object.assign(params, {
      ...params,
      ...data,
      ...data.finishInfo,
      description: data.finishDescription,
    })

    params.stageId = data.stageId
    if (data.taskTypeId) {
      getMatterTypeList(data.stageId, data.taskTypeId, false) // false 表示代码修改触发
    }
    console.log('getEngineeringOrderDetail-params', params)
    await nextTick(() => {
      // 填充器材信息
      if (addEquipmentsRef.value && addEquipmentsRef.value.initParams) {
        addEquipmentsRef.value.initParams(data)
      }
      // 获取工程师列表，及参与人员列表
      if (addParticipationRef.value && addParticipationRef.value.init) {
        addParticipationRef.value.init()
      }
    })

    getStageTypeList()
    console.log('getEngineeringOrderDetail-params111', params)
  } catch (error) {
    console.error('获取工单详情失败:', error)
    uni.showToast({
      title: '获取工单详情失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 获取工程阶段列表
const getStageTypeList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/list', {
      projectId: orderDetail.value.projectId,
    })
    const stageList = data || []
    stageList.forEach((v: any) => {
      v.value = v.stageId
      v.label = v.stageName
    })
    stageTypeList.value = stageList
  } catch (error) {
    console.error('获取工程阶段列表失败:', error)
  }
}

// 获取工程事项列表
const getMatterTypeList = async (
  stageId: string | { value: string; selectedObj?: any },
  taskTypeId?: string,
  isUserTriggered?: boolean,
) => {
  // 兼容处理 stageId 参数：可能是字符串，也可能是对象
  const actualStageId = typeof stageId === 'string' ? stageId : stageId?.value || ''

  console.log('getMatterTypeList-获取事项列表参数:', stageId, taskTypeId, orderDetail.value)
  console.log('getMatterTypeList-实际使用的stageId:', actualStageId)
  console.log('getMatterTypeList-触发方式:', isUserTriggered ? '用户选择触发' : '代码修改触发')

  // 如果 stageId 为空，则不发送请求，直接清空列表
  if (!actualStageId) {
    if (isUserTriggered) {
      matterTypeList.value = []
      params.taskTypeId = ''
    }
    console.log('stageId 为空，不发送请求')
    return
  }

  try {
    const { data } = await httpGet('/drsp_elf/engineering/project/stage/task/list', {
      stageId: actualStageId,
      projectId: orderDetail.value.projectId,
    })
    const matterList = data || []
    matterList.forEach((v: any) => {
      v.value = v.taskTypeId
      v.label = v.taskTypeName
    })

    // 根据触发方式进行不同的处理
    if (isUserTriggered) {
      // 用户选择触发：清空工程事项选择，让用户重新选择
      params.taskTypeId = ''
      console.log('用户选择触发，清空工程事项选择')
    }

    matterTypeList.value = matterList
  } catch (error) {
    console.error('获取工程事项列表失败:', error)
  }
}

// 工程阶段变化处理
const handleStageChange = (...args: any[]) => {
  console.log('handleStageChange - 接收到的参数:', args)

  // FormSelect组件的change事件会传递不同的参数：
  // 用户手动选择时：emit('change', { value, selectedObj }, true) - 两个参数，第二个是true
  // 代码修改时：emit('change', { value, selectedObj }) - 一个参数

  let stageData: string | { value: string; selectedObj?: any }
  let isUserTriggered = false

  if (args.length >= 2 && args[1] === true) {
    // 用户手动选择的情况
    stageData = args[0]
    isUserTriggered = true
  } else if (args.length === 1) {
    // 代码修改的情况
    stageData = args[0]
    isUserTriggered = false
  } else {
    // 兼容其他可能的调用方式
    stageData = args[0]
    isUserTriggered = false
  }

  getMatterTypeList(stageData, undefined, isUserTriggered)
}

// 提交处理
const handleClick = async () => {
  try {
    // 先进行表单验证
    if (formRef.value) {
      const valid = await formRef.value.validate()
      if (!valid) {
        return
      }
    }

    let submitParams: any = { ...params }

    // 处理文件URL字段：如果是数组包裹对象，取对象里的url组成数组
    const processFileUrls = (fileUrls: any) => {
      if (!Array.isArray(fileUrls)) return fileUrls
      if (fileUrls.length === 0) return fileUrls

      // 检查第一个元素是否为对象且包含url属性
      if (typeof fileUrls[0] === 'object' && fileUrls[0] !== null && 'url' in fileUrls[0]) {
        return fileUrls.map((item: any) => item.url)
      }

      // 否则直接返回原数组
      return fileUrls
    }

    // 处理文件URL字段
    submitParams.beforeFileUrls = processFileUrls(submitParams.beforeFileUrls)
    submitParams.afterFileUrls = processFileUrls(submitParams.afterFileUrls)
    submitParams.voucherFileUrls = processFileUrls(submitParams.voucherFileUrls)

    // 器材处理
    if (addEquipmentsRef.value && addEquipmentsRef.value.handleEquipments) {
      const equipmentsParams = await addEquipmentsRef.value.handleEquipments()
      submitParams = { ...submitParams, ...equipmentsParams }
    }

    // 工程师处理
    if (addParticipationRef.value && addParticipationRef.value.engineerIds) {
      delete submitParams.engineerIds
      submitParams.engineerUserNos = addParticipationRef.value.engineerIds
      if (submitParams.engineerUserNos.length === 0) {
        uni.showToast({
          title: '请选择参与人员',
          icon: 'none',
        })
        return
      }
    }

    // 删除一些会影响结果的参数
    delete submitParams.finishInfo
    delete submitParams.finishDescription

    // 交通补贴处理
    if (trafficPerformanceRef.value && trafficPerformanceRef.value.handleTraffic) {
      const trafficParams = await trafficPerformanceRef.value.handleTraffic()
      submitParams = { ...submitParams, ...trafficParams }
    }
    console.log('submitParams', submitParams)
    await handleSubmit(submitParams)
  } catch (error: any) {
    console.error('提交失败:', error)
    if (error?.custom) {
      uni.showToast({
        title: error.msg || '操作失败',
        icon: 'none',
      })
    }
  }
}

// 提交 - 点击提交处理完入参后调用接口的方法
const handleSubmit = async (submitParams: any) => {
  try {
    // 处理图片数据格式转换
    const processImageUrls = (imageList: any[]) => {
      if (!imageList || !Array.isArray(imageList)) return []
      return imageList.map((item) => {
        if (typeof item === 'string') {
          return item
        } else if (item && item.url) {
          return item.url
        }
        return item
      })
    }

    // 转换图片字段为URL数组格式
    if (submitParams.beforeFileUrls) {
      submitParams.beforeFileUrls = processImageUrls(submitParams.beforeFileUrls)
    }
    if (submitParams.afterFileUrls) {
      submitParams.afterFileUrls = processImageUrls(submitParams.afterFileUrls)
    }
    if (submitParams.voucherFileUrls) {
      submitParams.voucherFileUrls = processImageUrls(submitParams.voucherFileUrls)
    }

    // 完工确认
    if (status.value === 'READY_COMPLETE') {
      if (finishSignEnable.value) {
        // 签到
        const signData = await orderReach()
        submitParams = { ...submitParams, ...signData }
      }

      uni.showLoading({ title: '确认完工中...' })
      const res = await httpPost('/drsp_elf/engineering/order/finish', submitParams)
      console.log('res', res)
      if (res.code === 0) {
        uni.showToast({
          title: '确认完工成功',
          icon: 'success',
          duration: 1000,
        })

        setTimeout(() => {
          uni.hideLoading()
          uni.navigateBack({ delta: 3 })
        }, 1000)
      } else {
        uni.hideLoading()
        uni.showToast({
          title: res.msg || '确认完工失败',
          icon: 'none',
        })
      }
    }

    // 审核确认
    if (status.value === 'READY_APPROVE') {
      uni.showLoading({ title: '审核中...' })
      const res = await httpPost('/drsp_elf/order/approve', submitParams)

      if (res.code === 0) {
        uni.showToast({
          title: '审核通过',
          icon: 'success',
          duration: 1000,
        })

        setTimeout(() => {
          uni.hideLoading()
          uni.navigateBack({ delta: 3 })
        }, 1000)
      } else {
        uni.hideLoading()
        uni.showToast({
          title: res.msg || '审核失败',
          icon: 'none',
        })
      }
    }

    // 确认修订
    if (status.value === 'READY_REVISE') {
      uni.showLoading({ title: '确认修订中...' })
      const res = await httpPost('/drsp_elf/order/public/revise', submitParams)

      if (res.code === 0) {
        uni.showToast({
          title: '确认修订成功',
          icon: 'success',
          duration: 1000,
        })

        setTimeout(() => {
          uni.hideLoading()
          uni.navigateBack({ delta: 3 })
        }, 1000)
      } else {
        uni.hideLoading()
        uni.showToast({
          title: res.msg || '确认修订失败',
          icon: 'none',
        })
      }
    }
  } catch (error) {
    console.error('提交失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 退回，去退回页操作
const goReturn = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/returnOrder?orderNo=${orderNo.value}&type=engineeringDelivery`,
  })
}

// 完工签到
const orderReach = async (): Promise<any> => {
  try {
    const { orderNo } = orderDetail.value
    const orderDetailData = orderDetail.value
    let customerId = orderDetailData.customerId

    // checkList为巡检单标志性参数，若当前为巡检单，那么需要传childCustomerId
    if (orderDetailData.checkList) {
      customerId = orderDetailData.childCustomerId
    }

    let params = { customerId, orderNo, locationData: {} }
    uni.showLoading({ title: '确认中...' })

    const locationData = await getWxLocation()
    params = { ...params, ...locationData }

    const res = await httpPost('/drsp_elf/order/point/confirm', params)
    if (res.success && res.data) {
      params = { ...params, ...res.data, finishSignType: res.data.signType }
      uni.hideLoading()

      await openSignInDialog(res.data.signType)
      uni.showLoading({ title: '签到中...' })

      uni.showToast({
        title: '已确认到达',
        icon: 'success',
        duration: 500,
      })

      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(params)
        }, 500)
      })
    } else {
      throw new Error('签到失败')
    }
  } catch (error) {
    uni.hideLoading()
    throw error
  }
}

// 获取用户的经纬度坐标
const getWxLocation = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    // 在UniApp中使用uni.getLocation获取位置
    uni.getLocation({
      type: 'gcj02',
      success: async (res) => {
        const latitude = Number(res.latitude) // 纬度，浮点数，范围为90 ~ -90
        const longitude = Number(res.longitude) // 经度，浮点数，范围为180 ~ -180

        const locationData: any = {}
        locationData.latitude = latitude
        locationData.longitude = longitude

        try {
          const geoRes = await geocodeRegeo(`${longitude},${latitude}`)
          if (geoRes) {
            locationData.finishAddress = geoRes
          }
          resolve(locationData)
        } catch (error) {
          console.error('获取地址信息失败:', error)
          resolve(locationData)
        }
      },
      fail: (res) => {
        console.log(res)
        uni.showToast({
          title: '很抱歉，您暂未授权定位',
          icon: 'none',
        })
        setTimeout(() => {
          // reject(new Error('定位失败'))
          resolve({})
        }, 2000)
      },
    })
  })
}

// 打开签到弹窗
const openSignInDialog = (checkResult: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    const message =
      checkResult === 1
        ? '当前未到达客户地址范围内，是否异地签到？'
        : '当前已到达客户地址范围内，是否本地签到?'
    const confirmButtonText = checkResult === 1 ? '异地完工' : '现场完工'

    uni.showModal({
      title: '签到确认',
      content: message,
      confirmText: confirmButtonText,
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          resolve()
        } else {
          reject(new Error('用户取消签到'))
        }
      },
      fail: () => {
        reject(new Error('弹窗显示失败'))
      },
    })
  })
}
</script>

<style lang="scss" scoped>
.complete-form {
  height: 100vh;
  background-color: #f5f5f5;
  box-sizing: border-box;
  overflow: hidden;
}

.content-wrapper {
  background-color: #f5f5f5;
  height: calc(100vh - 160rpx); /* 2.1333rem * 75 = 160rpx */
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;

  .content-card {
    padding: 0;
    margin: 32rpx; /* 0.4267rem * 75 = 32rpx */
    padding: 20rpx 40rpx 20rpx; /* 0.4rem * 75 = 30rpx */
    margin-bottom: 30rpx; /* 0.4rem * 75 = 30rpx */
    background: #fff;
    border-radius: 20rpx;
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
    color: #000000;
    padding: 20rpx; /* 0.2667rem * 75 = 20rpx */
    // margin: 0 32rpx; /* 0.4267rem * 75 = 32rpx */

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff;
      width: 8rpx; /* 0.1067rem * 75 = 8rpx */
      height: 40rpx; /* 0.5333rem * 75 = 40rpx */
      border-radius: 4rpx; /* 0.0533rem * 75 = 4rpx */
    }
  }
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

/* 样式类名对应的样式 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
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
