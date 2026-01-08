<!-- 重新预约页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '重新预约',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="reappointOrder">
    <view class="reappointOrder-page">
      <!-- 预约上门时间选择器 -->
      <view class="datetime-picker">
        <view class="label">预约上门时间</view>
        <view class="picker" @click="openDatePicker">
          <view class="picker-value">{{ params.modifyTime || '请选择预约时间' }}</view>
          <view class="i-carbon-chevron-right"></view>
        </view>
      </view>

      <!-- 日期时间选择器 -->
      <uv-datetime-picker
        ref="datetimePicker"
        v-model="dateValue"
        mode="datetime"
        :minDate="minDate"
        :formatter="formatter"
        @confirm="onDateConfirm"
        @cancel="onDateCancel"
      ></uv-datetime-picker>

      <view class="dialog-content">
        <view class="dialog-content-steps">
          <view class="steps-item" v-for="(item, index) in eventList" :key="index">
            <view class="fbc">
              <view class="step-title">第{{ index + 1 }}次预约</view>
            </view>
            <view class="step-time">{{ timeFormat(item.visitTime, 'YYYY-MM-DD HH:mm') }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <BottomBtn :isShowBack="true" label="确认修改" @click="submit"></BottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet, httpPost } from '@/utils/http'
// 使用时间格式化函数
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 参数
const params = ref({
  orderNo: '',
  modifyTime: '',
})

// 预约记录列表
const eventList = ref([])

// 日期时间选择器相关
const datetimePicker = ref(null)
const dateValue = ref('')
const minDate = ref(new Date().getTime()) // 最小时间为当前时间

// 获取路由参数
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // 根据任务要求使用 getCurrentPages 获取路由参数
  // 由于 TypeScript 类型检查的原因，我们需要使用类型断言
  const currentPageAny = currentPage as any
  if (currentPageAny && currentPageAny.options) {
    const { orderNo } = currentPageAny.options
    if (orderNo) {
      params.value.orderNo = orderNo
      getVisitTimeList()
    }
  }
})

// 获取预约时间修改记录
const getVisitTimeList = async () => {
  try {
    const res = await httpGet('/drsp_elf/repair/order/visit_time/list', {
      orderNo: params.value.orderNo,
    })

    if (res.code === 0 && res.data) {
      res.data.result.forEach((v) => {
        v.modifyTime = timeFormat(v.modifyTime, 'YYYY-MM-DD HH:mm')
      })
      eventList.value = res.data.result || []
    }
  } catch (error) {
    console.error('获取预约记录失败', error)
    uni.showToast({
      title: '获取预约记录失败',
      icon: 'none',
    })
  }
}

// 日期时间格式化函数
const formatter = (type: string, value: string) => {
  if (type === 'year') return value + '年'
  if (type === 'month') return value + '月'
  if (type === 'day') return value + '日'
  if (type === 'hour') return value + '时'
  if (type === 'minute') return value + '分'
  return value
}

// 打开日期选择器
const openDatePicker = () => {
  if (datetimePicker.value) {
    datetimePicker.value.open()
  }
}

// 确认选择日期时间
const onDateConfirm = (e: any) => {
  const selectedTime = e.value
  params.value.modifyTime = timeFormat(selectedTime, 'YYYY-MM-DD HH:mm')
}

// 取消选择日期时间
const onDateCancel = () => {
  // 取消选择时不做任何操作
}

// 提交修改
const submit = async () => {
  if (!params.value.modifyTime) {
    uni.showToast({
      title: '请选择预约上门时间',
      icon: 'none',
    })
    return
  }

  try {
    uni.showLoading({
      title: '重新预约中...',
    })

    const res = await httpPost('/drsp_elf/repair/order/redefine', params.value)

    uni.hideLoading()

    if (res.code === 0) {
      uni.showToast({
        title: '修改成功',
        icon: 'success',
        duration: 1000,
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '修改失败',
        icon: 'none',
      })
    }
  } catch (error) {
    uni.hideLoading()
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
    console.error('重新预约失败', error)
  }
}
</script>

<style lang="scss" scoped>
.reappointOrder {
  display: flex;
  flex-direction: column;
  height: 100vh;

  .reappointOrder-page {
    flex: 1;
    margin: 32rpx;
    overflow: hidden;
    border-radius: 10rpx;
  }

  .datetime-picker {
    background-color: #fff;
    padding: 32rpx;
    border-radius: 10rpx;

    .label {
      font-size: 32rpx;
      font-weight: 500;
      color: #333333;
      margin-bottom: 16rpx;
    }

    .picker {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 80rpx;
      border-bottom: 1rpx solid #eee;

      .picker-value {
        font-size: 28rpx;
        color: #666;
      }
    }
  }
}

.dialog-content {
  background-color: #fff;
  margin-top: 32rpx;
  border-radius: 10rpx;

  .dialog-content-steps {
    max-height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20rpx 30rpx 40rpx;

    .steps-item {
      position: relative;
      padding-bottom: 40rpx;

      &::after {
        content: '';
        position: absolute;
        top: 7px;
        left: 0;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        border: 3px solid #0eaca1;
      }

      &::before {
        content: '';
        position: absolute;
        top: 40rpx;
        left: 8rpx;
        width: 1px;
        height: calc(100% - 36rpx);
        border-right: 1px dashed #e1e1e1;
        border-width: 1px;
      }

      &:nth-last-child(1) {
        padding-bottom: 0;

        &::before {
          content: none;
        }
      }

      &:nth-child(2n) {
        &::after {
          border: 3px solid #007bff;
        }
      }

      .step-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333333;
        line-height: 46rpx;
        padding-left: 40rpx;
      }

      .step-time {
        font-size: 26rpx;
        font-weight: 400;
        color: #999999;
        line-height: 34rpx;
        padding-left: 40rpx;
        padding-top: 12rpx;
      }
    }
  }
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
