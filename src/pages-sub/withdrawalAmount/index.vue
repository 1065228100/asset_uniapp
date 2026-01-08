<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '零钱提现',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
    navigationBarBackgroundColor: '#f4f5f6',
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-1 flex-col w-full">
      <ReceivingAccount></ReceivingAccount>
      <view
        class="flex flex-1 flex-col w-full bg-[#ffffff] box-border"
        :class="['rounded-[28rpx_28rpx_0_0] p-[30rpx_30rpx_0_30rpx]']"
      >
        <AmountInput
          :content="content"
          :showCursor="showCursor"
          :dataObj="accountInfo"
          @allClick="allClick"
        ></AmountInput>
      </view>
      <view
        class="flex flex-col w-full shrink-0"
        :class="[
          '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
        ]"
      >
        <NumericKeypad
          :disabled="disabled"
          @onClick="onClick"
          @onDeleteClick="onDeleteClick"
          @onConfirmClick="onConfirmClick"
        ></NumericKeypad>
      </view>
    </view>
    <WithdrawalAmount
      v-model:showPopup="showPop"
      :dataObj="payRate"
      @closed="closedPop"
      @onConfirm="onConfirm"
    ></WithdrawalAmount>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import ReceivingAccount from './components/receivingAccount.vue'
import AmountInput from './components/amountInput.vue'
import NumericKeypad from './components/numericKeypad.vue'
import WithdrawalAmount from '@/components/dialogs/withdrawalAmount.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useWithdrawalAmountViewModel } from './viewModel/withdrawalAmountViewModel'

const state = reactive({
  content: '',
  contentCopy: '',
  wxCode: '',
  showCursor: true,
  showPop: false,
  accountInfo: {} as any,
  payRate: {} as any,
})
const { content, contentCopy, wxCode, showCursor, showPop, accountInfo, payRate } = toRefs(state)
const MAX = 999_999.99
const MIN = 0.3

const { isValidAmount, withinMax, currentAmount, withinMin, appendKey, isAvailableAmount } =
  useWithdrawalAmountViewModel(MAX, MIN, accountInfo)
const disabled = computed(
  () =>
    !isValidAmount(content.value) ||
    !withinMax(content.value) ||
    !withinMin(content.value) ||
    !currentAmount(content.value) ||
    !isAvailableAmount(content.value),
)

function allClick(value) {
  const cleaned = String(value || '').replace(/[^\d.]/g, '')
  const n = Number(cleaned)
  content.value = Number.isFinite(n) && n > MAX ? MAX.toFixed(2) : cleaned
  for (const ch of String(content.value)) {
    content.value = appendKey(content.value === ch ? '' : content.value.slice(0, -1), ch, 2)
  }
}
function onClick(value) {
  content.value = appendKey(content.value, value, 2)
}

function onDeleteClick() {
  if (content.value.length === 0) {
    return
  }
  content.value = content.value.slice(0, -1)
}

async function onConfirmClick() {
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
          onConfirmClick()
        }
      },
    })
    return
  }
  contentCopy.value = Number(
    content.value.endsWith('.') ? content.value.slice(0, -1) : content.value,
  ).toFixed(2)
  content.value = contentCopy.value
  showCursor.value = false
  apiPayRate()
}

function closedPop() {
  showCursor.value = true
  payRate.value = {}
  setTimeout(() => {
    showPop.value = false
  }, 200)
}

async function apiPayRecordAccountInfo() {
  const res = await httpGet<any>('/drsp_pay/api/pay/record/account/info')
  if (res?.code === 0) {
    accountInfo.value = res.data || {}
  }
}

function apiPayRate() {
  payRate.value = {}
  uni.showLoading({
    title: '正在加载...',
    mask: true,
    complete: async () => {
      try {
        const amount = Number(
          content.value.endsWith('.') ? content.value.slice(0, -1) : content.value,
        )
        const res = await httpPost('/drsp_pay/api/pay/rate', { amount })
        uni.hideLoading()
        if (res?.code === 0) {
          payRate.value = res.data || {}
          showPop.value = true
          return
        }
        showCursor.value = true
      } catch (error) {
        showCursor.value = true
      } finally {
        uni.hideLoading()
      }
    },
  })
}

function onConfirm(password) {
  uni.showLoading({
    title: '正在提现...',
    mask: true,
    complete: async () => {
      try {
        const params = {
          amount: payRate.value.amount,
          password,
          payType: 1,
          code: wxCode.value,
        }
        const res = await httpPost('/drsp_pay/api/pay/transfer', params)
        if (res?.code === 0) {
          uni.hideLoading()
          const dataObj = res.data || ({} as any)
          const isApprove = dataObj.isApprove || false
          if (isApprove) {
            uni.showModal({
              title: '提示',
              content: '您已提交提现申请，审核通过后请在提现记录里，确认收款。',
              showCancel: false,
              success: function (res) {
                if (res.confirm) {
                  uni.redirectTo({ url: '/pages-sub/withdrawalHistory/index' })
                }
              },
            })
            return
          }
          const res1 = await requestMerchantTransfer({
            appId: uni.getAccountInfoSync().miniProgram.appId,
            merchantId: dataObj.merchantId,
            package: dataObj.packageInfo,
          })
          const wxRes = res1 as any
          if (wxRes?.success) {
            uni.showModal({
              title: '提示',
              content: '提现成功',
              showCancel: false,
              success: function (res) {
                uni.navigateBack()
              },
            })
          }
        }
      } catch (error) {
        showCursor.value = true
        uni.hideLoading()
        const message = error.message || ''
        if (message) {
          uni.showToast({ title: message, icon: 'error' })
        }
      } finally {
        showPop.value = false
      }
    },
  })

  function requestMerchantTransfer(opts) {
    const uniAny = uni as any
    return new Promise((resolve, reject) => {
      uniAny.requestMerchantTransfer({
        ...opts,
        success: (res) => resolve({ success: true, data: res }),
        fail: (err) => {
          const error = new Error('Merchant transfer failed')
          ;(error as any).data = err
          reject(error)
        },
      })
    })
  }
}

onLoad((options) => {
  apiPayRecordAccountInfo()
})
</script>

<style lang="scss" scoped></style>
