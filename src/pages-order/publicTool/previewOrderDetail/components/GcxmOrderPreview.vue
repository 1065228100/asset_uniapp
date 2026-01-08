<!-- 工程项目-运维工单预览详情 -->
<template>
  <view class="preview-order-detail">
    <!-- <uv-loading-page :loading="loading" loading-text="加载中..."> -->
    <view class="pageContent">
      <!-- 头部内容 -->
      <view class="header-content fbc">
        <image :src="orderDetail.shareLink" class="qr-code" mode="aspectFit" />
        <view class="header-info fc">工程服务单</view>
        <text class="header-subtitle">数字化让运维变得更简单</text>
      </view>

      <!-- 主要内容区域 -->
      <view class="flex justify-center">
        <view class="w-full">
          <!-- 服务表格 -->
          <view class="service-table">
            <!-- 单号 -->
            <view class="table-row">
              <view class="label">单号</view>
              <view class="value">{{ orderDetail.orderNo || '--' }}</view>
            </view>

            <!-- 服务机构标题 -->
            <view class="section-title">服务机构</view>

            <!-- 客户商 -->
            <view class="table-row">
              <view class="label">客户商</view>
              <view class="value">{{ orderDetail.customerName || '--' }}</view>
            </view>

            <!-- 报修机构 -->
            <view class="table-row">
              <view class="label">报修机构</view>
              <view class="value">{{ orderDetail.customerName || '--' }}</view>
            </view>

            <!-- 报修地址 -->
            <view class="table-row">
              <view class="label">报修地址</view>
              <view class="value">{{ orderDetail.address || '--' }}</view>
            </view>

            <!-- 工程信息标题 -->
            <view class="section-title">工程信息</view>

            <!-- 工程名称 -->
            <view class="table-row">
              <view class="label">工程名称</view>
              <view class="value">{{ orderDetail.projectName || '--' }}</view>
            </view>

            <!-- 工程类型 -->
            <view class="table-row">
              <view class="label">工程类型</view>
              <view class="value">{{ orderDetail.projectTypeName || '--' }}</view>
            </view>

            <!-- 服务商信息 -->
            <view class="table-row">
              <view class="label">服务商信息</view>
              <view class="value">{{ orderDetail.tenantName || '--' }}</view>
            </view>

            <!-- 服务站点 -->
            <view class="table-row">
              <view class="label">服务站点</view>
              <view class="value">{{ orderDetail.providerName || '--' }}</view>
            </view>

            <!-- 工程负责人 -->
            <view class="table-row">
              <view class="label">工程负责人</view>
              <view class="value">{{ orderDetail.projectOwnerUserNames || '--' }}</view>
            </view>

            <!-- 联系方式 -->
            <view class="table-row">
              <view class="label">联系方式</view>
              <view class="value">{{ orderDetail.contactTel || '--' }}</view>
            </view>

            <!-- 收费类型 -->
            <view class="table-row">
              <view class="label">收费类型</view>
              <view class="value">{{ orderDetail.settledNeedDesc || '--' }}</view>
            </view>

            <!-- 备注 -->
            <view class="table-row">
              <view class="label">备注</view>
              <view class="value">{{ orderDetail.memo || '--' }}</view>
            </view>

            <!-- 完工信息标题 -->
            <view class="section-title">完工信息</view>

            <!-- 完工描述 -->
            <view class="table-row">
              <view class="label">完工描述</view>
              <view class="value">{{ orderDetail.desc || '--' }}</view>
            </view>

            <!-- 凭证图片标题 -->
            <view class="section-title">凭证图片</view>

            <!-- 凭证图片内容 -->
            <view class="table-row-full">
              <view
                class="image-grid"
                v-if="
                  orderDetail.engineeringProjectFinishInfo &&
                  orderDetail.engineeringProjectFinishInfo.voucherFileUrls &&
                  orderDetail.engineeringProjectFinishInfo.voucherFileUrls.length > 0
                "
              >
                <view
                  v-for="(image, index) in orderDetail.engineeringProjectFinishInfo.voucherFileUrls"
                  :key="index"
                  class="image-item"
                >
                  <image
                    class="image"
                    :src="image"
                    mode="aspectFill"
                    @click="
                      onImagePreview(
                        orderDetail.engineeringProjectFinishInfo.voucherFileUrls,
                        index,
                      )
                    "
                  />
                </view>
              </view>
              <view class="notImg" v-else>暂无图片</view>
            </view>

            <!-- 器材信息标题 -->
            <view class="section-title">器材信息</view>

            <!-- 器材信息内容 -->
            <view class="table-row-full">
              <view class="equipment-table" v-if="mergeEquipments && mergeEquipments.length > 0">
                <!-- 表头 -->
                <view class="equipment-header">
                  <view class="equipment-cell" style="width: 97.5rpx">ID</view>
                  <view class="equipment-cell" style="width: 150rpx">器材名称</view>
                  <view class="equipment-cell" style="width: 120rpx">品牌</view>
                  <view class="equipment-cell" style="width: 112.5rpx">型号</view>
                  <view class="equipment-cell" style="width: 135rpx">数量</view>
                  <view class="equipment-cell" style="width: 97.5rpx">单位</view>
                  <view class="equipment-cell" style="width: 150rpx">说明</view>
                </view>
                <!-- 表体 -->
                <view class="equipment-body">
                  <view v-for="(item, index) in mergeEquipments" :key="index" class="equipment-row">
                    <view class="equipment-cell" style="width: 97.5rpx">{{ index + 1 }}</view>
                    <view class="equipment-cell" style="width: 150rpx">
                      {{ item.name || '--' }}
                    </view>
                    <view class="equipment-cell" style="width: 120rpx">
                      {{ item.brand || '--' }}
                    </view>
                    <view class="equipment-cell" style="width: 112.5rpx">
                      {{ item.modelNumber || '--' }}
                    </view>
                    <view class="equipment-cell" style="width: 135rpx">
                      {{ item.installQuantity || '--' }}
                    </view>
                    <view class="equipment-cell" style="width: 97.5rpx">
                      {{ item.unit || '--' }}
                    </view>
                    <view class="equipment-cell" style="width: 150rpx">
                      {{ item.memo || '--' }}
                    </view>
                  </view>
                </view>
              </view>
              <view v-else class="notImg">暂无器材信息</view>
            </view>

            <!-- 验收信息标题 -->
            <view class="section-title">验收信息</view>

            <!-- 响应速度 -->
            <view class="table-row">
              <view class="label">响应速度</view>
              <view class="value">
                <view class="rate-container" v-if="orderDetail.commentInfo">
                  <view
                    v-for="n in 5"
                    :key="n"
                    class="star"
                    :class="{ 'star-filled': n <= (orderDetail.commentInfo.speed || 0) }"
                  >
                    ★
                  </view>
                </view>
                <text v-else>--</text>
              </view>
            </view>

            <!-- 服务态度 -->
            <view class="table-row">
              <view class="label">服务态度</view>
              <view class="value">
                <view class="rate-container" v-if="orderDetail.commentInfo">
                  <view
                    v-for="n in 5"
                    :key="n"
                    class="star"
                    :class="{ 'star-filled': n <= (orderDetail.commentInfo.attitude || 0) }"
                  >
                    ★
                  </view>
                </view>
                <text v-else>--</text>
              </view>
            </view>

            <!-- 服务质量 -->
            <view class="table-row">
              <view class="label">服务质量</view>
              <view class="value">
                <view class="rate-container" v-if="orderDetail.commentInfo">
                  <view
                    v-for="n in 5"
                    :key="n"
                    class="star"
                    :class="{ 'star-filled': n <= (orderDetail.commentInfo.quality || 0) }"
                  >
                    ★
                  </view>
                </view>
                <text v-else>--</text>
              </view>
            </view>

            <!-- 验收说明 -->
            <view class="table-row">
              <view class="label">验收说明</view>
              <view class="value">{{ orderDetail.commentInfo?.sign || '--' }}</view>
            </view>

            <!-- 验收时间 -->
            <view class="table-row">
              <view class="label">验收时间</view>
              <view class="value">{{ filterTime(orderDetail.commentInfo, 'createTime') }}</view>
            </view>

            <!-- 验收人 -->
            <view class="table-row">
              <view class="label">验收人</view>
              <view class="value">{{ orderDetail.commentInfo?.commentUserName || '--' }}</view>
            </view>

            <!-- 电子签章 -->
            <view class="table-row">
              <view class="label">电子签章</view>
              <view class="value">
                <image
                  v-if="orderDetail.commentInfo?.signUrl"
                  :src="orderDetail.commentInfo.signUrl"
                  class="sign-image"
                  mode="aspectFit"
                />
                <view class="notImg" v-else>暂无签章</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottomBtn fcc">
      <uv-button
        type="primary"
        text="返回"
        @click="onGoBack"
        :custom-style="{ width: '200rpx', height: '80rpx' }"
      />
    </view> -->
    <!-- </uv-loading-page> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch, withDefaults } from 'vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'

