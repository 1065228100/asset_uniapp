<route lang="json5">
{
  style: {
    navigationBarTitleText: '入驻申请',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="page-container">
    <!-- 内容区域 -->
    <view class="content-area">
      <!-- 步骤1：输入企业信用代码 -->
      <view class="step-section">
        <view class="step-header">
          <view class="step-number">1</view>
          <view class="step-title">通过输入企业信用代码，查询。</view>
        </view>

        <view class="step-content">
          <uv-form ref="formRef" :model="formData" labelPosition="top">
            <FormInput
              v-model="formData.creditCode"
              label="统一社会信用代码："
              placeholder="请输入统一社会信用代码"
              :isRequired="true"
              prop="creditCode"
              :maxlength="18"
              :clearable="true"
            />
          </uv-form>

          <view class="query-btn" @click="onQueryCompany">查询</view>
        </view>
      </view>

      <!-- 步骤2：确认查询结果 -->
      <view class="step-section" v-if="queryResult.companyName">
        <view class="step-header">
          <view class="step-number">2</view>
          <view class="step-title">确认查询结果</view>
        </view>

        <view class="step-content">
          <view class="result-item">
            <view class="result-label">企业名称：</view>
            <view class="result-value">{{ queryResult.companyName }}</view>
          </view>

          <view class="result-item">
            <view class="result-label">地址信息：</view>
            <view class="result-value">{{ queryResult.address?.replace(/\$/g, '') || '' }}</view>
          </view>
        </view>
      </view>

      <!-- 步骤3：提交申请 -->
      <view class="step-section" v-if="queryResult.companyName">
        <view class="step-header">
          <view class="step-number">3</view>
          <view class="step-title">提交申请</view>
        </view>

        <view class="step-content">
          <view class="submit-tip">点击提交申请，即可完成租户企业入驻申请。</view>
        </view>
      </view>
    </view>

    <!-- 底部提交按钮 -->
    <bottomBtn
      v-if="queryResult.companyName"
      label="提交申请"
      @click="onSubmitApplication"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { httpGet, httpPost } from '@/utils/http'
import FormInput from '@/components/form/formInput.vue'
// @ts-ignore
import bottomBtn from '@/components/button/bottomBtn.vue'

// 表单数据
const formData = reactive({
  creditCode: '' // 默认填入示例数据
})

// 表单引用
const formRef = ref(null)

// 查询结果
const queryResult = reactive({
  companyName: '',
  address: '',
  tenantId: null // 添加tenantId字段
})

// 用户信息
const storeUserInfo = ref({})

// 获取路由参数
const getRouteParams = () => {
  try {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = (currentPage as any)?.options || {}
    console.log('路由参数:', options)
    return options
  } catch (error) {
    console.error('获取路由参数失败:', error)
    return {}
  }
}

// 获取用户信息
const getUserInfo = () => {
  try {
    const userStore = useUserStore()
    storeUserInfo.value = userStore.userInfo
    return storeUserInfo.value
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return {}
  }
}

// 查询企业信息
const onQueryCompany = async () => {
  if (!formData.creditCode) {
    uni.showToast({
      title: '请输入统一社会信用代码',
      icon: 'none'
    })
    return
  }

  // 验证信用代码格式（简单验证）
  if (formData.creditCode.length < 15) {
    uni.showToast({
      title: '请输入正确的统一社会信用代码',
      icon: 'none'
    })
    return
  }

  uni.showLoading({
    title: '查询中...'
  })

  const res = await httpGet('/drsp_operation/tenant/info_with_credit_code', {
    creditCode: formData.creditCode
  })

  uni.hideLoading()

  if (res.code === 0 && res.data) {
    // 使用接口返回的字段
    queryResult.companyName = res.data.tenantName || ''
    queryResult.address = res.data.address || ''
    queryResult.tenantId = res.data.tenantId // 保存tenantId用于后续提交

    uni.showToast({
      title: '查询成功',
      icon: 'success'
    })
  } else {
    uni.showToast({
      title: res.msg || '查询失败，请重试',
      icon: 'none'
    })
    console.error('查询企业信息失败:', res)
  }
}

// 提交申请
const onSubmitApplication = () => {
  uni.showModal({
    title: '确认提交',
    content: '确定要提交入驻申请吗？',
    success: (res) => {
      if (res.confirm) {
        submitApplication()
      }
    }
  })
}

// 执行提交申请
const submitApplication = async () => {
  // 检查必要参数
  if (!queryResult.tenantId) {
    uni.showToast({
      title: '缺少租户信息，请重新查询',
      icon: 'none'
    })
    return
  }

  uni.showLoading({
    title: '提交中...'
  })

  const res = await httpPost('/drsp_operation/user/tenant/engineer/onboarding', {
    tenantId: queryResult.tenantId
  })

  uni.hideLoading()

  if (res.code === 0) {
    uni.showToast({
      title: '申请提交成功',
      icon: 'success'
    })

    // 可以跳转到申请结果页面或返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    uni.showToast({
      title: res.msg || '提交失败，请重试',
      icon: 'none'
    })
    console.error('提交申请失败:', res)
  }
}

// 页面加载
onLoad((options) => {
  console.log('页面参数:', options)
  // 如果有传入的信用代码，自动填入
  if (options.creditCode) {
    formData.creditCode = options.creditCode
  }
})

// 页面挂载
onMounted(() => {
  getUserInfo()
  getRouteParams()
})
</script>

<style lang="scss" scoped>
.page-container {
  width: 100%;
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.content-area {
  flex: 1;
  padding: 32rpx;
  overflow-y: auto;
}

.step-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 32rpx;
  overflow: hidden;
}

.step-header {
  display: flex;
  align-items: center;
  padding: 32rpx 32rpx 24rpx 32rpx;
  border-left: 8rpx solid #3c9cff;
  background-color: #f8fbff;
  margin-bottom: 18rpx;
}

.step-number {
  width: 48rpx;
  height: 48rpx;
  background-color: #3c9cff;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 600;
  margin-right: 24rpx;
}

.step-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333333;
}

.step-content {
  padding: 0 32rpx 32rpx 32rpx;
}

.query-btn {
  width: 160rpx;
  height: 62rpx;
  background-color: #3c9cff;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 500;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 22rpx;
}

.result-item {
  margin-bottom: 32rpx;
}

.result-label {
  font-size: 28rpx;
  color: #303133;
  margin-bottom: 16rpx;
}

.result-value {
  background-color: #f5f5f5;
  padding: 24rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333333;
  line-height: 1.5;
}

.submit-tip {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
}
</style>