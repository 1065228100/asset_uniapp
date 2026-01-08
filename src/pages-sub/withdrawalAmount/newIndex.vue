<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '提现',
    enablePullDownRefresh: false,
    disableScroll: true,
    navigationBarBackgroundColor: '#f4f5f6',
  },
}
</route>

<template>
  <view class="flex flex-col h-full bg-[#F4F5F6]">
    <!-- 加载状态 -->
    <uv-loading-page :loading="isFirstLoading" loadingText="加载中..."></uv-loading-page>

    <!-- 可滚动内容区域 -->
    <view class="flex-1 overflow-hidden">
      <ScrollView
        ref="scrollViewRef"
        class="h-full"
        :data="[1]"
        :loadStatus="'nomore'"
        :hasMore="false"
        height="100%"
        :isFirstLoading="isFirstLoading"
        @refresh="onRefresh"
      >
        <template #default>
          <view class="p-[32rpx]">
            <!-- 可提现余额卡片 -->
            <view class="rounded-[24rpx] bg-gradient-to-r from-[#1770FF] to-[#4B9AFF] p-[40rpx] mb-[32rpx]">
              <text class="text-[26rpx] text-[#fff] opacity-80">可提现余额</text>
              <view class="flex flex-row items-baseline mt-[16rpx]">
                <text class="text-[56rpx] text-[#fff] font-bold">¥{{ availableAmount }}</text>
              </view>
              <text class="text-[24rpx] text-[#fff] opacity-70 mt-[12rpx]">提现金额将在1-3个工作日内到账</text>
            </view>

            <!-- 提现金额输入 -->
            <view class="bg-[#fff] rounded-[20rpx] p-[32rpx] mb-[32rpx]">
              <text class="text-[28rpx] text-[#333] font-medium">提现金额</text>
              <view class="flex flex-row items-center mt-[24rpx] border-b border-[#EFEFEF] pb-[24rpx] min-h-[80rpx]">
                <text class="text-[40rpx] text-[#333] font-bold mr-[16rpx]">¥</text>
                <input
                  class="flex-1 text-[40rpx] text-[#333] font-bold"
                  type="digit"
                  :value="withdrawAmount"
                  @input="onAmountInput"
                  placeholder="请输入提现金额"
                  placeholder-class="text-[#ccc] text-[32rpx] font-normal"
                />
              </view>
              <!-- 金额错误提示 -->
              <text v-if="amountError" class="text-[24rpx] text-[#F56C6C] mt-[16rpx]">{{ amountError }}</text>
            </view>

        <!-- 提现方式 -->
        <view class="bg-[#fff] rounded-[20rpx] p-[32rpx] mb-[32rpx]">
              <text class="text-[28rpx] text-[#333] font-medium mb-[24rpx]">提现方式</text>

              <!-- 微信零钱 -->
              <view
                class="flex flex-row items-center p-[24rpx] rounded-[16rpx] mt-[24rpx] border-2"
                :class="withdrawType === 'wechat' ? 'border-[#1770FF] bg-[#F0F7FF]' : 'border-[#EFEFEF] bg-[#FAFAFA]'"
                @click="withdrawType = 'wechat'"
              >
                <view class="w-[72rpx] h-[72rpx] rounded-[16rpx] bg-[#07C160] flex items-center justify-center mr-[24rpx]">
                  <view class="i-carbon-logo-wechat text-[40rpx] text-[#fff]"></view>
                </view>
                <view class="flex-1 flex flex-col">
                  <text class="text-[30rpx] text-[#333] font-medium">微信零钱</text>
                  <text class="text-[24rpx] text-[#999] mt-[8rpx]">提现到微信零钱，实时到账</text>
                </view>
                <view
                  class="w-[40rpx] h-[40rpx] rounded-full border-2 flex items-center justify-center"
                  :class="withdrawType === 'wechat' ? 'border-[#1770FF] bg-[#1770FF]' : 'border-[#ccc]'"
                >
                  <view v-if="withdrawType === 'wechat'" class="w-[16rpx] h-[16rpx] rounded-full bg-[#fff]"></view>
                </view>
              </view>

              <!-- 银行卡 -->
              <view
                class="flex flex-row items-center p-[24rpx] rounded-[16rpx] mt-[20rpx] border-2"
                :class="withdrawType === 'bank' ? 'border-[#1770FF] bg-[#F0F7FF]' : 'border-[#EFEFEF] bg-[#FAFAFA]'"
                @click="withdrawType = 'bank'"
              >
                <view class="w-[72rpx] h-[72rpx] rounded-[16rpx] bg-[#F0F5FF] flex items-center justify-center mr-[24rpx]">
                  <view class="i-dashicons:bank text-[40rpx] text-[#1770FF]"></view>
                </view>
                <view class="flex-1 flex flex-col">
                  <text class="text-[30rpx] text-[#333] font-medium">银行卡</text>
                  <text class="text-[24rpx] text-[#999] mt-[8rpx]">提现到绑定的银行卡，1-3个工作日到账</text>
                </view>
                <view
                  class="w-[40rpx] h-[40rpx] rounded-full border-2 flex items-center justify-center"
                  :class="withdrawType === 'bank' ? 'border-[#1770FF] bg-[#1770FF]' : 'border-[#ccc]'"
                >
                  <view v-if="withdrawType === 'bank'" class="w-[16rpx] h-[16rpx] rounded-full bg-[#fff]"></view>
                </view>
              </view>
        </view>

        <!-- 选择银行卡（仅银行卡提现时显示） -->
        <view v-if="withdrawType === 'bank'" class="bg-[#fff] rounded-[20rpx] p-[32rpx] mb-[32rpx]">
              <view class="flex flex-row items-center justify-between mb-[24rpx]">
                <text class="text-[28rpx] text-[#333] font-medium">选择银行卡</text>
                <text v-if="selectedBankCard" class="text-[24rpx] text-[#1770FF]">选中{{ selectedBankCard.bankName }}</text>
              </view>

              <!-- 银行卡列表 -->
              <view v-if="bankCardList.length > 0">
                <view
                  v-for="(item, index) in bankCardList"
                  :key="item.cardId || index"
                  class="flex flex-row items-center p-[24rpx] rounded-[16rpx] mb-[16rpx] border-2"
                  :class="selectedBankCard?.cardId === item.cardId ? 'border-[#1770FF] bg-[#F0F7FF]' : 'border-[#EFEFEF] bg-[#FAFAFA]'"
                  @click="selectBankCard(item)"
                >
                  <!-- 银行图标 -->
                  <view class="w-[72rpx] h-[72rpx] rounded-[16rpx] bg-[#F0F5FF] flex items-center justify-center mr-[24rpx]">
                    <view class="i-dashicons:bank text-[40rpx] text-[#1770FF]"></view>
                  </view>
                  <!-- 银行信息 -->
                  <view class="flex-1 flex flex-col">
                    <text class="text-[28rpx] text-[#333] font-medium">{{ item.bankName }}</text>
                    <text class="text-[26rpx] text-[#666] mt-[8rpx]">{{ item.bankCardNoMask || formatCardNo(item.bankCardNo) }}</text>
                  </view>
                  <!-- 选中状态 -->
                  <view
                    class="w-[40rpx] h-[40rpx] rounded-full border-2 flex items-center justify-center"
                    :class="selectedBankCard?.cardId === item.cardId ? 'border-[#1770FF] bg-[#1770FF]' : 'border-[#ccc]'"
                  >
                    <view v-if="selectedBankCard?.cardId === item.cardId" class="w-[16rpx] h-[16rpx] rounded-full bg-[#fff]"></view>
                  </view>
                </view>
              </view>

              <!-- 无银行卡提示 -->
              <view v-else class="flex flex-col items-center py-[40rpx]">
                <text class="text-[26rpx] text-[#F56C6C] mb-[24rpx]">您还没有添加银行卡，请添加~</text>
              </view>

              <!-- 添加银行卡按钮 -->
              <view
                class="flex flex-row items-center justify-center py-[24rpx] rounded-[16rpx] border-2 border-dashed border-[#1770FF] mt-[16rpx]"
                @click="openAddBankCardModal"
              >
            <view class="i-carbon-add text-[32rpx] text-[#1770FF] mr-[12rpx]"></view>
            <text class="text-[28rpx] text-[#1770FF]">绑定我的银行卡</text>
          </view>
        </view>

        <!-- 提现说明 -->
        <view class="bg-[#fff] rounded-[20rpx] p-[32rpx] mb-[32rpx]">
          <text class="text-[28rpx] text-[#333] font-medium mb-[24rpx]">提现说明</text>
          <view class="flex flex-col mt-[20rpx]">
            <view class="flex flex-row items-start mb-[16rpx]">
              <view class="w-[8rpx] h-[8rpx] rounded-full bg-[#999] mt-[14rpx] mr-[16rpx] shrink-0"></view>
              <text class="text-[26rpx] text-[#666] leading-[40rpx]">微信零钱提现实时到账，银行卡提现1-3个工作日到账</text>
            </view>
            <view class="flex flex-row items-start mb-[16rpx]">
              <view class="w-[8rpx] h-[8rpx] rounded-full bg-[#999] mt-[14rpx] mr-[16rpx] shrink-0"></view>
              <text class="text-[26rpx] text-[#666] leading-[40rpx]">单笔提现金额不得超过可提现余额</text>
            </view>
            <view class="flex flex-row items-start mb-[16rpx]">
              <view class="w-[8rpx] h-[8rpx] rounded-full bg-[#999] mt-[14rpx] mr-[16rpx] shrink-0"></view>
              <text class="text-[26rpx] text-[#666] leading-[40rpx]">提现申请提交后不可撤销，请仔细核对信息</text>
            </view>
            <!-- <view class="flex flex-row items-start">
              <view class="w-[8rpx] h-[8rpx] rounded-full bg-[#999] mt-[14rpx] mr-[16rpx] shrink-0"></view>
              <text class="text-[26rpx] text-[#666] leading-[40rpx]">如有疑问，请联系客服：400-123-4567</text>
            </view> -->
          </view>
        </view>
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 底部提现按钮 -->
    <view class="px-[32rpx] py-[24rpx] bg-[#fff] safe-area-bottom">
      <view
        class="w-full h-[96rpx] rounded-[48rpx] flex items-center justify-center"
        :class="canWithdraw ? 'bg-[#1770FF] active:opacity-80' : 'bg-[#ccc]'"
        @click="handleWithdraw"
      >
        <text class="text-[32rpx] text-[#fff] font-medium">提现</text>
      </view>
    </view>

    <!-- 添加银行卡弹窗 -->
    <AddBankCardModal ref="addBankCardModalRef" @success="onAddBankCardSuccess" />

    <!-- 微信提现确认弹窗 -->
    <WithdrawalAmount
      v-model:showPopup="showPop"
      :dataObj="payRate"
      @closed="closedPop"
      @onConfirm="onWechatConfirm"
    ></WithdrawalAmount>

    <!-- 银行卡提现密码弹窗 -->
    <WithdrawalPassword
      title="请输入提现密码"
      v-model:showPopup="showBankPasswordPop"
      @closed="closedBankPasswordPop"
      @onConfirm="onBankConfirm"
    ></WithdrawalPassword>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import ScrollView from '@/components/scrollView/index.vue'
