<route lang="json5">
{
  style: {
    navigationBarTitleText: '入驻邀请',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>

<template>
  <view class="page-container">
    <!-- 页面头部 -->
    <view class="header-section">
      <view class="page-title">租户邀请信息</view>
      <view class="history-btn" @click="onViewHistory">查看历史</view>
    </view>

    <!-- 内容区域 -->
    <view class="content-area">
      <!-- 加载状态 -->
      <view v-if="isLoading" class="loading-state">
        <view class="loading-content">
          <view class="loading-text">正在获取邀请信息...</view>
        </view>
      </view>

      <!-- 有邀请信息时显示 -->
      <view v-else-if="hasInvitation" class="invitation-card">
        <!-- 企业信息 -->
        <view class="company-info">
          <view class="company-header">
            <view class="company-icon">
              <view class="i-carbon-building" style="font-size: 40rpx; color: #4080ff;"></view>
            </view>
            <view class="company-details">
              <view class="company-name">{{ invitationInfo.tenantName }}</view>
              <view class="company-code">
                <!-- <view class="code-icon"></view> -->
                <text>{{ invitationInfo.tenantId }}</text>
              </view>
            </view>
            <view class="company-logo">
              <image
                :src="invitationInfo.logo"
                class="logo-image"
                mode="aspectFit"
              />
            </view>
          </view>
        </view>

        <!-- 地址信息 -->
        <view class="address-section">
          <LocationItemLine
            label="联系地址"
            :content="invitationInfo.address"
            :locationTitle="invitationInfo.tenantName"
          />
        </view>

        <!-- 邀请人信息 -->
        <view class="inviter-section">
          <PhoneItemLine
            label="邀请人"
            :content="invitationInfo.creatorName"
            :phone="invitationInfo.creatorContactTel"
            :isShowPhone="false"
          />
          <ItemLine
            label="邀请时间"
            :content="invitationInfo?.createTime"
          />
        </view>

        <!-- 操作按钮 -->
        <view class="action-buttons">
          <view class="btn-decline" @click="onDeclineInvitation">忽略邀请</view>
          <view class="btn-accept" @click="onAcceptInvitation">接受邀请</view>
        </view>
      </view>

      <!-- 无邀请信息时显示 -->
      <view v-else-if="!isLoading" class="empty-state">
        <view class="empty-content">
          <view class="empty-text">暂未企业租户邀请，</view>
          <view class="empty-text">可去申请入驻企业工程师</view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <bottomBtn label="去申请入驻企业" @click="onApplySettleIn" />

    <!-- 忽略邀请弹窗 -->
    <uv-modal
      ref="declineModal"
      :show="false"
      title="系统提示："
      content="你将忽略该企业租户的入驻邀请。"
      :showCancelButton="true"
      cancelText="返回"
      confirmText="忽略邀请"
      @confirm="confirmDecline"
      @cancel="closeDeclineModal"
    ></uv-modal>

    <!-- 接受邀请弹窗 -->
    <uv-modal
      ref="acceptModal"
      :show="false"
      title="系统提示："
      :content="`你将入驻${invitationInfo.tenantName}租户。`"
      :showCancelButton="true"
      cancelText="返回"
      confirmText="接受邀请"
      @confirm="confirmAccept"
      @cancel="closeAcceptModal"
    ></uv-modal>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { httpPost } from '@/utils/http'
import { OrderStatus } from '@/utils/enums'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
// @ts-ignore
import bottomBtn from '@/components/button/bottomBtn.vue'
import { formatDate } from '@/utils'

// 定义邀请信息数据类型
interface InvitationRecord {
  address: string
  contactTel: string
  createTime: string
  creatorContactTel: string
  creatorName: string
  memo: string
  modifierName: string
  modifyTime: string
  realName: string
  sex: number
  status: string
  statusDesc: string
  tenantId: number
  tenantName: string
  userId: number
  verified: number
  logo: string
}

// 定义接口响应类型
interface InvitationResponse {
  code: number
  data: InvitationRecord[]
  msg: string
  success: boolean
}

// 页面状态
const hasInvitation = ref(false) // 控制是否有邀请信息，true显示邀请信息，false显示空状态
const isLoading = ref(true) // 加载状态

// Modal引用
const declineModal = ref()
const acceptModal = ref()

// 邀请信息数据
const invitationInfo = reactive({
  tenantName: '', // 租户名称
  tenantId: '', // 租户ID
  logo: '', // 公司logo图片路径
  address: '', // 租户地址
  creatorName: '', // 创建人名称
  creatorContactTel: '', // 创建人联系方式
  createTime: '' // 创建时间
})

// 用户信息
let userStore: any = null
const storeUserInfo = computed(() => {
  if (!userStore) {
    userStore = useUserStore()
  }
  return userStore.userInfo
})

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
    if (!userStore) {
      userStore = useUserStore()
    }
    return storeUserInfo.value
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return {}
  }
}

