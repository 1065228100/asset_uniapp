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

          <!-- 完工说明 -->
          <FormTextarea
            labelPosition="top"
            v-model="params.description"
            inputAlign="left"
            :maxlength="120"
            label="完工说明"
            placeholder="请输入完工说明"
            prop="description"
            :isRequired="true"
            :border="'none'"
            :borderBottom="true"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 完工图片 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.fileUrls"
            label="完工图片"
            :maxCount="9"
            prop="fileUrls"
            :isRequired="true"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 完工附件 -->
          <FormBatchUploadFile1
            labelPosition="top"
            v-model="params.attachmentFiles"
            label="完工附件"
            :maxCount="6"
            prop="attachmentFiles"
            yPadding="20rpx"
          />
        </view>

        <!-- 添加绩效信息 -->
        <AddPerformance
          v-show="status !== 'READY_REVISE'"
          ref="addPerformanceRef"
          :orderDetail="orderDetail"
          :orderType="4"
        />

        <!-- 添加交通绩效信息 -->
        <TrafficPerformance
          v-show="status !== 'READY_REVISE'"
          ref="trafficPerformanceRef"
          :orderDetail="orderDetail"
          :signRecordList="orderDetail.signRecordList || []"
        />
      </view>

      <!-- 底部按钮 -->
      <BottomBtn
        v-if="status === 'READY_COMPLETE'"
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

      <view v-else class="bottomBtn fcc">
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
            marginLeft: '0rpx',
            marginRight: '10rpx',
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
import FormTextarea from '@/components/form/formTextarea.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import FormBatchUploadFile1 from '@/components/form/fileUpload.vue'
import AddPerformance from '@/pages-order/components/addPerformance/index.vue'
import TrafficPerformance from '@/pages-order/components/trafficPerformance.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'EventOrderComplete',
})

// 获取路由参数
const options = ref({})

// 响应式数据
const formRef = ref()
const addPerformanceRef = ref()
const trafficPerformanceRef = ref()

const params = ref({
  orderNo: '',
  description: '',
  fileUrls: [], // 完工图片
  attachmentFiles: [], // 完工附件
})

const rules = ref({
  description: [{ required: true, message: '请输入完工说明' }],
  fileUrls: [{ required: true, message: '请上传完工后图片' }],
})

const orderDetail = ref<any>({})
const performanceTypeList = ref([]) // 巡检内容列表
const engineerList = ref([]) // 绩效分配可选工程师列表
const totalScore = ref(0) // 绩效总分

// 计算属性
const orderNo = computed(() => options.value.orderNo || '')
const status = computed(() => options.value.status || '')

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

onMounted(() => {
  getEventOrderDetail()
})

// 方法
// 获取工单详情
const getEventOrderDetail = async () => {
  try {
    console.log('getEventOrderDetail params:', options)
    uni.showLoading({ title: '加载中...' })
    const res = await httpGet('/drsp_elf/matter/order/detail', { orderNo: orderNo.value })

    if (res.success && res.data) {
      orderDetail.value = res.data
      const { finishInfo } = res.data

      // 填充基本信息,使用finishInfo判断回显
      const newFinishInfo = {
        ...finishInfo,
        description: finishInfo?.finishDescription || '',
        fileUrls: finishInfo?.finishFiles || [],
        attachmentFiles: finishInfo?.attachmentFiles || [],
      }
      params.value = { ...params.value, ...newFinishInfo }

      // 填充绩效信息
      if (addPerformanceRef.value && typeof addPerformanceRef.value.initParams === 'function') {
        console.log('addPerformanceRef.value', addPerformanceRef.value)
        addPerformanceRef.value.initParams(res.data)
      } else {
        console.warn('addPerformanceRef.value.initParams is not available')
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

    let submitParams = { ...params.value }

    // // 处理文件URL字段：如果是数组包裹对象，取对象里的url组成数组
    // const processFileUrls = (fileUrls: any) => {
    //   if (!Array.isArray(fileUrls)) return fileUrls
    //   if (fileUrls.length === 0) return fileUrls

    //   // 检查第一个元素是否为对象且包含url属性
    //   if (typeof fileUrls[0] === 'object' && fileUrls[0] !== null && 'url' in fileUrls[0]) {
    //     return fileUrls.map((item: any) => item.url)
    //   }

    //   // 否则直接返回原数组
    //   return fileUrls
    // }

    // // 处理文件URL字段
    // submitParams.fileUrls = processFileUrls(submitParams.fileUrls)
    // submitParams.attachmentFiles = processFileUrls(submitParams.attachmentFiles)

    console.log('submitParams', addPerformanceRef.value)
    // 使用addPerformance内的方法处理绩效结果
    if (
      addPerformanceRef.value &&
      typeof addPerformanceRef.value.handlePerformance === 'function'
    ) {
      console.log('addPerformanceRef.value', addPerformanceRef.value)
      const performanceParams = await addPerformanceRef.value.handlePerformance()
      console.log('performanceParams.value111', performanceParams)
      submitParams = { ...submitParams, ...performanceParams }
    }
    console.log('submitParams111', trafficPerformanceRef.value)
    // 处理交通绩效
    if (trafficPerformanceRef.value) {
      const trafficParams = await trafficPerformanceRef.value.handleTraffic()
      submitParams = { ...submitParams, ...trafficParams }
    }
    console.log('params', submitParams)
    await handleSubmit(submitParams)
  } catch (error: any) {
    console.log('handleClick error:', error)
    if (error?.custom) {
      uni.showToast({
        title: error.msg || '操作失败',
        icon: 'none',
      })
    } else {
      // 处理表单校验错误
      uni.showToast({
        title: '请完善表单信息',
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
    if (submitParams.fileUrls) {
      submitParams.fileUrls = processImageUrls(submitParams.fileUrls)
    }

    // 完工确认
    if (status.value === 'READY_COMPLETE') {
      if (finishSignEnable.value) {
        // 签到
        const signData = await orderReach()
        submitParams = { ...submitParams, ...signData }
      }

      uni.showLoading({ title: '确认完工中...' })
      const res = await httpPost('/drsp_elf/matter/order/finish', submitParams)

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
      const res = await httpPost('/drsp_elf/order/revise', submitParams)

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
    url: `/pages-order/publicTool/returnOrder?orderNo=${orderNo.value}&type=event`,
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
