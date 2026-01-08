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
        <!-- 完工信息 -->
        <view class="content-card">
          <view class="detail-title">完工信息</view>

          <!-- CompleteTemplate组件 -->
          <CompleteTemplate ref="completeTemplateRef" @qualifiedChange="qualifiedChange" />

          <!-- 巡检路数 -->
          <view class="has-rule" v-if="params.orderConfigList && params.orderConfigList.length">
            <view class="rule-label">巡检路数</view>
            <view class="item fb" v-for="(item, index) in params.orderConfigList" :key="index">
              <text class="cell-title">{{ item.propertiesName }}</text>
              <view class="stepper-box">
                <uv-number-box
                  v-model="item.inputValue"
                  :min="1"
                  :max="item.propertiesValue"
                  :step="1"
                  :integer="true"
                  :customStyle="{
                    width: '200rpx',
                    height: '64rpx',
                  }"
                />
                <text class="stepper-tips">实际路数：{{ item.propertiesValue }}</text>
              </view>
            </view>
          </view>

          <!-- 巡检建议 -->
          <FormTextarea
            labelPosition="top"
            v-model="params.suggestion"
            inputAlign="left"
            :maxlength="200"
            label="巡检建议"
            placeholder="请输入巡检建议"
            prop="suggestion"
            :isRequired="false"
            :border="'none'"
            :borderBottom="true"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 巡检前 -->
          <FormBatchUploadFile
            labelPosition="top"
            label="巡检前"
            v-model="params.beforeFileUrls"
            :maxCount="9"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 巡检后 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.afterFileUrls"
            label="巡检后"
            :maxCount="9"
            prop="afterFileUrls"
            :isRequired="true"
            yPadding="20rpx"
            :borderBottom="true"
          />

          <!-- 凭证 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="params.voucherFileUrls"
            label="凭证"
            :maxCount="9"
            prop="voucherFileUrls"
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
          v-show="status !== 'READY_REVISE'"
          ref="addPerformanceRef"
          :orderDetail="orderDetail"
          :orderType="3"
          :equipmentList="currentEquipmentList"
        />

        <!-- 验收信息 -->
        <CommentCom
          v-show="status !== 'READY_REVISE'"
          class="comment"
          v-if="['FINISH'].includes(orderDetail.customerOrderStatus)"
          :comment="orderDetail.comment"
          :orderDetail="orderDetail"
          :is-collapse="true"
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
        v-if="['READY_COMPLETE'].includes(status)"
        label="确认完工"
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
          {{ status !== 'READY_ACCEPTANCE' ? '通过' : '提交' }}
        </uv-button>
      </view>
    </uv-form>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { geocodeRegeo } from '@/service/app/map.js'

// 导入组件
import FormTextarea from '@/components/form/formTextarea.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import CompleteTemplate from '@/pages-order/inspectionOrder/components/completeTemplate.vue'
import AddEquipments from '@/pages-order/components/addEquipments/index.vue'
import AddPerformance from '@/pages-order/components/addPerformance/index.vue'
import TrafficPerformance from '@/pages-order/components/trafficPerformance.vue'
import CommentCom from '@/businessCom/order/commentCom.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'InspectionOrderComplete',
})

// 获取路由参数
const options = ref({})

// 响应式数据
const formRef = ref()
const completeTemplateRef = ref()
const addEquipmentsRef = ref()
const addPerformanceRef = ref()
const trafficPerformanceRef = ref()

const params = ref({
  orderNo: '',
  suggestion: '',
  beforeFileUrls: [],
  afterFileUrls: [],
  voucherFileUrls: [],
  inspectChildOrderContentList: [], // 巡检清单
  orderConfigList: [], // 工单属性配置列表
})

const rules = ref({})
const noSuggestionRules = ref({
  afterFileUrls: [{ required: true, message: '请上传巡检后图片' }],
  voucherFileUrls: [{ required: true, message: '请上传凭证图片' }],
})

const orderDetail = ref<any>({})
const currentEquipmentList = ref([])

// 计算属性
const orderNo = computed(() => (options.value as any).orderNo || '')
const status = computed(() => (options.value as any).status || '')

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
  await getInspectionOrderDetail()
})

// 方法
// 器材列表
const equipmentsChange = (newVal: any) => {
  currentEquipmentList.value = newVal
}

// 巡检项更改事件,增加入参中的巡检清单，修改表单限制规则
const qualifiedChange = (e: any) => {
  params.value.inspectChildOrderContentList = e
  const allQualified = e.every((v: any) => v.qualified)
  if (allQualified) {
    rules.value = { ...noSuggestionRules.value }
  } else {
    rules.value = {
      ...noSuggestionRules.value,
      suggestion: [{ required: true, message: '巡检清单中有不合格项，请输入巡检建议' }],
    }
  }
}

