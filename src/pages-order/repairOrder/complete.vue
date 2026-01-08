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
        <!-- 设备信息 -->
        <AddDevice v-if="showAddDevice" ref="addDeviceRef" :dataObj="orderDetail" />
        <DevicePreview
          v-if="orderDetail.deviceInfos?.length && !showAddDevice"
          :deviceInfos="orderDetail.deviceInfos || []"
        />

        <!-- 完工信息 -->
        <view class="content-card">
          <view class="detail-title">完工信息</view>

          <!-- 设备类型 -->
          <FormSelect
            v-model="params.deviceNameId"
            label="设备类型"
            :options="deviceTypeList"
            prop="deviceNameId"
            :isRequired="true"
            placeholder="请选择设备类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @change="deviceChange"
          />

          <!-- 故障类型 -->
          <FormSelect
            v-model="params.faultTypeId"
            label="故障类型"
            :options="faultTypeList"
            prop="faultTypeId"
            :isRequired="true"
            placeholder="请选择故障类型"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 设备名称 -->
          <FormInput
            v-model="params.deviceAliasName"
            label="设备名称"
            prop="deviceAliasName"
            :isRequired="true"
            :maxlength="50"
            placeholder="请输入设备名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <!-- 故障处理 -->
          <FormTextarea
            labelPosition="top"
            v-model="params.handleDescription"
            inputAlign="left"
            :maxlength="200"
            label="故障处理"
            placeholder="请输入故障原因"
            prop="handleDescription"
            :isRequired="true"
            :border="'none'"
            :borderBottom="true"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 维修前 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.repairBefore"
            label="维修前"
            :maxCount="9"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 维修后 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.repairAfter"
            label="维修后"
            :maxCount="9"
            prop="repairAfter"
            :isRequired="true"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 凭证 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.vouchers"
            label="凭证"
            :maxCount="9"
            prop="vouchers"
            :isRequired="true"
            yPadding="20rpx"
          />
        </view>

        <!-- 添加器材信息 -->
        <AddEquipments
          ref="addEquipmentsRef"
          :orderDetail="orderDetail"
          @equipmentsChange="equipmentsChange"
          :moduleConfig="orderDetail.moduleConfig"
        />

        <!-- 添加绩效信息 -->
        <AddPerformance
          v-show="!extStatus"
          ref="addPerformanceRef"
          :orderDetail="orderDetail"
          :orderType="1"
          :equipmentList="currentEquipmentList"
        />

        <!-- 添加交通绩效信息 -->
        <TrafficPerformance
          v-show="!extStatus"
          ref="trafficPerformanceRef"
          :orderDetail="orderDetail"
          :signRecordList="orderDetail.signRecordList || []"
        />

        <!-- 验收信息 -->
        <CommentCom
          v-show="!extStatus"
          class="comment"
          v-if="['FINISH'].includes(orderDetail.customerOrderStatus)"
          :comment="orderDetail.comment"
          :orderDetail="orderDetail"
          :is-collapse="true"
        />
      </view>

      <!-- 底部按钮 -->
      <BottomBtn
        v-if="status === 'READY_COMPLETE'"
        :label="isModify ? '修改工单' : '确认完工'"
        :isShowBack="true"
        @click="handleClick"
      />

      <BottomBtn
        v-else-if="status === 'READY_REVISE'"
        label="确认修订"
        :isShowBack="true"
        @click="handleClick"
      />

      <view v-else class="bottomBtn fcc">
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
            boxShadow: 'unset',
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
            marginLeft: '10rpx',
            marginRight: '0rpx',
            flex: 1,
          }"
          @click="handleClick"
        >
          通过
        </uv-button>
      </view>
    </uv-form>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { timeFormat } from '@/utils/index'
import { geocodeRegeo } from '@/service/app/map.js'

// 导入组件
import FormInput from '@/components/form/formInput.vue'
import FormSelect from '@/components/form/select.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import AddDevice from '@/pages-order/repairOrder/components/addDevice/index.vue'
import DevicePreview from '@/pages-order/repairOrder/components/addDevice/devicePreview.vue'
import AddEquipments from '@/pages-order/components/addEquipments/index.vue'
import AddPerformance from '@/pages-order/components/addPerformance/index.vue'
import TrafficPerformance from '@/pages-order/components/trafficPerformance.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'RepairOrderComplete',
})

