<template>
  <view class="enterprise-card">
    <view class="card-content">
      <view class="enterprise-icon">
        <view class="i-carbon-layers enterprise-icon-svg"></view>
      </view>

      <view class="enterprise-info">
        <text class="enterprise-name">{{ currentCompany.tenantName }}</text>
        <text class="enterprise-industry">{{ currentCompany?.enterpriseTypeName }}</text>
        <text class="enterprise-department">{{ currentCompany?.departmentName }}</text>
        <text class="enterprise-position">{{ currentCompany?.roleNames }}</text>
      </view>

      <view class="switch-btn" @click="openSwitchModal">
        <view class="i-carbon-chevron-right switch-icon"></view>
        <text>切换</text>
      </view>
    </view>

    <!-- 企业切换弹框 -->
    <uv-popup
      ref="switchModal"
      mode="bottom"
      round="32rpx"
      @close="closeSwitchModal"
      @maskClick="closeSwitchModal"
      :overlay="true"
      :custom-style="{ width: '100%' }"
    >
      <view class="company-selector-container">
        <view class="company-selector-header-bg">
          <view class="company-selector-header-title">选择企业</view>
          <view class="closed-button" @click="closeSwitchModal">
            <view class="i-carbon-close closed-button-icon"></view>
          </view>
        </view>

        <scroll-view class="company-selector-list-bg" :scroll-y="true">
          <view v-if="loading" class="loading-container">
            <text class="loading-text">加载中...</text>
          </view>
          <view v-else-if="companies.length === 0" class="empty-data-tip">
            <text>暂无企业数据</text>
          </view>
          <view v-else class="company-list">
            <view
              v-for="company in companies"
              :key="company.tenantId"
              class="company-item"
              :class="{ active: company.tenantId === selectedCompany?.tenantId }"
              @click="selectCompany(company)"
            >
              <view class="company-item-icon">
                <view class="i-carbon-layers company-icon"></view>
              </view>
              <view class="company-item-info">
                <text class="company-item-name">{{ company.tenantName }}</text>
              </view>
              <view
                v-if="company.tenantId === selectedCompany?.tenantId"
                class="selected-indicator"
              >
                <view class="i-carbon-checkmark selected-icon"></view>
              </view>
            </view>
          </view>
        </scroll-view>

        <view class="company-selector-bottom">
          <view class="select-company-bg">
            <view class="select-company-title">已选择：</view>
            <view class="select-company-name">
              {{ selectedCompany?.tenantName || '请选择企业' }}
            </view>
          </view>
          <view class="confirm-button" @click="confirmSwitch">确定</view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup lang="ts" name="CompanySelector">
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 定义emits
const emit = defineEmits<{
  'company-changed': [company: any]
}>()

// 响应式数据
const switchModal = ref()
const selectedCompany = ref<any>(null)
const companies = ref<any[]>([])
const loading = ref(false)

// 获取用户信息 - 在函数内部调用useUserStore，避免初始化问题
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 当前企业信息
const currentCompany = ref({
  tenantId: '',
  tenantName: '请选择企业',
  enterpriseTypeName: '', // 企业类型名称
  departmentName: '', // 部门名称
  roleNames: '', // 角色名称列表
})

// 方法定义
const openSwitchModal = async () => {
  try {
    // 每次打开弹窗时初始化当前用户所在企业的选中状态
    initCurrentTenant()
    await fetchTenantList()
    switchModal.value?.open('bottom')
  } catch (error) {
    console.error('获取企业列表失败:', error)
  }
}

const closeSwitchModal = () => {
  switchModal.value?.close()
  // 关闭弹窗时重置选中状态为当前企业，而不是null
  initCurrentTenant()
}

const selectCompany = (company: any) => {
  selectedCompany.value = { ...company }
}

const confirmSwitch = async () => {
  if (selectedCompany.value && selectedCompany.value.tenantId !== currentCompany.value.tenantId) {
    try {
      await switchTenant(selectedCompany.value.tenantId)
      emit('company-changed', currentCompany.value)
      uni.showToast({
        title: '切换成功',
        icon: 'success',
      })
    } catch (error) {
      console.error('切换企业失败:', error)
      uni.showToast({
        title: '切换失败',
        icon: 'none',
      })
    }
  }
  closeSwitchModal()
}

