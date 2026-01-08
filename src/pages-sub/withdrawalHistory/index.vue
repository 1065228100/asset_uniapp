<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '提现记录',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-col w-full h-full overflow-hidden">
      <Refresh
        class="w-full h-full"
        :isEmpty="isEmpty"
        :refreshing="isRefreshing"
        :loadingMore="loadingMore"
        :hasMore="hasMore"
        @onRefresh="onRefresh"
        @onLoadMore="onLoadMore"
      >
        <view class="flex flex-col w-full p-[0rpx_32rpx_0rpx_32rpx] box-border">
          <ListItem
            v-for="(item, index) in dataList"
            :key="index"
            :dataObj="item"
            @confirmPayment="confirmPayment"
          ></ListItem>
        </view>
      </Refresh>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import Refresh from '@/components/scrollView/refresh.vue'
import ListItem from './components/listItem.vue'
import { httpPost } from '@/utils/http'

const state = reactive({
  dataList: [],
  isRefreshing: false,
  loadingMore: false,
  total: 0,
  hasMore: false,
  params: { pageNo: 1, pageSize: 10 },
})
const { dataList, isRefreshing, loadingMore, total, hasMore, params } = toRefs(state)
const isEmpty = computed(() => {
  return dataList.value.length === 0
})
function onRefresh() {
  isRefreshing.value = true
  params.value.pageNo = 1
  apiPayRecordPage(false)
}
function onLoadMore() {
  loadingMore.value = true
  apiPayRecordPage(false)
}

async function confirmPayment(obj) {
  const payType = obj.payType || 0
  if (payType === 1) {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: async () => {
        try {
          const resWx = await uni.login()
          const errMsg = resWx.errMsg || ''
          if (errMsg === 'login:ok') {
            const wxCode = resWx.code || ''
            const params = {
              amount: obj.amount,
              payType: 1,
              payNo: obj.payNo,
              code: wxCode,
            }
            const res = await httpPost('/drsp_pay/api/pay/transfer/confirm', params)
            if (res?.code === 0) {
              const dataObj = res.data || ({} as any)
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
                    apiPayRecordPage(true)
                  },
                })
              }
            }
          } else {
            uni.showModal({
              title: '提示',
              content: '获取当前微信用户信息失败，请稍后再试',
              success: function (res) {
                if (res.confirm) {
                  confirmPayment(obj)
                }
              },
            })
          }
        } catch (error) {
          uni.showToast({ title: '确认收款失败', icon: 'error', mask: true })
          setTimeout(() => {
            apiPayRecordPage(true)
          }, 1000)
        } finally {
          uni.hideLoading()
        }
      },
    })
  }
  // /api/pay/transfer/comfirm
  console.log(obj)
}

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

function apiPayRecordPage(showLoading) {
  if (showLoading) {
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: () => {
        networking()
      },
    })
    return
  }
  networking()
}

async function networking() {
  try {
    const url = '/drsp_pay/api/pay/record/self/page'
    const res = await httpPost<any>(url, params)
    if (res?.code !== 0) {
      return
    }
    total.value = res?.data?.total || 0
    if (params.value.pageNo === 1) {
      dataList.value.length = 0
    }
    const result = res?.data?.result || []
    dataList.value.push(...result)
    params.value.pageNo = params.value.pageNo + 1
    if (dataList.value.length >= total.value) {
      hasMore.value = true
    } else {
      hasMore.value = false
    }
  } catch (error) {
  } finally {
    isRefreshing.value = false
    loadingMore.value = false
    uni.hideLoading()
  }
}

onLoad((options) => {
  apiPayRecordPage(true)
})
</script>

<style lang="scss" scoped></style>