// 获取邀请信息数据
const getInvitationInfo = async () => {
  try {
    isLoading.value = true
    const userInfo = getUserInfo()

    if (!userInfo.userId) {
      console.error('用户ID不存在')
      hasInvitation.value = false
      isLoading.value = false
      return
    }

    const params = {
      userId: userInfo.userId,
      status: 'READY_APPROVE',
      type: "INVITE"
    }

    const res: InvitationResponse = await httpPost('/drsp_operation/user/tenant/record/list', params)

    if (res.code === 0 && res.data && res.data.length > 0) {
      // 取第一条待审批的邀请记录
      const record = res.data[0]

      // 更新邀请信息
      Object.assign(invitationInfo, {
        tenantName: record.tenantName || '',
        tenantId: record.tenantId?.toString() || '',
        address: record.address || '',
        creatorName: record.creatorName || '',
        creatorContactTel: record.creatorContactTel || '',
        createTime: (record.createTime && formatDate(record.createTime, 'yyyy-MM-dd hh:mm')) || '',
        logo: record.logo || ''
      })

      hasInvitation.value = true
    } else {
      // 没有待审批的邀请信息
      hasInvitation.value = false
      console.log('暂无待审批的邀请信息')
    }
  } catch (error) {
    console.error('获取邀请信息失败:', error)
    hasInvitation.value = false
    uni.showToast({
      title: '获取邀请信息失败',
      icon: 'none'
    })
  } finally {
    isLoading.value = false
  }
}

// 查看历史
const onViewHistory = () => {
  console.log('查看历史')
  uni.navigateTo({
    url: '/pages-settledin/history/index',
    success: () => {
      console.log('跳转到历史页面成功')
    },
    fail: (err) => {
      console.error('跳转到历史页面失败:', err)
      uni.showToast({
        title: '跳转失败',
        icon: 'none'
      })
    }
  })
}

// PhoneItemLine组件会自动处理电话拨打功能，所以删除了onContactInviter方法

// 忽略邀请
const onDeclineInvitation = () => {
  declineModal.value.open()
}

// 接受邀请
const onAcceptInvitation = () => {
  acceptModal.value.open()
}

// 关闭忽略邀请弹窗
const closeDeclineModal = () => {
  declineModal.value.close()
}

// 关闭接受邀请弹窗
const closeAcceptModal = () => {
  acceptModal.value.close()
}

// 确认邀请操作
const confirmInvitation = async (isAccept: boolean) => {
  const modal = isAccept ? acceptModal.value : declineModal.value
  const actionText = isAccept ? '接受邀请' : '忽略邀请'
  const successText = isAccept ? '已接受邀请' : '已忽略邀请'

  console.log(actionText)
  modal.close()

  uni.showLoading({ title: '处理中...' })

  const params = {
    tenantId: invitationInfo.tenantId,
    passFlag: isAccept // 接受邀请为true，忽略邀请为false
  }

  const res = await httpPost('/drsp_operation/user/tenant/engineer/confirm', params)

  uni.hideLoading()

  if (res.code === 0) {
    uni.showToast({
      title: successText,
      icon: 'success'
    })

    hasInvitation.value = false

    setTimeout(() => {
      uni.navigateTo({
        url: '/pages-settledin/history/index'
      })
    }, 1500)
  }
}

// 确认忽略邀请
const confirmDecline = () => confirmInvitation(false)

// 确认接受邀请
const confirmAccept = () => confirmInvitation(true)

// 申请入驻企业
const onApplySettleIn = () => {
  console.log('申请入驻企业')
  uni.navigateTo({
    url: '/pages-settledin/settleIn/index',
    success: () => {
      console.log('跳转到申请入驻页面成功')
    },
    fail: (err) => {
      console.error('跳转到申请入驻页面失败:', err)
      uni.showToast({
        title: '跳转失败',
        icon: 'none'
      })
    }
  })
}

// 页面加载
onLoad((options) => {
  console.log('页面参数:', options)
  // 根据参数判断是否有邀请信息
  // hasInvitation.value = options.hasInvitation !== 'false'
})

// 页面挂载
onMounted(async () => {
  getUserInfo()
  getRouteParams()
  // 获取邀请信息
  await getInvitationInfo()
})

// 页面显示时重新获取邀请信息
onShow(async () => {
  // 重新获取邀请信息，确保数据是最新的
  await getInvitationInfo()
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

.header-section {
  background-color: #ffffff;
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f0f0f0;
}

.page-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.history-btn {
  font-size: 28rpx;
  color: #4080ff;
}

.content-area {
  flex: 1;
  padding: 32rpx;
  overflow-y: auto;
}

.invitation-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
}

.company-info {
  margin-bottom: 32rpx;
}

.company-header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.company-icon {
  width: 80rpx;
  height: 80rpx;
  background-color: #f0f8ff;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}

.company-details {
  flex: 1;
}

.company-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
}

.company-code {
  font-size: 24rpx;
  color: #999999;
  display: flex;
  align-items: center;
}

.code-icon {
  width: 24rpx;
  height: 24rpx;
  background-color: #4080ff;
  border-radius: 4rpx;
  margin-right: 12rpx;
}

.company-logo {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  overflow: hidden;
  // background-color: #f5f5f5; 
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-image {
  width: 60rpx;
  height: 60rpx;
}

.address-section {
  margin-bottom: 32rpx;
}

.inviter-section {
  margin-bottom: 40rpx;
}

/* 邀请时间现在使用ItemLine组件，不需要自定义样式 */

.action-buttons {
  display: flex;
  gap: 24rpx;
}

.btn-decline,
.btn-accept {
  flex: 1;
  height: 64rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 500;
}

.btn-decline {
  background-color: #ffffff;
  color: #3c9cff;
  border: 2rpx solid #3c9cff;
}

.btn-accept {
  background-color: #3c9cff;
  color: #ffffff;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60vh;
}

.loading-content {
  text-align: center;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
  line-height: 40rpx;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60vh;
}

.empty-content {
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
  line-height: 40rpx;
}

/* 底部按钮现在使用bottomBtn组件，不需要自定义样式 */

/* 使用uv-modal自带的按钮，不需要自定义modal样式 */
</style>