import AddBankCardModal from '@/pages/my/components/AddBankCardModal.vue'
import WithdrawalAmount from '@/components/dialogs/withdrawalAmount.vue'
import WithdrawalPassword from '@/components/dialogs/withdrawalPassword.vue'
import { httpGet, httpPost } from '@/utils/http'
import { getBankCardList as fetchBankCardList } from '@/service/app/bankCard'
import type { BankCardResponse } from '@/service/types/bankCard'
import md5 from 'js-md5'
import { extractPasswordSalt } from '@/utils/index'

// 引用
const scrollViewRef = ref<any>(null)
const addBankCardModalRef = ref<any>(null)

// 状态
const isFirstLoading = ref(true)
const withdrawAmount = ref('')
const withdrawType = ref<'wechat' | 'bank'>('wechat')
const wxCode = ref('')
const showPop = ref(false)
const payRate = ref<any>({})
const showBankPasswordPop = ref(false)

// 账户信息
const accountInfo = ref<any>({})

// 银行卡列表
const bankCardList = ref<BankCardResponse[]>([])
const selectedBankCard = ref<BankCardResponse | null>(null)

// 金额限制常量
const MAX_AMOUNT = 999_999.99
const MIN_AMOUNT = 0.3

// 可提现余额
const availableAmount = computed(() => {
  const amount = accountInfo.value.availableAmount || 0
  return Number(amount).toFixed(2)
})

