<!-- 验收  -->
<template>
  <view class="page-container">
    <view class="acceptance-evaluation">
      <view class="top-content fcc" :style="{ backgroundImage: backgroundUrl }">
        <image class="background-image" :src="imgUrl" mode="aspectFit" />
      </view>
      <view class="content" v-if="!isEmpty(detailData)">
        <view>您好</view>
        <view>
          {{ detailData?.tenantName || '--' }}，在{{ detailData?.customerName || '--' }}网点完成{{
            OrderTitle
          }}服务。请您核实相关信息后，进行验收！
        </view>
        <view class="detail" @click="onClickDetail">点击查看工单详情</view>
      </view>
    </view>
    <bottom-btn
      :label="hasAuth ? '已验收' : '去验收'"
      @click="onClickEvaluation"
      :disabled="hasAuth"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { isEmpty } from '@/utils/index'
import BottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'AcceptanceEvaluation',
})

// 类型定义
interface DetailData {
  tenantName?: string
  customerName?: string
  orderNo?: string
  commentFlag?: boolean
}

// 响应式数据
const detailData = ref<DetailData>({}) // 详细数据
const hasAuth = ref(true)
const orderNo = ref('')

// 计算属性
const OrderTitle = computed(() => {
  if (orderNo.value.includes('WX')) {
    return '运维'
  }
  if (orderNo.value.includes('XJ')) {
    return '巡检'
  }
  if (orderNo.value.includes('GCXM')) {
    return '工程'
  }
  return '运维'
})

const backgroundUrl = computed(() => {
  return `url('${IMG_BASE_URL}/apply/banner_bgc.png')`
})

const imgUrl = computed(() => {
  if (orderNo.value.includes('WX')) {
    return `${IMG_BASE_URL}/apply/banner.png`
  }
  if (orderNo.value.includes('XJ')) {
    return `${IMG_BASE_URL}/apply/inspectionServices_banner.png`
  }
  if (orderNo.value.includes('GCXM')) {
    return `${IMG_BASE_URL}/apply/engineeringServices_banner.png`
  }
  return `${IMG_BASE_URL}/apply/banner.png`
})

// 方法
/**
 * 获取详情
 */
const getDetail = async (orderNoParam: string) => {
  try {
    const res = await httpGet('/drsp_elf/bank/order/detail', {
      orderNo: orderNoParam,
    })
    if (res.code === 0) {
      detailData.value = res.data || {}
      hasAuth.value = !!(detailData.value as any).commentFlag
    }
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

/**
 * 点击查看详情
 */
const onClickDetail = () => {
  uni.navigateTo({
    url: `/pages-order/publicTool/previewOrderDetail/index?orderNo=${(detailData.value as any).orderNo}`,
  })
}

/**
 * 点击验收
 */
const onClickEvaluation = () => {
  if (hasAuth.value) {
    return
  }
  uni.navigateTo({
    url: `/pages-order/repairOrder/externalEvaluation?orderNo=${(detailData.value as any).orderNo}`,
  })
}

// 生命周期钩子
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
})

onMounted(() => {
  if (orderNo.value) {
    getDetail(orderNo.value)
  }
})
</script>

<style scoped lang="scss">
.page-container {
  height: 100vh;
  background-color: #f5f5f5;
}

.acceptance-evaluation {
  height: calc(100vh - 144rpx);
  .top-content {
    height: 400rpx;
    border-radius: 0 0 60rpx 60rpx;
    position: relative;
    background-size: cover;
    background-position: center;
    .background-image {
      width: 690rpx;
      height: 242rpx;
    }
  }

  .content {
    height: 400rpx;
    padding: 32rpx;
    margin-top: 60rpx;
    letter-spacing: 4rpx;
    line-height: 1.5;
    font-size: 28rpx;
    color: #333;
  }
  .detail {
    font-family: PingFangSC;
    font-weight: 400;
    font-size: 28rpx;
    color: #0a63f2;
    line-height: 40rpx;
    text-align: right;
    margin-top: 160rpx;
    letter-spacing: 0;
  }
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