// 获取路由参数
const options = ref({})

// 响应式数据
const formRef = ref()
const addDeviceRef = ref()
const addEquipmentsRef = ref()
const addPerformanceRef = ref()
const trafficPerformanceRef = ref()

const params = ref({
  orderNo: '',
  deviceInfos: [],
  handleDescription: '',
  repairBefore: [],
  repairAfter: [],
  vouchers: [],
  deviceNameId: '', // 设备类型Id
  faultTypeId: '', // 故障类型Id
  deviceAliasName: '', // 设备名称
  sceneId: '', // 场景Id
})

const rules = ref({
  handleDescription: [{ required: true, message: '请输入故障处理' }],
  repairAfter: [{ required: true, message: '请上传维修后图片' }],
  vouchers: [{ required: true, message: '请上传凭证图片' }],
  deviceNameId: [{ required: true, message: '请选择设备类型' }],
  faultTypeId: [{ required: true, message: '请选择故障类型' }],
  deviceAliasName: [{ required: true, message: '请输入设备名称' }],
})

const orderDetail = ref<any>({})
const performanceTypeList = ref([]) // 维修内容列表
const engineerList = ref([]) // 绩效分配可选工程师列表
const totalScore = ref(0) // 绩效总分
const deviceTypeList = ref([]) // 设备类型
const faultTypeList = ref([]) // 故障类型
const currentEquipmentList = ref([])

// 计算属性
const orderNo = computed(() => options.value.orderNo || '')
const status = computed(() => options.value.status || '')
const extStatus = computed(() => (options.value.extStatus ? true : false))
const isModify = computed(() => options.value.isModify === '1')

// 是否展示添加设备信息
const showAddDevice = computed(() => {
  const moduleConfig = orderDetail.value.moduleConfig
  const deviceInfos = orderDetail.value.deviceInfos || []
  if (
    !isModify.value &&
    moduleConfig &&
    moduleConfig.includes('DEVICE') &&
    orderDetail.value.status != 'READY_APPROVE' &&
    deviceInfos.length == 0
  ) {
    return true
  }
  return false
})

// 是否需要完工签到
const finishSignEnable = computed(() => {
  return orderDetail.value?.finishSignEnable
})

// 生命周期
onLoad((query) => {
  console.log('onLoad received query:', query)
  options.value = query || {}
  params.value.orderNo = query?.orderNo || ''
})

onMounted(async () => {
  params.value.orderNo = orderNo.value
  await getRepairDetail()
  await getDeviceTypeList()
  await getDeviceFaultList()
})

// 方法
// 器材列表
const equipmentsChange = (newVal: any) => {
  currentEquipmentList.value = newVal
}

// 获取工单详情
const getRepairDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const res = await httpGet('/drsp_elf/repair/order/detail', { orderNo: orderNo.value })

    if (res.success && res.data) {
      orderDetail.value = res.data
      const { finishInfo, deviceAliasName, deviceNameId, faultTypeId, sceneId } = res.data

      // 填充基本信息
      if (finishInfo) {
        finishInfo.repairBeforeImg = finishInfo.repairBeforeImg || []
        finishInfo.repairAfterImg = finishInfo.repairAfterImg || []
        finishInfo.voucherImg = finishInfo.voucherImg || []
        finishInfo.repairBefore = finishInfo.repairBeforeImg.map((v: any) => v.url)
        finishInfo.repairAfter = finishInfo.repairAfterImg.map((v: any) => v.url)
        finishInfo.vouchers = finishInfo.voucherImg.map((v: any) => v.url)
        delete finishInfo.repairBeforeImg
        delete finishInfo.repairAfterImg
        delete finishInfo.voucherImg
        params.value = { ...params.value, ...finishInfo }
      }

      params.value.deviceAliasName = deviceAliasName
      params.value.deviceNameId = deviceNameId
      params.value.faultTypeId = faultTypeId
      params.value.sceneId = sceneId

      // 填充器材信息
      if (addEquipmentsRef.value && typeof addEquipmentsRef.value.initParams === 'function') {
        addEquipmentsRef.value.initParams(res.data)
      }

      // 填充绩效信息
      if (addPerformanceRef.value && typeof addPerformanceRef.value.initParams === 'function') {
        addPerformanceRef.value.initParams(res.data)
      }
    }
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

