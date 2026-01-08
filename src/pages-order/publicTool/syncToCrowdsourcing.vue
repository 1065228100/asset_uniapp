<!-- 同步至众包单 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '同步至众包单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="crowdsourcing-selection">
    <uv-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      labelPosition="left"
      :labelStyle="{ fontSize: '28rpx', color: '#333', padding: 0 }"
      @submit="onSubmit"
    >
      <view class="cardBox">
        <!-- 众包信息 -->
        <view class="content">
          <view class="content-title">众包信息</view>

          <FormInput
            v-model="formData.crowdSourcingOrderNo"
            label="众包单编号"
            prop="crowdSourcingOrderNo"
            :isRequired="true"
            placeholder="请输入众包单编号"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
            @blur="getOrderDetail"
          />

          <FormInput
            v-model="formData.crowdsourcingName"
            label="众包名称"
            prop="crowdsourcingName"
            :isRequired="true"
            placeholder="众包名称"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="formData.providerName"
            label="所属服务站"
            prop="providerName"
            :isRequired="true"
            placeholder="所属服务站"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="formData.customerTenantName"
            label="对应客户商"
            prop="customerTenantName"
            :isRequired="true"
            placeholder="对应客户商"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="true"
          />

          <FormInput
            v-model="formData.customerName"
            label="对应网点"
            prop="customerName"
            :isRequired="true"
            placeholder="对应网点"
            labelPosition="left"
            labelWidth="90"
            :border="'none'"
            :borderBottom="false"
          />
        </view>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-btn">
        <uv-button
          type="primary"
          :loading="submitting"
          :disabled="submitting"
          @click="onSubmit"
          customStyle="width:600rpx; height: 88rpx; font-size: 32rpx; border-radius: 50rpx;"
        >
          {{ submitting ? '同步中...' : '确认' }}
        </uv-button>
      </view>
    </uv-form>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import FormInput from '@/components/form/formInput.vue'

defineOptions({
  name: 'SyncToCrowdsourcing',
})

// 响应式数据
const formRef = ref()
const submitting = ref(false)
const orderNo = ref('')

// 表单数据
const formData = reactive({
  crowdSourcingOrderNo: '',
  crowdsourcingName: '',
  providerName: '',
  customerTenantName: '',
  customerName: '',
  providerId: '',
  customerTenantId: '',
})

// 表单验证规则
const rules = reactive({
  crowdSourcingOrderNo: [{ required: true, message: '请输入众包单编号', trigger: 'blur' }],
  crowdsourcingName: [{ required: true, message: '请输入众包名称', trigger: 'blur' }],
  providerName: [{ required: true, message: '请输入服务站', trigger: 'blur' }],
  customerTenantName: [{ required: true, message: '请输入对应客户商', trigger: 'blur' }],
  customerName: [{ required: true, message: '请输入对应网点', trigger: 'blur' }],
})

// 提交表单
const onSubmit = async () => {
  try {
    // 表单验证
    await formRef.value.validate()

    // 检查必要字段
    if (!formData.crowdSourcingOrderNo) {
      uni.showToast({
        title: '请输入众包单编号',
        icon: 'none',
      })
      return
    }

    if (!formData.providerId) {
      uni.showToast({
        title: '请先获取众包单详情',
        icon: 'none',
      })
      return
    }

    submitting.value = true
    uni.showLoading({ title: '同步中...' })

    const res = await httpPost('/drsp_elf/crowdSourcing/equipment/sync', {
      orderNo: orderNo.value,
      crowdSourcingOrderNo: formData.crowdSourcingOrderNo,
      providerId: formData.providerId,
    })

    if (res.code === 0) {
      uni.hideLoading()
      uni.showToast({
        title: '同步成功',
        icon: 'success',
        duration: 1000,
        success: () => {
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        },
      })
    } else {
      uni.hideLoading()
      uni.showToast({
        title: res.message || '同步失败',
        icon: 'none',
      })
    }
  } catch (error: any) {
    console.error('同步失败:', error)
    uni.hideLoading()
    // 与原页面保持一致，不显示具体错误信息
  } finally {
    submitting.value = false
  }
}

