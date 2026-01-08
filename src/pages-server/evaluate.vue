<route lang="json5">
{
  style: {
    navigationBarTitleText: '验收',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="evaluateCompontent">
    <view class="evaluateCompontent-page contentCard">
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
          label="说明"
          prop="sign"
          labelPosition="top"
          :maxlength="120"
          placeholder="请填写说明"
          :count="true"
          yPadding="20rpx"
        />

        <!-- 图片上传 -->
        <ImageUpload
          v-model="params.commentFileUrls"
          label="图片备注"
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
      />
    </view>

    <!-- 底部按钮 -->
    <view class="bottomBtn fcc">
      <view class="back_btn fcc" @click="submit">验收</view>

      <!-- <uv-button
        v-if="type != 'engineeringServices'"
        type="primary"
        round
        color="#4080ff"
        :customStyle="{
          borderRadius: '50rpx',
          width: `calc(100% - 200rpx)`,
          marginLeft: '20rpx',
        }"
        @click="goReturn"
      >
        退回
      </uv-button> -->
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpPost } from '@/utils/http'
import { commentMap } from '@/utils/enums'
import { useUserStore } from '@/store/user'
import FormTextarea from '@/components/form/formTextarea.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import SignaturePad from '@/components/SignaturePad.vue'

// 定义组件名称
defineOptions({
  name: 'EvaluateCompontent',
})

// 响应式数据
const formRef = ref()
const signaturePadRef = ref()
const isShowSubmit = ref(false) // 是否显示签名弹框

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
  sign: [{ required: false, message: '请填写说明', trigger: 'blur' }],
})

// 路由参数
let orderNo = ''
let from = ''
let type = ''

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 方法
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

  try {
    uni.showLoading({
      title: '验收提交中',
    })
    const userInfo = getUserInfo()
    const commentFileUrls = params.value.commentFileUrls.map((item: any) => item.url || item) || []

    await httpPost('/drsp_elf/order/comment', {
      ...params.value,
      name: userInfo.name,
      phone: userInfo.phone,
      orderNo,
      signUrl: file.url,
      commentFileUrls,
    })

    uni.showToast({
      title: '提交成功',
      icon: 'success',
    })

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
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

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 去退回页面
const goReturn = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/returnOrder?orderNo=${orderNo}&type=${type}`,
  })
}

// 页面加载时获取路由参数
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  console.log('获取到路由参数:', options)
  orderNo = options.orderNo || ''
  from = options.from || ''
  type = options.type || ''

  console.log('获取到的路由参数:', { orderNo, from, type })
})
</script>
<style lang="scss" scoped>
.evaluateCompontent {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding-bottom: 120rpx; // 底部按钮高度
  background-color: #f5f5f5;

  .evaluateCompontent-page {
    flex: 1;
    margin: 20rpx; // 0.2667rem * 75 = 20rpx
    margin-bottom: 40rpx; // 0.5333rem * 75 = 40rpx
    background: #fff;
    border-radius: 16rpx;
    // padding: 32rpx;
  }
}

.mr-10 {
  margin-right: 20rpx; // 0.2667rem * 75 = 20rpx
}

.star {
  &:before {
    color: red;
    content: '*';
  }
}

.mtb-10 {
  margin: 20rpx 0; // 0.2667rem * 75 = 20rpx
}

.comLabel {
  width: 140rpx; // 1.8667rem * 75 = 140rpx
  margin-right: 20rpx; // 0.2667rem * 75 = 20rpx
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-weight: 400;
  color: #666666;
}

.comtext {
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-weight: 400;
  color: #999999;
}

.bottomBtn {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  width: 100%;
  height: 144rpx;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.09);
  .back_btn {
    width: 548rpx;
    height: 80rpx;
    font-size: 32rpx;
    font-weight: 500;
    color: #ffffff;
    background: #3c9cff;
    border-radius: 48rpx;
  }
}
// .bottomBtn {
//   position: fixed;
//   bottom: 0;
//   left: 0;
//   width: 100%;
//   background-color: #fff;
//   height: 144rpx;
//   padding: 30rpx;
//   box-sizing: border-box;
//   box-shadow: 0px -4rpx 8rpx 0px rgba(0, 0, 0, 0.09);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   z-index: 999;
// }
/* 样式类名对应的样式 */
.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fbe {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.fec {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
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
  display: flex;
  flex: 1;
  flex-direction: column;
}

:deep(.uv-form-item__label) {
  font-size: 28rpx;
  color: #666;
}

:deep(.uv-form-item__body) {
  padding-left: 10rpx 0;
}

:deep(.uv-form-item--required .uv-form-item__label::before) {
  margin-right: 8rpx;
  color: red;
  content: '*';
}

:deep(.uv-form-item) {
  padding: 0rpx 32rpx 0 40rpx;
}

:deep(.uv-form-item:last-child) {
  border-bottom: none;
}
</style>