// 获取企业列表
const fetchTenantList = async () => {
  try {
    loading.value = true
    const userInfo = getUserInfo()
    const userId = userInfo.userId

    if (!userId) {
      uni.showToast({
        title: '用户信息获取失败',
        icon: 'none',
      })
      return
    }

    const res = await httpGet('/drsp_operation/user/tenant/list', { userId })

    if (res?.code === 0 && res.data && Array.isArray(res.data)) {
      companies.value = (res.data as any[]).map((item: any) => ({
        tenantId: item.tenantId,
        tenantName: item.tenantName,
        // 可以根据需要添加其他字段
      }))
    } else {
      uni.showToast({
        title: res?.msg || '获取企业列表失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取企业列表失败:', error)
    uni.showToast({
      title: '获取企业列表失败',
      icon: 'none',
    })
  } finally {
    loading.value = false
  }
}

// 切换企业
const switchTenant = async (tenantId: string) => {
  try {
    const userInfo = getUserInfo()
    const userId = userInfo.userId

    if (!userId) {
      throw new Error('用户信息获取失败')
    }

    const res = await httpPost('/drsp_operation/user/tenant/switch', {
      tenantId,
      userId,
    })

    if (res?.code !== 0) {
      throw new Error(res?.msg || '切换企业失败')
    }

    // 切换成功后，使用返回的用户信息更新存储的用户信息
    if (res.data) {
      const userStore = useUserStore()
      const userData = res.data as any
      userStore.setUserInfo({
        ...userStore.userInfo,
        ...userData,
      })
      currentCompany.value = {
        tenantId: userData?.tenantId,
        tenantName: userData?.tenantName,
        enterpriseTypeName: userData?.enterpriseTypeName,
        departmentName: userData?.departmentName,
        roleNames: userData?.roleNames?.join(',') || '',
      }
    }

    return res
  } catch (error) {
    throw error
  }
}

// 初始化当前用户所在企业
const initCurrentTenant = () => {
  const userInfo = getUserInfo()
  console.log('userInfo.tenantId', userInfo.tenantId)
  if (userInfo.tenantId) {
    // 设置当前企业信息
    currentCompany.value = {
      tenantId: userInfo?.tenantId,
      tenantName: userInfo?.tenantName || '当前企业',
      enterpriseTypeName: userInfo?.enterpriseTypeName,
      departmentName: userInfo?.departmentName,
      roleNames: userInfo?.roleNames?.join(',') || '',
    }
    // 设置默认选中的企业（用于弹窗中显示选中状态）
    selectedCompany.value = {
      tenantId: userInfo?.tenantId,
      tenantName: userInfo?.tenantName || '当前企业',
    }
  }
}

// 组件挂载时初始化
onMounted(() => {
  // 检查用户是否登录
  const userStore = useUserStore()
  if (!userStore.isLogined) {
    console.log('用户未登录，跳过企业信息初始化')
    return
  }

  // 初始化当前企业信息
  initCurrentTenant()
})

// 页面显示时重新初始化企业信息（处理登录后返回的情况）
onShow(() => {
  // 检查用户是否登录
  const userStore = useUserStore()
  if (!userStore.isLogined) {
    console.log('用户未登录，跳过企业信息初始化')
    return
  }

  // 初始化当前企业信息
  initCurrentTenant()
})
</script>

<style lang="scss" scoped>
@import '@/uni.scss';

.enterprise-card {
  width: 100%;
  background: $color-bg-primary;
  border-radius: $radius-xl;
  box-shadow: $shadow-sm;
  border: 1rpx solid $color-border;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

// .enterprise-card:hover {
//   transform: translateY(-2rpx);
//   box-shadow: $shadow-md;
//   border-color: $color-primary;
// }

.card-content {
  display: flex;
  align-items: center;
  padding: $spacing-xl;
  gap: $spacing-lg;
}

.enterprise-icon {
  flex-shrink: 0;
  width: 96rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $color-primary-light;
  border-radius: $radius-xl;
  border: 1rpx solid rgba(0, 122, 255, 0.2);
}

.enterprise-icon-svg {
  width: 56rpx;
  height: 56rpx;
  color: $color-primary;
}

.enterprise-info {
  flex: 1;
  min-width: 0;
}

.enterprise-name {
  font-size: $font-lg;
  font-weight: 600;
  color: $color-text-primary;
  margin: 0 0 $spacing-xs 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  line-height: 1.4;
}

.enterprise-industry {
  font-size: $font-sm;
  color: $color-text-secondary;
  margin: 0 0 $spacing-xs 0;
  display: block;
  line-height: 1.3;
}

.enterprise-department {
  font-size: $font-sm;
  color: $color-primary;
  margin: 0 0 $spacing-xs 0;
  font-weight: 500;
  display: block;
  line-height: 1.3;
}

.enterprise-position {
  font-size: $font-sm;
  color: $color-text-tertiary;
  margin: 0;
  display: block;
  line-height: 1.3;
}

.switch-btn {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-sm $spacing-lg;
  background: $color-primary;
  border: none;
  border-radius: $radius-md;
  color: white;
  font-size: $font-sm;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  box-shadow: $shadow-xs;
}

// .switch-btn:hover {
//   background: #0056cc;
//   transform: translateY(-2rpx);
//   box-shadow: $shadow-md;
// }

.switch-icon {
  width: $spacing-lg;
  height: $spacing-lg;
}

/* 企业选择器弹框样式 - 参考组织选择器样式 */
.company-selector-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 800rpx;
  overflow: hidden;
  background: #fff;

  .company-selector-header-bg {
    box-sizing: border-box;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    width: 100%;
    height: 90rpx;
    padding-left: 30rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(0, 0, 0, 0.06);

    .company-selector-header-title {
      flex-grow: 1;
      font-family: PingFangSC-Medium;
      font-size: 30rpx;
      text-align: left;
    }

    .closed-button {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 80rpx;
      height: 60rpx;

      .closed-button-icon {
        width: 36rpx;
        height: 36rpx;
        color: #8c9190;
      }

      &:active {
        opacity: 0.7;
      }
    }
  }

  .company-selector-list-bg {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    height: calc(100% - 220rpx) !important;
    padding-top: 20rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(0, 0, 0, 0.06);

    .loading-container {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 200rpx;

      .loading-text {
        font-size: 32rpx;
        color: #999;
      }
    }

    .empty-data-tip {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: 40rpx 0;
      font-size: 32rpx;
      color: #999;
    }

    .company-list {
      padding: 0 20rpx;
    }

    .company-item {
      display: flex;
      align-items: center;
      padding: 20rpx;
      margin-bottom: 20rpx;
      background: #f8f9fa;
      border: 1rpx solid #e9ecef;
      border-radius: 12rpx;
      cursor: pointer;
      transition: all 0.3s ease;

      &.active {
        background: #e3f2fd;
        border-color: #2196f3;
        box-shadow: 0 2rpx 8rpx rgba(33, 150, 243, 0.2);
      }

      &:active {
        opacity: 0.7;
      }

      .company-item-icon {
        flex-shrink: 0;
        width: 60rpx;
        height: 60rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #2196f3;
        border-radius: 8rpx;
        margin-right: 20rpx;

        .company-icon {
          width: 32rpx;
          height: 32rpx;
          color: #fff;
        }
      }

      .company-item-info {
        flex: 1;
        min-width: 0;

        .company-item-name {
          font-size: 28rpx;
          font-weight: 500;
          color: #333;
          line-height: 1.4;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .selected-indicator {
        flex-shrink: 0;
        width: 40rpx;
        height: 40rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #2196f3;
        border-radius: 50%;

        .selected-icon {
          width: 24rpx;
          height: 24rpx;
          color: #fff;
        }
      }
    }
  }

  .company-selector-bottom {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    flex-shrink: 0;
    align-items: center;
    width: 100%;
    padding: 30rpx;

    .select-company-bg {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
      align-items: center;

      .select-company-title {
        width: 100%;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: #0366ff;
        text-align: left;
      }

      .select-company-name {
        width: 100%;
        margin-top: 16rpx;
        font-family: PingFangSC-Regular;
        font-size: 26rpx;
        color: #999999;
        text-align: left;
      }
    }

    .confirm-button {
      box-sizing: border-box;
      flex-shrink: 0;
      padding: 12rpx 36rpx 10rpx 36rpx;
      font-family: PingFangSC-Medium;
      font-size: 30rpx;
      color: #fff;
      background: #0366ff;
      border-radius: 80rpx;

      &:active {
        opacity: 0.7;
      }
    }
  }
}

/* 微信小程序使用rpx单位已经实现响应式，无需媒体查询 */
</style>