// 获取订单详情
const getOrderDetail = async () => {
  if (!formData.crowdSourcingOrderNo) {
    // 如果众包单编号为空，清空其他字段
    formData.crowdsourcingName = ''
    formData.providerName = ''
    formData.customerTenantName = ''
    formData.customerName = ''
    formData.providerId = ''
    formData.customerTenantId = ''
    return
  }

  try {
    uni.showLoading({ title: '详情获取中...' })

    const res = await httpGet('/drsp_elf/crowdSourcing/order/detail', {
      orderNo: formData.crowdSourcingOrderNo,
    })

    if (res.code === 0 && res.data) {
      const data = res.data
      formData.crowdsourcingName = data.name || ''
      formData.providerName = data.providerName || ''
      formData.customerTenantName = data.customerTenantName || ''
      formData.customerName = data.customerName || ''
      formData.providerId = data.providerId || ''
      formData.customerTenantId = data.customerTenantId || ''
    } else {
      uni.showToast({
        title: res.message || '获取详情失败',
        icon: 'none',
      })
      // 获取失败时清空字段
      formData.crowdsourcingName = ''
      formData.providerName = ''
      formData.customerTenantName = ''
      formData.customerName = ''
      formData.providerId = ''
      formData.customerTenantId = ''
    }
  } catch (error: any) {
    console.error('获取详情失败:', error)
    // 获取失败时清空字段，但不显示错误提示（与原页面保持一致）
    formData.crowdsourcingName = ''
    formData.providerName = ''
    formData.customerTenantName = ''
    formData.customerName = ''
    formData.providerId = ''
    formData.customerTenantId = ''
  } finally {
    uni.hideLoading()
  }
}

// 生命周期
onLoad((options) => {
  // 获取路由参数
  orderNo.value = options?.orderNo || ''
  console.log('路由参数 orderNo:', orderNo.value)
})
</script>

<style lang="scss" scoped>
.crowdsourcing-selection {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  :deep(.uv-form) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}

.cardBox {
  padding: 0;
  margin: 0;
  padding: 20rpx 32rpx 40rpx; // 0.2667rem * 75 = 20rpx, 0.4267rem * 75 = 32rpx, 0.5333rem * 75 = 40rpx
  flex: 1;
  overflow-y: auto;
  background-color: transparent;
  border-radius: 20rpx; // 0.2667rem * 75 = 20rpx
}

.content {
  background-color: #fff;
  margin-bottom: 40rpx; // 0.5333rem * 75 = 40rpx
  border-radius: 10rpx; // 0.1333rem * 75 = 10rpx
  overflow: hidden;
}

.content-title {
  font-size: 32rpx; // 0.4267rem * 75 = 32rpx
  font-family: PingFangSC-Bold;
  position: relative;
  padding: 40rpx 32rpx 12rpx; // 0.5333rem * 75 = 40rpx, 0.4267rem * 75 = 32rpx, 0.2667rem * 75 = 20rpx
  padding-left: 52rpx; // 26px * 2 = 52rpx (假设原来是26px)
  font-weight: bold;

  &::before {
    content: '';
    position: absolute;
    left: 32rpx; // 0.4267rem * 75 = 32rpx
    top: 46rpx;
    width: 4rpx; // 0.0533rem * 75 = 4rpx
    height: 32rpx; // 0.4267rem * 75 = 32rpx
    background-color: #007aff; // 使用主题色
  }
}

.bottom-btn {
  width: 100%;
  background-color: #fff;
  height: 144rpx;
  padding: 32rpx; // var(--padding) 通常是32rpx
  box-sizing: border-box;
  box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  position: sticky;
  bottom: 0;
  z-index: 10;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

// 深度选择器样式
:deep(.uv-form-item__label) {
  color: #666;
  font-size: 28rpx;
}

:deep(.uv-form-item__body) {
  padding-left: 10rpx 0;
}

:deep(.uv-form-item--required .uv-form-item__label::before) {
  content: '*';
  color: red;
  margin-right: 8rpx;
}

:deep(.uv-input) {
  background-color: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

// 表单项边框样式
:deep(.uv-form-item) {
  // border-bottom: 1rpx solid #ebeef5;
  padding: 0rpx 32rpx 0 40rpx;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}
</style>