defineOptions({
  name: 'GcxmOrderPreview',
})

// 定义 props
interface Props {
  orderNo?: string
  customerQueryFlag?: string
}

const props = withDefaults(defineProps<Props>(), {
  orderNo: '',
  customerQueryFlag: '',
})

// 定义接口类型
interface OrderDetail {
  orderNo?: string
  customerName?: string
  address?: string
  projectName?: string
  projectTypeName?: string
  tenantName?: string
  providerName?: string
  projectOwnerUserNames?: string
  contactTel?: string
  settledNeedDesc?: string
  memo?: string
  desc?: string
  shareLink?: string
  mergeEquipments?: any[]
  engineeringProjectFinishInfo?: {
    voucherFileUrls?: string[]
  }
  commentInfo?: {
    speed?: number
    attitude?: number
    quality?: number
    sign?: string
    createTime?: number
    commentUserName?: string
    signUrl?: string
  }
}

// 响应式数据
const orderDetail = ref<OrderDetail>({})
const loading = ref(false)

// 计算属性
const mergeEquipments = computed(() => {
  const mergeEquipments = orderDetail.value.mergeEquipments

  // 检查 mergeEquipments 是否为 undefined 或 null
  if (!mergeEquipments) {
    return []
  }

  // 确保 mergeEquipments 是一个数组
  if (!Array.isArray(mergeEquipments)) {
    console.error('mergeEquipments is not an array')
    return []
  }

  if (props.customerQueryFlag) {
    return mergeEquipments.filter((item: any) => item.settled === true)
  }

  return mergeEquipments
})

