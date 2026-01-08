<!-- 运维工单预览详情 -->
<template>
  <view class="preview-order-detail">
    <!-- <uv-loading-page :loading="loading" loading-text="加载中..."> -->
    <view class="pageContent">
      <!-- 基础结构，后续填充内容 -->
      <view class="header-content fbc">
        <image :src="orderDetail.shareLink" alt="二维码" class="qr-code" />
        <view class="header-info fcc">运维服务单</view>
        <text class="header-subtitle">数字化让运维变得更简单</text>
      </view>

      <!-- 内容区域 -->
      <view class="content-wrapper">
        <view class="service-table">
          <!-- 单号 -->
          <view class="table-row">
            <view class="label">单号</view>
            <view class="value">{{ orderDetail.orderNo || '--' }}</view>
          </view>

          <!-- 服务机构 -->
          <view class="section-title">服务机构</view>

          <view class="table-row">
            <view class="label">客户商</view>
            <view class="value">{{ orderDetail.customerName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">报修机构</view>
            <view class="value">{{ orderDetail.customerName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">报修地址</view>
            <view class="value">{{ orderDetail.address || '--' }}</view>
          </view>

          <!-- 报修信息 -->
          <view class="section-title">报修信息</view>

          <view class="table-row">
            <view class="label">报修人</view>
            <view class="value">{{ orderDetail.contact || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">报修时间</view>
            <view class="value">{{ orderDetail.createTimeDesc || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">服务场景</view>
            <view class="value">{{ orderDetail.sceneName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">设备名称</view>
            <view class="value">{{ orderDetail.originalDeviceAliasName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">设备类型</view>
            <view class="value">{{ orderDetail.originalDeviceTypeName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">故障类型</view>
            <view class="value">{{ orderDetail.originalFaultTypeName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">故障描述</view>
            <view class="value">{{ orderDetail.description || '--' }}</view>
          </view>

          <!-- 故障图片 -->
          <view class="section-title">故障图片</view>
          <view class="image-section">
            <view
              v-if="orderDetail.faultImgList && orderDetail.faultImgList.length > 0"
              class="image-grid"
            >
              <view
                v-for="(image, index) in orderDetail.faultImgList"
                :key="index"
                class="image-item"
                @click="onImagePreview(orderDetail.faultImgList, index)"
              >
                <image class="image" :src="image" mode="aspectFill" />
              </view>
            </view>
            <view v-else class="notImg">暂无故障图片</view>
          </view>

          <!-- 维修信息 -->
          <view class="section-title">维修信息</view>

          <view class="table-row">
            <view class="label">工程师</view>
            <view class="value">{{ orderDetail.engineerNames || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">完工时间</view>
            <view class="value">{{ orderDetail.finishTimeDesc || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">服务商</view>
            <view class="value">{{ orderDetail.tenantName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">服务站点</view>
            <view class="value">{{ orderDetail.customerName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">服务场景</view>
            <view class="value">{{ orderDetail.sceneName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">设备名称</view>
            <view class="value">{{ orderDetail.deviceAliasName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">设备类型</view>
            <view class="value">{{ orderDetail.deviceName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">故障类型</view>
            <view class="value">{{ orderDetail.faultType || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">故障处理</view>
            <view class="value">{{ orderDetail.handleDescription || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">收费类型</view>
            <view class="value">{{ orderDetail.settledNeedDesc || '--' }}</view>
          </view>

          <!-- 维修前图片 -->
          <view class="section-title">维修前图片</view>
          <view class="image-section">
            <view
              v-if="
                orderDetail.finishInfo &&
                orderDetail.finishInfo.repairBeforeImg &&
                orderDetail.finishInfo.repairBeforeImg.length > 0
              "
              class="image-grid"
            >
              <view
                v-for="(image, index) in orderDetail.finishInfo.repairBeforeImg"
                :key="index"
                class="image-item"
                @click="onPreview(orderDetail.finishInfo.repairBeforeImg, index)"
              >
                <image class="image" :src="image.url" mode="aspectFill" />
              </view>
            </view>
            <view v-else class="notImg">暂无图片</view>
          </view>

          <!-- 维修后图片 -->
          <view class="section-title">维修后图片</view>
          <view class="image-section">
            <view
              v-if="
                orderDetail.finishInfo &&
                orderDetail.finishInfo.repairAfterImg &&
                orderDetail.finishInfo.repairAfterImg.length > 0
              "
              class="image-grid"
            >
              <view
                v-for="(image, index) in orderDetail.finishInfo.repairAfterImg"
                :key="index"
                class="image-item"
                @click="onPreview(orderDetail.finishInfo.repairAfterImg, index)"
              >
                <image class="image" :src="image.url" mode="aspectFill" />
              </view>
            </view>
            <view v-else class="notImg">暂无图片</view>
          </view>

          <!-- 器材信息 -->
          <view class="section-title">器材信息</view>
          <view class="equipment-section">
            <view v-if="mergeEquipments && mergeEquipments.length > 0" class="equipment-table">
              <view class="equipment-header">
                <view class="equipment-cell" style="width: 97.5rpx">ID</view>
                <view class="equipment-cell" style="width: 150rpx">器材名称</view>
                <view class="equipment-cell" style="width: 120rpx">品牌</view>
                <view class="equipment-cell" style="width: 112.5rpx">型号</view>
                <view class="equipment-cell" style="width: 135rpx">数量</view>
                <view class="equipment-cell" style="width: 97.5rpx">单位</view>
                <view class="equipment-cell" style="width: 150rpx">说明</view>
              </view>
              <view v-for="(item, index) in mergeEquipments" :key="index" class="equipment-row">
                <view class="equipment-cell" style="width: 97.5rpx">{{ index + 1 }}</view>
                <view class="equipment-cell" style="width: 150rpx">{{ item.name || '--' }}</view>
                <view class="equipment-cell" style="width: 120rpx">{{ item.brand || '--' }}</view>
                <view class="equipment-cell" style="width: 112.5rpx">
                  {{ item.modelNumber || '--' }}
                </view>
                <view class="equipment-cell" style="width: 135rpx">
                  {{ item.installQuantity || '--' }}
                </view>
                <view class="equipment-cell" style="width: 97.5rpx">{{ item.unit || '--' }}</view>
                <view class="equipment-cell" style="width: 150rpx">{{ item.memo || '--' }}</view>
              </view>
            </view>
            <view v-else class="notImg">暂无器材信息</view>
          </view>

          <!-- 验收信息 -->
          <view class="section-title">验收信息</view>

          <view class="table-row">
            <view class="label">响应速度</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.comment"
                v-model="orderDetail.comment.speed"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
              <text v-else>--</text>
            </view>
          </view>

          <view class="table-row">
            <view class="label">服务态度</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.comment"
                v-model="orderDetail.comment.attitude"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
              <text v-else>--</text>
            </view>
          </view>

          <view class="table-row">
            <view class="label">服务质量</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.comment"
                v-model="orderDetail.comment.quality"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
              <text v-else>--</text>
            </view>
          </view>

          <view class="table-row">
            <view class="label">验收说明</view>
            <view class="value">{{ orderDetail.comment?.sign || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">验收时间</view>
            <view class="value">{{ filterTime(orderDetail.comment, 'createTime') }}</view>
          </view>

          <view class="table-row">
            <view class="label">验收人</view>
            <view class="value">{{ orderDetail.commentInfo?.commentUserName || '--' }}</view>
          </view>

          <view class="table-row">
            <view class="label">电子签章</view>
            <view class="value">
              <image
                v-if="orderDetail.comment && orderDetail.comment.signUrl"
                :src="orderDetail.comment.signUrl"
                class="sign-image"
                mode="aspectFit"
              />
              <view v-else class="notImg">暂无签章</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottomBtn fcc" @click="onGoBack">
      <text>返回</text>
    </view> -->
    <!-- </uv-loading-page> -->
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, withDefaults } from 'vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'
import { useUserStore } from '@/store/user'

defineOptions({
  name: 'WxOrderPreview',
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

// 响应式数据
const orderDetail = ref<any>({})
const loading = ref(false)

// 计算属性
const mergeEquipments = computed(() => {
  const equipments = orderDetail.value.mergeEquipments

  if (!equipments || !Array.isArray(equipments)) {
    return []
  }

  if (props.customerQueryFlag) {
    return equipments.filter((item: any) => item.settled === true)
  }

  return equipments
})

// 方法
const getDetail = async (orderNo: string) => {
  loading.value = true
  try {
    const res = await httpGet('/drsp_elf/bank/repair/order/detail', { orderNo })
    orderDetail.value = res.data
  } catch (error) {
    console.error('获取详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听 props 变化
watch(
  () => props.orderNo,
  (newOrderNo) => {
    console.log('WxOrderPreview orderNo changed:', newOrderNo)
    if (newOrderNo) {
      getDetail(newOrderNo)
    }
  },
  { immediate: true },
)

const onGoBack = () => {
  uni.navigateBack()
}

const filterTime = (data: any, field: string) => {
  if (!data || !data[field]) return '--'
  return timeFormat(data[field] * 1, 'YYYY-MM-DD HH:mm')
}

const onImagePreview = (images: string[], startPosition: number) => {
  uni.previewImage({
    urls: images,
    current: images[startPosition],
  })
}

const onPreview = (images: any[], startPosition: number) => {
  const imagesUrlList = images.map((item) => item.url)
  uni.previewImage({
    urls: imagesUrlList,
    current: imagesUrlList[startPosition],
  })
}
</script>

<style scoped lang="scss">
.preview-order-detail {
  .pageContent {
    background-color: #fff;
    height: calc(100vh - 108rpx);
    overflow-y: auto;
    position: relative;

    .header-content {
      padding: 12rpx;
      align-items: flex-start;
      width: 100%;
      box-sizing: border-box;

      .qr-code {
        width: 120rpx;
        height: 120rpx;
      }

      .header-info {
        font-size: 27rpx;
        height: 120rpx;
      }

      .header-subtitle {
        font-size: 21rpx;
      }
    }
  }

  .service-table {
    border-collapse: collapse;
    table-layout: fixed;

    .table-row {
      display: flex;
      border-bottom: 1rpx solid #dcdcdc;

      .label {
        background-color: #f0f0f0;
        font-weight: bold;
        min-width: 120rpx;
        padding: 12rpx;
        text-align: center;
        border-right: 1rpx solid #dcdcdc;
        flex-shrink: 0;
      }

      .value {
        padding: 12rpx;
        text-align: left;
        flex: 1;
        word-wrap: break-word;
      }
    }

    .section-title {
      background-color: #d0cece;
      font-weight: bold;
      text-align: center;
      padding: 15rpx;
      border: 1rpx solid #dcdcdc;
    }
  }

  .image-section {
    padding: 15rpx;
    border: 1rpx solid #dcdcdc;
    border-top: none;

    .image-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 30rpx;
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
  }

  .equipment-section {
    border: 1rpx solid #dcdcdc;
    border-top: none;

    .equipment-table {
      width: 100%;
      overflow-x: auto;

      .equipment-header,
      .equipment-row {
        display: flex;
        border-bottom: 1rpx solid #eee;

        .equipment-cell {
          padding: 12rpx 6rpx;
          text-align: center;
          border-right: 1rpx solid #eee;
          font-size: 24rpx;
          word-wrap: break-word;
          white-space: pre-wrap;
          vertical-align: middle;
          box-sizing: border-box;
          flex-shrink: 0;
        }
      }

      .equipment-header {
        background-color: #f5f5f5;
        font-weight: bold;

        .equipment-cell {
          background-color: #f5f5f5;
        }
      }
    }
  }

  .sign-image {
    width: 300rpx;
    height: 200rpx;
  }

  .notImg {
    text-align: center;
    color: #999;
    padding: 30rpx;
  }

  .bottomBtn {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 108rpx;
    background-color: #1770ff;
    color: white;
    font-size: 32rpx;
    z-index: 999;
  }
}

/* 全局样式类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