// 获取设备类型列表
const getDeviceTypeList = async () => {
  try {
    const res = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: orderDetail.value.sceneId,
      type: 1, // 查询类型，【1-设备类型，2-故障类型】
    })
    deviceTypeList.value = (res.data || []).map((item: any) => {
      return {
        ...item,
        value: item.id,
        label: item.name,
      }
    })
  } catch (error: any) {
    console.error('获取设备类型失败:', error)
    if (error.errMsg) {
      uni.showToast({
        title: error.errMsg,
        icon: 'none',
      })
    }
  }
}

// 获取故障类型
const getDeviceFaultList = async () => {
  try {
    const res = await httpPost('/drsp_elf/serviceScene/content/list', {
      sceneId: params.value.sceneId,
      pid: params.value.deviceNameId,
      type: 2, // 查询类型，【1-设备类型，2-故障类型】
    })
    faultTypeList.value = (res.data || []).map((item: any) => {
      return {
        ...item,
        value: item.id,
        label: item.name,
      }
    })
  } catch (error: any) {
    console.error('获取故障类型失败:', error)
    if (error.errMsg) {
      uni.showToast({
        title: error.errMsg,
        icon: 'none',
      })
    }
  }
}

// 设备类型更改事件
const deviceChange = (...args: any[]) => {
  console.log('deviceChange - 接收到的参数:', args)

  // FormSelect组件的change事件会传递不同的参数：
  // 用户手动选择时：emit('change', { value, selectedObj }, true) - 两个参数，第二个是true
  // 代码修改时：emit('change', { value, selectedObj }) - 一个参数

  let isUserTriggered = false

  if (args.length >= 2 && args[1] === true) {
    // 用户手动选择的情况
    isUserTriggered = true
  } else if (args.length === 1) {
    // 代码修改的情况
    isUserTriggered = false
  } else {
    // 兼容其他可能的调用方式
    isUserTriggered = false
  }

  // 只有用户手动触发时才清空故障类型
  if (isUserTriggered) {
    params.value.faultTypeId = ''
  }

  getDeviceFaultList()
}

