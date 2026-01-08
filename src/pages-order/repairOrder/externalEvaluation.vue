<route lang="json5">
{
  style: {
    navigationBarTitleText: '外部验收',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="external-evaluation" v-if="!isSuccess">
    <view class="external-evaluation-page contentCard">
      <uv-form
        ref="formRef"
        :model="params"
        :rules="rules"
        labelPosition="left"
        :labelStyle="{ fontSize: '28rpx', color: '#333', padding: 0 }"
      >
        <!-- 评分部分 -->
        <uv-form-item>
          <view>
            <view class="fc mtb-10">
              <text class="comLabel">响应速度</text>
              <uv-rate
                class="mr-10"
                v-model="params.speed"
                activeColor="#ffd21e"
                inactiveColor="#eee"
              />
              <text class="comtext" v-if="params.speed">
                {{ commentMap[params.speed] }}
              </text>
            </view>
            <view class="fc mtb-10">
              <text class="comLabel">服务态度</text>
              <uv-rate
                class="mr-10"
                v-model="params.attitude"
                activeColor="#ffd21e"
                inactiveColor="#eee"
              />
              <text class="comtext" v-if="params.attitude">
                {{ commentMap[params.attitude] }}
              </text>
            </view>
            <view class="fc mtb-10">
              <text class="comLabel">服务质量</text>
              <uv-rate
                class="mr-10"
                v-model="params.quality"
                activeColor="#ffd21e"
                inactiveColor="#eee"
              />
              <text class="comtext" v-if="params.quality">
                {{ commentMap[params.quality] }}
              </text>
            </view>
          </view>
        </uv-form-item>

        <!-- 说明输入 -->
        <FormTextarea
          v-model="params.sign"
          label="验收说明"
          prop="sign"
          labelPosition="top"
          :maxlength="120"
          placeholder="请填写验收说明"
          :count="true"
          yPadding="20rpx"
        />

        <!-- 图片上传 -->
        <ImageUpload
          v-model="params.commentFileUrls"
          label="验收图片"
          labelPosition="top"
          :maxCount="9"
          :borderBottom="true"
        />
      </uv-form>

      <!-- 签名弹框 -->
      <SignaturePad
        ref="signaturePadRef"
        :isShow="isShowSubmit"
        @update:isShow="isShowSubmit = $event"
        @confirm="onConfirm"
      >
        <uv-form class="flex" style="height: 70px" ref="signForm" :rules="signRules">
          <FormInput
            v-model="userName"
            :clearable="true"
            label="姓名："
            class="user-name"
            inputAlign="left"
            :maxlength="120"
            placeholder="请输入姓名"
            prop="userName"
            :isRequired="true"
          />
        </uv-form>
      </SignaturePad>
    </view>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc">
      <uv-button
        type="primary"
        round
        color="#4080ff"
        :customStyle="{
          borderRadius: '50rpx',
          width: `calc(100% - 40rpx)`,
          marginRight: '0rpx',
        }"
        @click="submit"
      >
        验收
      </uv-button>
    </view>
  </view>
  <view v-else class="empty">
    <uv-empty class="image" :image="successImage" description="验收成功" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { commentMap } from '@/utils/enums'
import { useUserStore } from '@/store/user'
import { IMG_BASE_URL } from '@/utils/constants'
import FormTextarea from '@/components/form/formTextarea.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import SignaturePad from '@/components/SignaturePad.vue'
import FormInput from '@/components/form/formInput.vue'

// 定义组件名称
defineOptions({
  name: 'ExternalEvaluation',
})

// 响应式数据
const formRef = ref()
const signaturePadRef = ref()
const signForm = ref()
const isShowSubmit = ref(false) // 是否显示签名弹框
const isSuccess = ref(false) // 是否验收成功
const userName = ref('') // 用户名
const orderDetail = ref({}) // 订单详情

// 表单数据
const params = ref({
  speed: 0,
  attitude: 0,
  quality: 0,
  sign: '',
  commentFileUrls: [],
})

// 表单验证规则
const rules = ref({
  sign: [{ required: false, message: '请填写验收说明', trigger: 'blur' }],
})

// 签名表单验证规则
const signRules = ref({
  userName: [{ required: true, message: '请填写姓名', trigger: 'blur' }],
})

// 路由参数
let orderNo = ''
let from = ''

// 成功图片
const successImage = computed(() => {
  return IMG_BASE_URL + '/order/ok-c.png'
})

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 方法
// 获取详情
const getDetail = async () => {
  try {
    const res = await httpGet('/drsp_elf/bank/order/detail', {
      orderNo,
    })
    orderDetail.value = res.data
  } catch (error) {
    console.error('获取订单详情失败:', error)
  }
}

// 提交验收
const submit = async () => {
  if (!params.value.speed) {
    uni.showToast({
      title: '响应速度未打分',
      icon: 'none',
    })
    return
  }
  if (!params.value.attitude) {
    uni.showToast({
      title: '服务态度未打分',
      icon: 'none',
    })
    return
  }
  if (!params.value.quality) {
    uni.showToast({
      title: '服务质量未打分',
      icon: 'none',
    })
    return
  }

  // 打开签名弹框
  console.log('打开签名弹窗')
  if (signaturePadRef.value) {
    signaturePadRef.value.openPopup()
  } else {
    isShowSubmit.value = true
  }
}

// 签名确认
const onConfirm = async (file: any) => {
  if (!file) {
    uni.showToast({
      title: '请签名!',
      icon: 'none',
    })
    return
  }

  // 验证姓名是否填写
  if (!userName.value) {
    uni.showToast({
      title: '请填写姓名',
      icon: 'none',
    })
    return
  }

  try {
    uni.showLoading({
      title: '验收提交中',
    })

    const commentFileUrls = params.value.commentFileUrls.map((item: any) => item.url || item) || []

    await httpPost('/drsp_elf/bank/order/comment', {
      ...params.value,
      name: userName.value,
      orderNo,
      signUrl: file.url,
      commentFileUrls,
    })

    uni.showToast({
      title: '提交成功',
      icon: 'success',
    })

    // 设置成功状态
    uni.setStorageSync('isSuccess', '1')
    isSuccess.value = true

    // 延迟一段时间后可以自动返回
    setTimeout(() => {
      // 可以根据需要决定是否自动返回
      // uni.navigateBack()
    }, 2000)
  } catch (error) {
    console.error('验收提交失败:', error)
    uni.showToast({
      title: '提交失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
    isShowSubmit.value = false
  }
}

// 页面加载时获取路由参数
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  console.log('获取到路由参数:', options)
  orderNo = options.orderNo || ''
  from = options.from || ''

  console.log('获取到的路由参数:', { orderNo, from })

  // 检查是否已经验收成功
  const successFlag = uni.getStorageSync('isSuccess')
  isSuccess.value = successFlag === '1'

  // 获取订单详情
  if (orderNo) {
    getDetail()
  }
})

// 页面卸载时清理状态
onUnmounted(() => {
  // 可以根据需要决定是否清除成功状态
  // uni.removeStorageSync('isSuccess')
})
</script>

<style lang="scss" scoped>
.external-evaluation {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx; // 底部按钮高度

  .external-evaluation-page {
    flex: 1;
    margin: 20rpx; // 0.2667rem * 75 = 20rpx
    margin-bottom: 40rpx; // 0.5333rem * 75 = 40rpx
    background: #fff;
    border-radius: 16rpx;
  }
}

.empty {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mr-10 {
  margin-right: 20rpx; // 0.2667rem * 75 = 20rpx
}

.mtb-10 {
  margin: 20rpx 0; // 0.2667rem * 75 = 20rpx
}

.comLabel {
  width: 140rpx; // 1.8667rem * 75 = 140rpx
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-weight: 400;
  color: #666666;
  margin-right: 20rpx; // 0.2667rem * 75 = 20rpx
}

.comtext {
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-weight: 400;
  color: #999999;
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

// 深度选择器样式
:deep(.uv-form) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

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

:deep(.uv-form-item) {
  padding: 0rpx 32rpx 0 40rpx;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}

// 签名弹框内的表单样式
:deep(.user-name .uv-input__body) {
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  padding-left: 5px;
  width: 200px;
}

:deep(.user-name .uv-form-item__label) {
  width: 55px !important;
}

:deep(.user-name .uv-form-item__error-message) {
  width: 200px;
}

:deep(.uv-form) {
  position: relative;
}

:deep(.uv-input__control) {
  color: #969799;
}

:deep(.user-name .uv-form-item--error .uv-input__control),
:deep(.uv-form-item--error .uv-input__control::placeholder) {
  color: #d9d9d9;
}
</style>
