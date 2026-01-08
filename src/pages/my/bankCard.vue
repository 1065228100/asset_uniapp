<route lang="json5">
{
  style: {
    navigationBarTitleText: '银行卡管理',
    navigationBarBackgroundColor: '#F4F5F6',
    backgroundColor: '#F4F5F6',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full bg-[#F4F5F6]">
    <!-- 加载状态 -->
    <uv-loading-page :loading="isFirstLoading" loadingText="加载中..."></uv-loading-page>

    <!-- 可滚动内容区域 -->
    <view class="flex-1 overflow-hidden">
      <ScrollView
        ref="scrollViewRef"
        class="w-full h-full"
        :data="bankCardList"
        :loadStatus="loadMoreStatus"
        :hasMore="false"
        height="100%"
        emptyText="暂无银行卡"
        :isFirstLoading="isFirstLoading"
        @refresh="onRefresh"
      >
        <template #default>
          <view class="p-[32rpx]">
            <view
              v-for="(item, index) in bankCardList"
              :key="item.cardId || index"
              class="flex flex-row items-center bg-[#fff] rounded-[20rpx] p-[32rpx] mb-[24rpx]"
            >
              <!-- 银行图标 -->
              <view
                class="w-[80rpx] h-[80rpx] rounded-[16rpx] bg-[#F0F5FF] flex items-center justify-center mr-[24rpx]"
              >
                <view class="i-dashicons:bank text-[40rpx] text-[#1770FF]"></view>
              </view>
              <!-- 银行信息 -->
              <view class="flex-1 flex flex-col">
                <text class="text-[32rpx] text-[#333] font-medium mb-[8rpx]">
                  {{ item.bankName }}
                </text>
                <text class="text-[28rpx] text-[#666] mb-[8rpx]">
                  {{ item.bankCardNoMask || formatCardNo(item.bankCardNo) }}
                </text>
                <text class="text-[26rpx] text-[#999]">{{ item.bankBranchName }}</text>
              </view>
              <!-- 删除按钮 -->
              <view
                class="w-[56rpx] h-[56rpx] flex items-center justify-center"
                @click="onDeleteCard(item)"
              >
                <view class="i-carbon-trash-can text-[36rpx] text-[#F56C6C]"></view>
              </view>
            </view>
          </view>
        </template>
      </ScrollView>
    </view>

    <!-- 悬浮新增按钮 -->
    <view
      class="fixed right-[32rpx] bottom-[120rpx] w-[100rpx] h-[100rpx] bg-[#1770FF] rounded-full flex items-center justify-center shadow-lg active:opacity-80"
      @click="openAddModal"
    >
      <view class="i-carbon-add text-[48rpx] text-[#fff]"></view>
    </view>

    <!-- 新增银行卡弹窗 -->
    <AddBankCardModal ref="addBankCardModalRef" @success="onAddBankCardSuccess" />
  </view>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import ScrollView from '@/components/scrollView/index.vue'
import AddBankCardModal from '@/pages/my/components/AddBankCardModal.vue'
import { getBankCardList as fetchBankCardList, unbindBankCard } from '@/service/app/bankCard'
import type { BankCardResponse } from '@/service/types/bankCard'

// 引用
const scrollViewRef = ref<any>(null)
const addBankCardModalRef = ref<any>(null)

// 状态
const isFirstLoading = ref(true)
const loadMoreStatus = ref<'loading' | 'loadmore' | 'nomore'>('nomore')

// 银行卡列表数据
const bankCardList = ref<BankCardResponse[]>([])

// 格式化银行卡号显示
function formatCardNo(cardNo: string | undefined) {
  if (!cardNo) return ''
  const len = cardNo.length
  if (len <= 4) return cardNo
  // 显示前4位和后4位，中间用 **** 替代
  return `**** **** **** ${cardNo.slice(-4)}`
}

// 获取银行卡列表
async function loadBankCardList() {
  try {
    const res = await fetchBankCardList()
    if (res.code === 0 && res.data) {
      bankCardList.value = res.data
    }
  } catch (error) {
    console.error('获取银行卡列表失败', error)
  } finally {
    isFirstLoading.value = false
    if (scrollViewRef.value) {
      scrollViewRef.value.finishRefresh()
    }
  }
}

// 下拉刷新
function onRefresh() {
  loadBankCardList()
}

// 打开新增弹窗
function openAddModal() {
  if (addBankCardModalRef.value) {
    addBankCardModalRef.value.open()
  }
}

// 添加银行卡成功回调
function onAddBankCardSuccess() {
  loadBankCardList()
}

// 解绑银行卡
function onDeleteCard(item: BankCardResponse) {
  uni.showModal({
    title: '提示',
    content: `确定要解绑${item.bankName}（${item.bankCardNoMask || formatCardNo(item.bankCardNo)}）吗？`,
    success: async (res) => {
      if (res.confirm) {
        if (!item.cardId) {
          uni.showToast({ title: '银行卡信息异常', icon: 'none' })
          return
        }
        try {
          uni.showLoading({ title: '解绑中...' })
          const result = await unbindBankCard({ params: { cardId: item.cardId } })
          uni.hideLoading()
          if (result.code === 0 && result.data) {
            uni.showToast({ title: '解绑成功', icon: 'success' })
            // 解绑成功后重新获取银行卡列表
            loadBankCardList()
          } else {
            uni.showToast({ title: result.msg || '解绑失败', icon: 'none' })
          }
        } catch (error) {
          uni.hideLoading()
          console.error('解绑银行卡失败', error)
          uni.showToast({ title: '解绑失败，请稍后重试', icon: 'none' })
        }
      }
    },
  })
}

// 页面加载
onLoad(() => {
  loadBankCardList()
})
</script>

<style lang="scss" scoped>
.shadow-lg {
  box-shadow: 0 10rpx 30rpx rgba(23, 112, 255, 0.3);
}
</style>