// 金额验证函数
function isValidAmount(s: string) {
  if (!s || s === '.' || s === '0' || s === '0.' || s.endsWith('.')) return false
  return /^(0|[1-9]\d*)(\.\d{1,2})?$/.test(s) && Number(s) > 0
}

function withinMax(s: string) {
  const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
  return !Number.isNaN(n) && n <= MAX_AMOUNT
}

function withinMin(s: string) {
  const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
  return Number.isFinite(n) && n >= MIN_AMOUNT
}

function currentAmount(s: string) {
  const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
  const amount = accountInfo.value.amount || 0
  return !Number.isNaN(n) && n <= amount
}

function isAvailableAmount(s: string) {
  const availableAmt = accountInfo.value.availableAmount || 0
  const n = Number(s.endsWith('.') ? s.slice(0, -1) : s)
  return Number.isFinite(n) && n <= availableAmt
}

// 金额错误提示
const amountError = computed(() => {
  const s = withdrawAmount.value
  if (!s) return ''
  if (!isValidAmount(s)) return '请输入有效的金额'
  if (!withinMax(s)) return `单笔提现金额不能超过${MAX_AMOUNT}元`
  if (!withinMin(s)) return `最低提现金额为${MIN_AMOUNT}元`
  if (!currentAmount(s)) return '提现金额不能超过账户余额'
  if (!isAvailableAmount(s)) return '提现金额不能超过可提现余额'
  return ''
})

