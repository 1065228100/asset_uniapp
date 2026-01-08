<!-- 使用 type="my" 属性设置我的，其他页面不需要设置，默认为page；推荐使用json5，更强大，且允许注释 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '我的',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="app-container flex flex-col w-full h-full bg-[#F4F5F6]">
    <view class="flex-1 flex flex-col w-full overflow-hidden bg-[#F4F5F6]">
      <ContentBg class="w-full h-full">
        <!-- 未登录状态 -->
        <view v-if="!userStore.isLogined" class="flex flex-col w-full">
          <view
            class="flex flex-col w-full bg-[#fff]"
            :class="['p-[40rpx] box-border rounded-[20rpx] m-[32rpx_0rpx_20rpx_0rpx]']"
            :style="{ marginTop: safeAreaInsets?.top * 2 + 92 + 'rpx' }"
          >
            <view class="flex flex-row w-full items-center mb-[40rpx]">
              <image
                class="shrink-0 w-[108rpx] h-[108rpx] rounded-full"
                src="https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0"
                mode="aspectFill"
              />
              <view class="flex flex-1 flex-col ml-[20rpx]">
                <text class="text-[32rpx] font-bold text-[#333] mb-[8rpx]">未登录</text>
                <text class="text-[26rpx] text-[#999]">登录后查看更多功能</text>
              </view>
            </view>
            <view
              class="flex w-full h-[88rpx] rounded-[44rpx] justify-center items-center shrink-0 bg-[#307efa] text-[#ffffff] text-[30rpx] font-medium active:opacity-80"
              @click="goToLogin"
            >
              立即登录
            </view>
          </view>

          <view class="flex flex-col p-[0rpx_30rpx_0_30rpx] box-border bg-[#fff] rounded-[20rpx]">
            <IconLabelCell
              class="w-full"
              :iconUrl="iconVersion"
              title="当前版本"
              :content="version"
              :disabled="true"
              :show-line="false"
            ></IconLabelCell>
          </view>
          <view class="h-[60rpx] shrink-0"></view>
        </view>

        <!-- 已登录状态 -->
        <view v-else class="flex flex-col w-full">
          <HeaderInfos
            class="flex flex-row w-full"
            :dataObj="userInfo"
            @onInfosClick="onInfosClick"
            @onRealNameClick="onRealNameClick"
            @onEntryProcessClick="onEntryProcessClick"
            @onNoCriminalClick="onNoCriminalClick"
            @onServiceAddressPage="onServiceAddressPage"
            @onSkillCentre="onSkillCentre"
          ></HeaderInfos>
          <Wallet
            v-if="engineerCertification"
            class="mb-[20rpx]"
            :dataObj="accountInfo"
            @extractBalance="extractBalance"
            @totalSpending="totalSpending"
            @totalWithdrawn="totalWithdrawn"
          ></Wallet>
          <view class="flex flex-col p-[0rpx_30rpx_0_30rpx] box-border bg-[#fff] rounded-[20rpx]">
            <IconLabelCell
              v-if="engineerCertification"
              class="w-full"
              :iconUrl="iconPsd"
              title="提现密码设置"
              @on-click="onWithdrawalPasswordSettings"
            ></IconLabelCell>
            <IconLabelCell
              v-if="engineerCertification"
              class="w-full"
              :iconUrl="bankCardIcon"
              title="银行卡管理"
              @on-click="onBankCardClick"
            ></IconLabelCell>
            <IconLabelCell
              class="w-full"
              :iconUrl="iconPsd"
              title="密码设置"
              @on-click="onPsdPage"
            ></IconLabelCell>
            <IconLabelCell
              class="w-full"
              :iconUrl="iconWx"
              title="绑定微信"
              :content="nickname"
              @onClick="onBindWeChat"
            ></IconLabelCell>
            <IconLabelCell
              class="w-full"
              :iconUrl="iconVersion"
              title="当前版本"
              :content="version"
              :disabled="true"
              :show-line="false"
            ></IconLabelCell>
          </view>
          <view
            class="flex w-full h-[94rpx] rounded-[64rpx] justify-center items-center shrink-0"
            :class="['bg-[#ffffff] text-[#333333] text-[30rpx] mt-[40rpx] font-medium']"
            @click="logout()"
          >
            退出登录
          </view>
          <view class="h-[60rpx] shrink-0"></view>
        </view>
      </ContentBg>
    </view>
    <!-- <PageTabbar class="w-full shrink-0"></PageTabbar> -->
  </view>
</template>