// 获取巡检工单详情
const getInspectionOrderDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const res = await httpGet('/drsp_elf/inspect/order/child/detail', { orderNo: orderNo.value })

    if (res.success && res.data) {
      orderDetail.value = res.data
      const { customerConfigList, orderConfigList, checkList } = res.data

      // 填充基本信息,使用checkList.deviceGroupList判断回显
      if (checkList && checkList.deviceGroupList) {
        checkList.afterFileUrls = checkList.afterFileUrls || []
        checkList.beforeFileUrls = checkList.beforeFileUrls || []
        checkList.voucherFileUrls = checkList.voucherFileUrls || []
        params.value = { ...params.value, ...checkList }
        params.value.orderConfigList = orderConfigList || []
        params.value.orderConfigList.forEach((v: any) => {
          v.inputValue = parseInt(v.inputValue)
          v.propertiesValue = parseInt(v.propertiesValue)
        })
        if (
          completeTemplateRef.value &&
          typeof completeTemplateRef.value.selectGroupList === 'function'
        ) {
          completeTemplateRef.value.selectGroupList(checkList)
        }
      } else {
        if (
          completeTemplateRef.value &&
          typeof completeTemplateRef.value.getInspectionTaskTemplate === 'function'
        ) {
          completeTemplateRef.value.getInspectionTaskTemplate()
        }
        if (customerConfigList && customerConfigList.length) {
          params.value.orderConfigList = customerConfigList
          params.value.orderConfigList.forEach((v: any) => {
            v.inputValue = 1
            v.propertiesValue = parseInt(v.propertiesValue)
          })
        }
      }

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
    const { orderConfigList } = submitParams

    // 1.巡检单特有 - 检查orderConfigList是否存在，若存在，则检查必填
    if (orderConfigList && orderConfigList.length) {
      const _arr = orderConfigList.find((item: any) => !item.inputValue)
      if (_arr) {
        uni.showToast({
          title: '巡检路数每项数量最少为1',
          icon: 'none',
        })
        return
      }
    }

    // 2.使用addPerformance内的方法处理绩效结果
    if (
      addPerformanceRef.value &&
      typeof addPerformanceRef.value.handlePerformance === 'function'
    ) {
      const performanceParams = await addPerformanceRef.value.handlePerformance()
      submitParams = { ...submitParams, ...performanceParams }
    }

    // 3.使用addEquipments内的方法处理器材列表
    if (addEquipmentsRef.value && typeof addEquipmentsRef.value.handleEquipments === 'function') {
      const equipmentsParams = await addEquipmentsRef.value.handleEquipments()
      submitParams = { ...submitParams, ...equipmentsParams }
    }

    // 4.处理交通补贴信息
    if (
      trafficPerformanceRef.value &&
      typeof trafficPerformanceRef.value.handleTraffic === 'function'
    ) {
      const trafficParams = await trafficPerformanceRef.value.handleTraffic()
      submitParams = { ...submitParams, ...trafficParams }
    }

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
    if (submitParams.beforeFileUrls) {
      submitParams.beforeFileUrls = processImageUrls(submitParams.beforeFileUrls)
    }
    if (submitParams.afterFileUrls) {
      submitParams.afterFileUrls = processImageUrls(submitParams.afterFileUrls)
    }
    if (submitParams.voucherFileUrls) {
      submitParams.voucherFileUrls = processImageUrls(submitParams.voucherFileUrls)
    }

    if (status.value === 'READY_ACCEPTANCE') {
      // 待验收修改工单接口
      uni.showLoading({ title: '修改中...' })
      const res = await httpPost('/drsp_elf/inspect/order/finish_info/update', submitParams)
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
    }

    // 完工确认
    if (status.value === 'READY_COMPLETE') {
      if (finishSignEnable.value) {
        // 签到
        const signData = await orderReach()
        submitParams = { ...submitParams, ...signData }
      }

      uni.showLoading({ title: '确认完工中...' })
      const res = await httpPost('/drsp_elf/inspect/order/finish', submitParams)
      if (res.success) {
        uni.showToast({
          title: '确认完工',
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

    // 审核确认
    if (status.value === 'READY_APPROVE') {
      uni.showLoading({ title: '审核中...' })
      const res = await httpPost('/drsp_elf/order/approve', submitParams)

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
    url: `/pages-order/publicTool/returnOrder?orderNo=${orderNo.value}&type=inspect`,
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

/* 巡检路数相关样式 */
.has-rule {
  padding: 20rpx;

  .rule-label {
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 20rpx;
    position: relative;

    &::before {
      content: '*';
      color: red;
      margin-right: 8rpx;
    }
  }
}

.item {
  margin-bottom: 20rpx;

  .cell-title {
    font-size: 26rpx;
    color: #333333;
    line-height: 42rpx;
    flex: 1;
  }

  .stepper-box {
    display: flex;
    flex-direction: column;
    align-items: flex-end;

    .stepper-tips {
      font-size: 22rpx;
      color: #999999;
      margin-top: 8rpx;
    }
  }
}

.comment {
  padding-bottom: 0 !important;
}
</style>