// 是否可以提现
const canWithdraw = computed(() => {
  const s = withdrawAmount.value
  if (!s) return false
  if (!isValidAmount(s) || !withinMax(s) || !withinMin(s) || !currentAmount(s) || !isAvailableAmount(s)) return false
  if (withdrawType.value === 'bank' && !selectedBankCard.value) return false
  return true
})

// 金额输入处理 - 只允许数字和小数点，最多两位小数
function onAmountInput(e: any) {
  let value = e.detail.value || ''
  // 只保留数字和小数点
  value = value.replace(/[^\d.]/g, '')
  // 处理多个小数点，只保留第一个
  const dotIndex = value.indexOf('.')
  if (dotIndex !== -1) {
    value = value.slice(0, dotIndex + 1) + value.slice(dotIndex + 1).replace(/\./g, '')
  }
  // 限制小数点后最多两位
  if (dotIndex !== -1 && value.length - dotIndex > 3) {
    value = value.slice(0, dotIndex + 3)
  }
  // 处理前导零
  if (value.length > 1 && value.startsWith('0') && value[1] !== '.') {
    value = value.slice(1)
  }
  // 限制最大值
  const numVal = Number(value.endsWith('.') ? value.slice(0, -1) : value)
  if (numVal > MAX_AMOUNT) {
    value = MAX_AMOUNT.toFixed(2)
  }
  withdrawAmount.value = value
}