// 获取详情
const getDetail = async (orderNoParam: string) => {
  if (!orderNoParam) {
    uni.showToast({
      title: '订单号不能为空',
      icon: 'none',
    })
    return
  }

  loading.value = true
  try {
    const res = await httpGet('/drsp_elf/bank/order/detail', {
      orderNo: orderNoParam,
    })
    if (res.code === 0) {
      orderDetail.value = res.data || {}
    } else {
      uni.showToast({
        title: res.msg || '获取详情失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  } finally {
    loading.value = false
  }
}

// 点击返回
const onGoBack = () => {
  uni.navigateBack()
}

// 获取时间
const filterTime = (data: any, field: string) => {
  if (!data) return '--'
  if (!data[field]) return '--'
  return timeFormat(data[field], 'YYYY-MM-DD HH:mm')
}

// 点击预览图片
const onImagePreview = (images: string[], startPosition: number) => {
  if (!images || images.length === 0) {
    uni.showToast({
      title: '暂无图片',
      icon: 'none',
    })
    return
  }

  uni.previewImage({
    urls: images,
    current: startPosition,
    fail: () => {
      uni.showToast({
        title: '图片预览失败',
        icon: 'none',
      })
    },
  })
}

// 监听 props 变化
watch(
  () => props.orderNo,
  (newOrderNo) => {
    console.log('orderNo changed:', newOrderNo)
    if (newOrderNo) {
      getDetail(newOrderNo)
    }
  },
  { immediate: true },
)

// 生命周期
onMounted(() => {
  console.log('组件已挂载, orderNo:', props.orderNo)
  // 如果 props 中有 orderNo，立即获取详情
  if (props.orderNo) {
    getDetail(props.orderNo)
  }
})
</script>

<style scoped lang="scss">
.preview-order-detail {
  .pageContent {
    background-color: #fff;
    height: calc(100vh - 144rpx);
    overflow-y: auto;
    position: relative;

    .header-content {
      padding: 16rpx;
      align-items: flex-start;
      width: 100%;
      box-sizing: border-box;

      .qr-code {
        width: 160rpx;
        height: 160rpx;
      }

      .header-info {
        font-size: 36rpx;
        height: 160rpx;
      }

      .header-subtitle {
        font-size: 28rpx;
      }
    }
  }

  .service-table {
    border-collapse: collapse;
    width: 100%;

    .table-row {
      display: flex;
      border: 2rpx solid #dcdcdc;

      .label {
        background-color: #f0f0f0;
        font-weight: bold;
        min-width: 160rpx;
        padding: 16rpx;
        text-align: center;
        border-right: 2rpx solid #dcdcdc;
        flex-shrink: 0;
      }

      .value {
        padding: 16rpx;
        text-align: left;
        flex: 1;
        word-wrap: break-word;
      }
    }

    .table-row-full {
      border: 2rpx solid #dcdcdc;
      padding: 16rpx;
    }

    .section-title {
      background-color: #d0cece;
      font-weight: bold;
      text-align: center;
      padding: 20rpx;
      border: 2rpx solid #dcdcdc;
    }
  }

  .image-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 40rpx;
    justify-content: center;

    .image-item {
      width: 150rpx;
      height: 150rpx;

      .image {
        width: 100%;
        height: 100%;
        border-radius: 8rpx;
      }
    }
  }

  .equipment-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20rpx;
    overflow-x: auto;

    .equipment-header,
    .equipment-row {
      display: flex;
      border-bottom: 2rpx solid #eee;
      min-height: 80rpx;
    }

    .equipment-header {
      background-color: #f5f5f5;
      font-weight: bold;
    }

    .equipment-cell {
      border: 2rpx solid #eee;
      padding: 20rpx 8rpx;
      text-align: center;
      word-wrap: break-word;
      white-space: pre-wrap;
      vertical-align: middle;
      box-sizing: border-box;
      font-size: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80rpx;
    }
  }

  .rate-container {
    display: flex;
    align-items: center;

    .star {
      font-size: 40rpx;
      color: #eee;
      margin-right: 8rpx;

      &.star-filled {
        color: #ffd21e;
      }
    }
  }

  .sign-image {
    width: 400rpx;
    height: 120rpx;
  }

  .notImg {
    text-align: center;
    color: #999;
    font-size: 28rpx;
  }

  .bottomBtn {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 144rpx;
    background-color: #fff;
    border-top: 2rpx solid #eee;
    padding: 32rpx;
    box-sizing: border-box;
  }
}

// 通用flex类名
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
</style>