<script lang="ts" setup>
// 将逻辑部分暂时为空，只定义必要变量以防止模板报错
import { reactive, toRefs, computed } from 'vue'
import { useUserStore } from '@/store/user'
import HeaderInfos from './components/headerInfos.vue'
import Wallet from './components/wallet.vue'
import IconLabelCell from '@/components/cell/iconLabelCell.vue'
import ContentBg from './components/contentBg.vue'
import PageTabbar from '@/components/tabbar/pageTabbar.vue'
import { Icons } from '@/utils/iconGroups'
import { useMyViewModel } from './viewModel/myViewModel'

const iconPsd = Icons.mineIcons.iconPsd
const iconVersion = Icons.mineIcons.iconVersion
const iconWx = Icons.mineIcons.iconWx

const bankCardIcon = Icons.mineIcons.bankCardIcon

// 获取安全区域信息
const { safeAreaInsets } = uni.getWindowInfo()

// 从store获取用户信息
const userStore = useUserStore()
const state = reactive({
  accountInfo: {} as any,
  userInfo: {} as any,
  version: '',
  validate: false, // 校验是否设置提现密码
})
const { accountInfo, userInfo, version, validate } = toRefs(state)
const { fetchUserInfo, onBindWeChat, onWithdrawalPasswordSettings } = useMyViewModel(
  userStore,
  userInfo,
  accountInfo,
  validate,
)

const nickname = computed(() => {
  if (userInfo.value.bindWeChatWa) {
    return '已绑定'
  }
  return '未绑定'
})

const engineerCertification = computed(() => {
  if (userInfo.value.status === 1 && userInfo.value.userType === 'ENGINEER') {
    return true
  }
  return false
})

const onInfosClick = () => {
  uni.navigateTo({ url: '/pages/myInfos/index' })
}

// 跳转入职流程
function onEntryProcessClick() {
  uni.navigateTo({ url: '/pages-sub/entryProcess/index' })
}

// 提现
function extractBalance() {
  if (!userInfo.value.verifiedFlag) {
    uni.showModal({
      title: '提示',
      content: '未进行实名认证，请确定实名认证',
      success: function (res) {
        if (res.confirm) {
          onRealNameClick()
        }
      },
    })
    return
  }
  if (!validate.value) {
    uni.showModal({
      title: '提示',
      content: '您暂未设置提现密码，请设置提现密码',
      success: function (res) {
        if (res.confirm) {
          onWithdrawalPasswordSettings()
        }
      },
    })
    return
  }

  if (accountInfo.value.amount <= 0) {
    uni.showToast({ title: '暂无可提现金额', icon: 'none', mask: true })
    return
  }
  uni.navigateTo({ url: '/pages-sub/withdrawalAmount/newIndex' })
}

// 总收入
function totalSpending() {
  uni.navigateTo({ url: '/pages-sub/earningsDetails/index' })
}

// 已提现
function totalWithdrawn() {
  uni.navigateTo({ url: '/pages-sub/withdrawalHistory/index' })
}

// 无犯罪记录
function onNoCriminalClick() {
  uni.navigateTo({ url: '/pages-sub/noCriminal/index' })
}
// 实名认证
function onRealNameClick() {
  if (userInfo.value.verified) {
    return
  }
  uni.navigateTo({ url: '/pages-sub/realName/index' })
}
function onBankCardClick() {
  if (!userInfo.value.verifiedFlag) {
    uni.showModal({
      title: '提示',
      content: '未进行实名认证，请确定实名认证',
      success: function (res) {
        if (res.confirm) {
          onRealNameClick()
        }
      },
    })
    return
  }
  uni.navigateTo({ url: '/pages/my/bankCard' })
}
// 密码设置
const onPsdPage = () => {
  uni.navigateTo({
    url: '/pages/myPassword/index',
  })
}

// 服务区域
function onServiceAddressPage() {
  uni.navigateTo({ url: '/pages-sub/serviceAddress/serviceArea' })
}

// 技能管理
function onSkillCentre() {
  uni.navigateTo({ url: '/pages-sub/skillCentre/index' })
}

// 跳转到登录页面
function goToLogin() {
  uni.navigateTo({ url: '/pages/login/newIndex' })
}

const logout = () => {
  uni.showModal({
    title: '提示',
    content: '确定退出登录？',
    success: function (res) {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({
          title: '已退出',
          icon: 'none',
        })
      }
    },
  })
}

onShow(() => {
  userInfo.value = userStore.userInfo
  // 只在已登录状态下获取用户信息
  if (userStore.isLogined) {
    fetchUserInfo()
  }
  const accountInfo = uni.getAccountInfoSync()
  version.value = accountInfo.miniProgram.version || ''
})
</script>

<style lang="scss" scoped>
// 这里保留少量必要的SCSS样式，其他尽量用原子类实现
.mine {
  box-sizing: border-box;
  overflow: hidden;
}
</style>