// 格式化银行卡号显示
function formatCardNo(cardNo: string | undefined) {
  if (!cardNo) return ''
  const len = cardNo.length
  if (len <= 4) return cardNo
  return `**** **** **** ${cardNo.slice(-4)}`
}

// 选择银行卡
function selectBankCard(item: BankCardResponse) {
  selectedBankCard.value = item
}

// 打开添加银行卡弹窗
function openAddBankCardModal() {
  if (addBankCardModalRef.value) {
    addBankCardModalRef.value.open()
  }
}

// 添加银行卡成功回调
function onAddBankCardSuccess() {
  loadBankCardList()
}

// 获取账户信息
async function loadAccountInfo() {
  try {
    const res = await httpGet<any>('/drsp_pay/api/pay/record/account/info')
    if (res?.code === 0) {
      accountInfo.value = res.data || {}
    }
  } catch (error) {
    console.error('获取账户信息失败', error)
  }
}

// 获取银行卡列表
async function loadBankCardList() {
  try {
    const res = await fetchBankCardList()
    if (res.code === 0 && res.data) {
      bankCardList.value = res.data
      // 如果有银行卡且没有选中的，默认选中第一个
      if (bankCardList.value.length > 0 && !selectedBankCard.value) {
        selectedBankCard.value = bankCardList.value[0]
      }
    }
  } catch (error) {
    console.error('获取银行卡列表失败', error)
  }
}

// 初始化数据
async function initData() {
  isFirstLoading.value = true
  await Promise.all([loadAccountInfo(), loadBankCardList()])
  isFirstLoading.value = false
}

// 下拉刷新
function onRefresh() {
  initData().finally(() => {
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  })
}

// 提现处理
async function handleWithdraw() {
  if (!canWithdraw.value) return

  if (withdrawType.value === 'wechat') {
    // 微信提现逻辑
    await handleWechatWithdraw()
  } else {
    // 银行卡提现逻辑
    await handleBankWithdraw()
  }
}

// 微信提现处理 - 完全复用老页面逻辑
async function handleWechatWithdraw() {
  const resWx = await uni.login()
  const errMsg = resWx.errMsg || ''
  if (errMsg === 'login:ok') {
    wxCode.value = resWx.code || ''
  } else {
    uni.showModal({
      title: '提示',
      content: '获取当前微信用户信息失败，请稍后再试',
      success: function (res) {
        if (res.confirm) {
          handleWechatWithdraw()
        }
      },
    })
    return
  }
  // 获取费率信息
  apiPayRate()
}

// 获取费率信息
async function apiPayRate() {
  payRate.value = {}
  uni.showLoading({
    title: '正在加载...',
    mask: true,
  })
  try {
    const amount = Number(withdrawAmount.value)
    const res = await httpPost('/drsp_pay/api/pay/rate', { amount })
    uni.hideLoading()
    if (res?.code === 0) {
      payRate.value = res.data || {}
      showPop.value = true
    } else {
      uni.showToast({ title: res?.msg || '获取费率失败', icon: 'none' })
    }
  } catch (error) {
    uni.hideLoading()
    uni.showToast({ title: '获取费率失败', icon: 'none' })
  }
}

// 关闭提现弹窗
function closedPop() {
  payRate.value = {}
  setTimeout(() => {
    showPop.value = false
  }, 200)
}