// 提交处理
const handleClick = async () => {
  try {
    // 先进行表单校验
    if (!formRef.value) {
      uni.showToast({
        title: '表单未初始化',
        icon: 'none',
      })
      return
    }

    // 调用表单校验
    const valid = await formRef.value.validate()
    if (!valid) {
      // 校验失败，不继续提交
      return
    }

    let deviceInfos = null
    if (addDeviceRef.value && typeof addDeviceRef.value.getSubmitObj === 'function') {
      deviceInfos = addDeviceRef.value.getSubmitObj()
    }

    let submitParams = { ...params.value }

    // 使用addPerformance内的方法处理绩效结果
    if (
      addPerformanceRef.value &&
      typeof addPerformanceRef.value.handlePerformance === 'function'
    ) {
      const performanceParams = await addPerformanceRef.value.handlePerformance()
      submitParams = { ...submitParams, ...performanceParams }
    }

    // 使用addEquipments内的方法处理器材列表
    if (addEquipmentsRef.value && typeof addEquipmentsRef.value.handleEquipments === 'function') {
      const equipmentsParams = await addEquipmentsRef.value.handleEquipments()
      submitParams = { ...submitParams, ...equipmentsParams }
    }

    // 处理交通补贴信息
    if (
      trafficPerformanceRef.value &&
      typeof trafficPerformanceRef.value.handleTraffic === 'function'
    ) {
      const performanceSubsidyContents = await trafficPerformanceRef.value.handleTraffic()
      submitParams = { ...submitParams, ...performanceSubsidyContents }
    }

    submitParams.deviceInfos = deviceInfos
    await handleSubmit(submitParams)
  } catch (error: any) {
    // 先关闭 loading，避免 hideLoading 把 toast 也关闭掉（iOS 上会导致 toast 一闪而过）
    uni.hideLoading()
    setTimeout(() => {
      if (error?.custom) {
        uni.showToast({
          title: error.msg || '操作失败',
          icon: 'none',
          duration: 2000,
        })
      } else {
        // 处理表单校验错误
        uni.showToast({
          title: '请完善表单信息',
          icon: 'none',
        })
      }
    }, 100)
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
    if (submitParams.repairBefore) {
      submitParams.repairBefore = processImageUrls(submitParams.repairBefore)
    }
    if (submitParams.repairAfter) {
      submitParams.repairAfter = processImageUrls(submitParams.repairAfter)
    }
    if (submitParams.vouchers) {
      submitParams.vouchers = processImageUrls(submitParams.vouchers)
    }

    // 完工确认 或者修改
    if (status.value === 'READY_COMPLETE') {
      const loadingTitle = isModify.value ? '修改工单信息中...' : '确认完工中...'
      uni.showLoading({ title: loadingTitle })

      if (isModify.value) {
        const res = await httpPost('/drsp_elf/repair/order/finish_info/update', submitParams)
        uni.hideLoading()
        if (res.success) {
          uni.showToast({
            title: '修改成功',
            icon: 'success',
            duration: 1000,
          })
          setTimeout(() => {
            uni.navigateBack({ delta: 3 })
          }, 1000)
        } else {
          uni.showToast({
            title: res.msg || '修改失败',
            icon: 'none',
          })
        }
      } else {
        if (finishSignEnable.value) {
          // 签到
          const signData = await orderReach()
          submitParams = { ...submitParams, ...signData }
        }

        const res = await httpPost('/drsp_elf/repair/order/finish', submitParams)
        uni.hideLoading()
        if (res.success) {
          uni.showToast({
            title: '确认完工成功',
            icon: 'success',
            duration: 1000,
          })
          setTimeout(() => {
            uni.navigateBack({ delta: 3 })
          }, 1000)
        } else {
          uni.showToast({
            title: res.msg || '确认完工失败',
            icon: 'none',
          })
        }
      }
    }

    // 审核确认
    if (status.value === 'READY_APPROVE') {
      uni.showLoading({ title: '审核中...' })
      const res = await httpPost('/drsp_elf/order/approve', submitParams)
      uni.hideLoading()

      if (res.success) {
        uni.showToast({
          title: '审核通过',
          icon: 'success',
          duration: 1000,
        })
        setTimeout(() => {
          uni.navigateBack({ delta: 3 })
        }, 1000)
      } else {
        uni.showToast({
          title: res.msg || '审核失败',
          icon: 'none',
        })
      }
    }

    // 确认修订
    if (status.value === 'READY_REVISE') {
      uni.showLoading({ title: '确认修订中...' })
      const res = await httpPost('/drsp_elf/order/revise', submitParams)
      uni.hideLoading()

      if (res.success) {
        uni.showToast({
          title: '确认修订成功',
          icon: 'success',
          duration: 1000,
        })
        setTimeout(() => {
          uni.navigateBack({ delta: 3 })
        }, 1000)
      } else {
        uni.showToast({
          title: res.msg || '确认修订失败',
          icon: 'none',
        })
      }
    }
  } catch (error) {
    console.error('提交失败:', error)
    // 先关闭 loading，再延迟显示 toast，避免 iOS 上 toast 一闪而过
    uni.hideLoading()
    setTimeout(() => {
      uni.showToast({
        title: '操作失败',
        icon: 'none',
      })
    }, 100)
  }
}

// 退回，去退回页操作
const goReturn = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/returnOrder?orderNo=${orderNo.value}&type=repair`,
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
  height: calc(100vh - 160rpx);
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;

  .content-card {
    margin: 32rpx 32rpx 0;
    background: #fff;
    border-radius: 20rpx;
    padding: 20rpx 40rpx 20rpx;
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    font-size: 32rpx;
    color: #000000;
    padding: 20rpx;
    // margin: 0 32rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }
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