// 微信提现确认
async function onWechatConfirm(password: string) {
  uni.showLoading({
    title: '正在提现...',
    mask: true,
  })

  try {
    const params = {
      amount: payRate.value.amount,
      password,
      payType: '1',
      code: wxCode.value,
    }
    const res = await httpPost('/drsp_pay/api/pay/transfer', params)
    console.log('=== /drsp_pay/api/pay/transfer 接口返回 ===', JSON.stringify(res, null, 2))
    uni.hideLoading()

    if (res?.code === 0) {
      const dataObj = res.data || ({} as any)
      const isApprove = dataObj.isApprove || false
      if (isApprove) {
        uni.showModal({
          title: '提示',
          content: '您已提交提现申请，审核通过后请在提现记录里，确认收款。',
          showCancel: false,
          success: function (modalRes) {
            if (modalRes.confirm) {
              uni.redirectTo({ url: '/pages-sub/withdrawalHistory/index' })
            }
          },
        })
        return
      }
      console.log('requestMerchantTransfer', {
        appId: uni.getAccountInfoSync().miniProgram.appId,
        mchId: dataObj.merchantId,
        package: dataObj.packageInfo,
      })
      const res1 = await requestMerchantTransfer({
        appId: uni.getAccountInfoSync().miniProgram.appId,
        mchId: dataObj.merchantId,
        package: dataObj.packageInfo,
      })
      const wxRes = res1 as any
      if (wxRes?.success) {
        uni.showModal({
          title: '提示',
          content: '提现成功',
          showCancel: false,
          success: function () {
            uni.navigateBack()
          },
        })
      }
    } else {
      // 处理接口返回错误（如错误码 20010007）
      uni.showToast({ title: res?.msg || '提现失败，请稍后重试', icon: 'none' })
    }
  } catch (error: any) {
    uni.hideLoading()
    const message = error.message || '提现失败，请稍后重试'
    uni.showToast({ title: message, icon: 'none' })
  } finally {
    showPop.value = false
  }

  function requestMerchantTransfer(opts: any) {
    const uniAny = uni as any
    return new Promise((resolve, reject) => {
      uniAny.requestMerchantTransfer({
        ...opts,
        success: (res: any) => resolve({ success: true, data: res }),
        fail: (err: any) => {
          const error = new Error('Merchant transfer failed')
          ;(error as any).data = err
          reject(error)
        },
      })
    })
  }
}

// 银行卡提现处理 - 打开密码弹窗
async function handleBankWithdraw() {
  if (!selectedBankCard.value) {
    uni.showToast({ title: '请选择银行卡', icon: 'none' })
    return
  }
  // 打开密码输入弹窗
  showBankPasswordPop.value = true
}

// 关闭银行卡密码弹窗
function closedBankPasswordPop() {
  setTimeout(() => {
    showBankPasswordPop.value = false
  }, 200)
}

// 银行卡提现确认 - 调用提现接口
async function onBankConfirm(password: string) {
  // 密码加密
  const encryptedPassword = (md5 as any)(password + extractPasswordSalt)

  uni.showLoading({
    title: '正在提现...',
    mask: true,
  })

  try {
    const params = {
      amount: Number(withdrawAmount.value),
      cardId: selectedBankCard.value?.cardId || '',
      password: encryptedPassword,
      payType: '2',
    }
    const res = await httpPost('/drsp_pay/api/pay/transfer', params)
    uni.hideLoading()

    if (res?.code === 0) {
      uni.showModal({
        title: '提示',
        content: '提现申请已提交，预计1-3个工作日到账',
        showCancel: false,
        success: function () {
          uni.navigateBack()
        },
      })
    } else {
      uni.showToast({ title: res?.msg || '提现失败', icon: 'none' })
    }
  } catch (error: any) {
    uni.hideLoading()
    const message = error.message || '提现失败'
    uni.showToast({ title: message, icon: 'none' })
  } finally {
    showBankPasswordPop.value = false
  }
}

// 页面加载
onLoad(() => {
  initData()
})
</script>

<style lang="scss" scoped>
.safe-area-bottom {
  padding-bottom: max(24rpx, constant(safe-area-inset-bottom));
  padding-bottom: max(24rpx, env(safe-area-inset-bottom));
}
</style>
