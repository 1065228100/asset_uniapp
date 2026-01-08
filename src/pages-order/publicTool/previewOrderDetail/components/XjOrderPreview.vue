<!-- 运维工单预览详情 -->
<template>
  <view class="preview-order-detail">
    <!-- <uv-loading-page :loading="loading" loading-text="加载中..."> -->
    <view class="pageContent">
      <!-- 头部内容 -->
      <view class="header-content fbc">
        <image :src="orderDetail.shareLink" alt="二维码" class="qr-code" />
        <view class="header-info fcc">巡检服务单</view>
        <text class="header-subtitle">数字化让运维变得更简单</text>
      </view>

      <!-- 主要内容区域 -->
      <view class="content-wrapper">
        <!-- 基本信息表格 -->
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
            <view class="value">{{ orderDetail.customerTenantName || '--' }}</view>
          </view>

          <!-- 机构 -->
          <view class="table-row">
            <view class="label">机构</view>
            <view class="value">{{ orderDetail.customerName || '--' }}</view>
          </view>

          <!-- 地址 -->
          <view class="table-row">
            <view class="label">地址</view>
            <view class="value">{{ orderDetail.address || '--' }}</view>
          </view>

          <!-- 任务信息标题 -->
          <view class="section-title">任务信息</view>

          <!-- 巡检任务 -->
          <view class="table-row">
            <view class="label">巡检任务</view>
            <view class="value">{{ orderDetail.contact || '--' }}</view>
          </view>

          <!-- 巡检周期 -->
          <view class="table-row">
            <view class="label">巡检周期</view>
            <view class="value">{{ orderDetail.cycle || '--' }}</view>
          </view>

          <!-- 起止日期 -->
          <view class="table-row">
            <view class="label">起止日期</view>
            <view class="value">
              {{ filterTime(orderDetail, 'startTime') }} -
              {{ filterTime(orderDetail, 'endTime') }}
            </view>
          </view>

          <!-- 路数 -->
          <view class="table-row">
            <view class="label">路数</view>
            <view class="value">
              {{ (orderDetail.cameraWay && orderDetail.cameraWay.actualCount) || '--' }}
            </view>
          </view>

          <!-- 服务信息标题 -->
          <view class="section-title">服务信息</view>

          <!-- 服务信息内容 -->
          <view class="table-row">
            <view class="value full-width">
              <view v-if="deviceGroupList.length > 0" class="inner-table">
                <!-- 表头 -->
                <view class="table-header">
                  <view class="th" style="width: 80rpx">序号</view>
                  <view class="th" style="width: 160rpx">巡检内容分组</view>
                  <view class="th" style="width: 160rpx">巡检内容分项</view>
                  <view class="th" style="width: 200rpx">巡检内容</view>
                  <view class="th" style="width: 120rpx">是否合格</view>
                  <view class="th" style="width: 140rpx">备注</view>
                </view>

                <!-- 表体 -->
                <view class="table-body">
                  <view v-for="(group, groupIndex) in deviceGroupList" :key="`group-${groupIndex}`">
                    <view
                      v-for="(type, typeIndex) in group.deviceTypeList"
                      :key="`type-${groupIndex}-${typeIndex}`"
                    >
                      <view
                        v-for="(item, itemIndex) in type.contentList"
                        :key="`item-${groupIndex}-${typeIndex}-${itemIndex}`"
                        class="table-row-inner"
                      >
                        <!-- 序号列 -->
                        <view
                          v-if="typeIndex === 0 && itemIndex === 0"
                          class="td"
                          style="width: 80rpx"
                        >
                          {{ groupIndex + 1 }}
                        </view>
                        <view v-else class="td" style="width: 80rpx; border: none"></view>

                        <!-- 巡检内容分组列 -->
                        <view
                          v-if="typeIndex === 0 && itemIndex === 0"
                          class="td"
                          style="width: 160rpx"
                        >
                          {{ group.name }}
                        </view>
                        <view v-else class="td" style="width: 160rpx; border: none"></view>

                        <!-- 巡检内容分项列 -->
                        <view v-if="itemIndex === 0" class="td" style="width: 160rpx">
                          {{ type.name }}
                        </view>
                        <view v-else class="td" style="width: 160rpx; border: none"></view>

                        <!-- 巡检内容列 -->
                        <view class="td" style="width: 200rpx">{{ item.name }}</view>

                        <!-- 是否合格列 -->
                        <view class="td" style="width: 120rpx">
                          {{ item.qualified == 1 ? '是' : '否' }}
                        </view>

                        <!-- 备注列 -->
                        <view class="td" style="width: 140rpx">{{ '--' }}</view>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
              <view v-else class="notImg">暂无服务信息</view>
            </view>
          </view>

          <!-- 巡检建议 -->
          <view class="table-row">
            <view class="label">巡检建议</view>
            <view class="value">
              {{ (orderDetail.checkList && orderDetail.checkList.suggestion) || '--' }}
            </view>
          </view>

          <!-- 巡检路数 -->
          <view class="table-row">
            <view class="label">巡检路数</view>
            <view class="value">
              {{ (orderDetail.checkList && orderDetail.checkList.contentNum) || '--' }}
            </view>
          </view>

          <!-- 工程师 -->
          <view class="table-row">
            <view class="label">工程师</view>
            <view class="value">{{ orderDetail.engineerNames || '--' }}</view>
          </view>

          <!-- 完工时间 -->
          <view class="table-row">
            <view class="label">完工时间</view>
            <view class="value">{{ filterTime(orderDetail, 'finishTime') }}</view>
          </view>

          <!-- 服务商 -->
          <view class="table-row">
            <view class="label">服务商</view>
            <view class="value">{{ orderDetail.tenantName || '--' }}</view>
          </view>

          <!-- 服务站点 -->
          <view class="table-row">
            <view class="label">服务站点</view>
            <view class="value">{{ orderDetail.providerName || '--' }}</view>
          </view>

          <!-- 收费类型 -->
          <view class="table-row">
            <view class="label">收费类型</view>
            <view class="value">{{ orderDetail.settledNeedDesc || '--' }}</view>
          </view>

          <!-- 巡检前图片标题 -->
          <view class="section-title">巡检前图片</view>

          <!-- 巡检前图片内容 -->
          <view class="table-row">
            <view class="value full-width">
              <view
                class="image-grid"
                v-if="
                  orderDetail.checkList &&
                  orderDetail.checkList.beforeFileUrls &&
                  orderDetail.checkList.beforeFileUrls.length > 0
                "
              >
                <view
                  v-for="(image, index) in orderDetail.checkList.beforeFileUrls"
                  :key="index"
                  class="image-container"
                  @click="onImagePreview(orderDetail.checkList.beforeFileUrls, index)"
                >
                  <image class="image" :src="image" mode="aspectFill" />
                </view>
              </view>
              <view v-else class="notImg">暂无图片</view>
            </view>
          </view>

          <!-- 巡检后图片标题 -->
          <view class="section-title">巡检后图片</view>

          <!-- 巡检后图片内容 -->
          <view class="table-row">
            <view class="value full-width">
              <view
                class="image-grid"
                v-if="
                  orderDetail.checkList &&
                  orderDetail.checkList.afterFileUrls &&
                  orderDetail.checkList.afterFileUrls.length > 0
                "
              >
                <view
                  v-for="(image, index) in orderDetail.checkList.afterFileUrls"
                  :key="index"
                  class="image-container"
                  @click="onImagePreview(orderDetail.checkList.afterFileUrls, index)"
                >
                  <image class="image" :src="image" mode="aspectFill" />
                </view>
              </view>
              <view v-else class="notImg">暂无图片</view>
            </view>
          </view>

          <!-- 器材信息标题 -->
          <view class="section-title">器材信息</view>

          <!-- 器材信息内容 -->
          <view class="table-row">
            <view class="value full-width">
              <view v-if="mergeEquipments && mergeEquipments.length > 0" class="inner-table">
                <!-- 表头 -->
                <view class="table-header">
                  <view class="th" style="width: 97.5rpx">ID</view>
                  <view class="th" style="width: 150rpx">器材名称</view>
                  <view class="th" style="width: 120rpx">品牌</view>
                  <view class="th" style="width: 112.5rpx">型号</view>
                  <view class="th" style="width: 135rpx">数量</view>
                  <view class="th" style="width: 97.5rpx">单位</view>
                  <view class="th" style="width: 150rpx">说明</view>
                </view>

                <!-- 表体 -->
                <view class="table-body">
                  <view
                    v-for="(item, index) in mergeEquipments"
                    :key="index"
                    class="table-row-inner"
                  >
                    <view class="td" style="width: 97.5rpx">{{ index + 1 }}</view>
                    <view class="td" style="width: 150rpx">{{ item.name || '--' }}</view>
                    <view class="td" style="width: 120rpx">{{ item.brand || '--' }}</view>
                    <view class="td" style="width: 112.5rpx">{{ item.modelNumber || '--' }}</view>
                    <view class="td" style="width: 135rpx">
                      {{ item.installQuantity || '--' }}
                    </view>
                    <view class="td" style="width: 97.5rpx">{{ item.unit || '--' }}</view>
                    <view class="td" style="width: 150rpx">{{ item.memo || '--' }}</view>
                  </view>
                </view>
              </view>
              <view v-else class="notImg">暂无器材信息</view>
            </view>
          </view>

          <!-- 验收信息标题 -->
          <view class="section-title">验收信息</view>

          <!-- 响应速度 -->
          <view class="table-row">
            <view class="label">响应速度</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.commentInfo"
                :value="orderDetail.commentInfo.speed"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
              <text v-else>--</text>
            </view>
          </view>

          <!-- 服务态度 -->
          <view class="table-row">
            <view class="label">服务态度</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.commentInfo"
                :value="orderDetail.commentInfo.attitude"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
              <text v-else>--</text>
            </view>
          </view>

          <!-- 服务质量 -->
          <view class="table-row">
            <view class="label">服务质量</view>
            <view class="value">
              <uv-rate
                v-if="orderDetail.commentInfo"
                :value="orderDetail.commentInfo.quality"
                :size="30"
                readonly
                active-color="#ffd21e"
                inactive-color="#eee"
              />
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

<script lang="ts" setup>
import { ref, computed, onMounted, watch, withDefaults } from 'vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { useUserStore } from '@/store/user'

defineOptions({
  name: 'XjOrderPreview',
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
const orderDetail = ref<any>({}) // 订单预览数据
const loading = ref(false)



// 计算属性
const deviceGroupList = computed(() => {
  return orderDetail.value?.checkList?.deviceGroupList || []
})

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
    return mergeEquipments.filter((item) => item.settled === true)
  }

  return mergeEquipments
})

/**
 * 获取详情
 */
const getDetail = async (orderNo: string) => {
  loading.value = true
  try {
    const res = await httpGet<any>('/drsp_elf/bank/order/detail', { orderNo })
    orderDetail.value = res.data || {}
  } catch (error) {
    console.error('获取订单详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听 props 变化
watch(
  () => props.orderNo,
  (newOrderNo) => {
    console.log('XjOrderPreview orderNo changed:', newOrderNo)
    if (newOrderNo) {
      getDetail(newOrderNo)
    }
  },
  { immediate: true },
)

// 方法
const getRowSpan = (group: any) => {
  return group.deviceTypeList.reduce(
    (total: number, type: any) => total + type.contentList.length,
    0,
  )
}

/**
 * 点击返回
 */
const onGoBack = () => {
  uni.navigateBack()
}

/**
 * 获取时间
 * @param data
 * @param field
 */
const filterTime = (data: any, field: string) => {
  if (!data) return '--'
  if (!data[field]) return '--'
  return timeFormat(data[field] * 1, 'YYYY-MM-DD HH:mm')
}

/**
 * 点击预览故障图片
 * @param images
 * @param startPosition
 */
const onImagePreview = (images: string[], startPosition: number) => {
  uni.previewImage({
    urls: images,
    current: startPosition,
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

  .content-wrapper {
    padding: 0 12rpx;
  }

  .service-table {
    border-collapse: collapse;
    width: 100%;

    .table-row {
      display: flex;
      border: 1rpx solid #dcdcdc;
      min-height: 60rpx;

      .label {
        background-color: #f0f0f0;
        font-weight: bold;
        min-width: 120rpx;
        width: 150rpx;
        padding: 12rpx;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        border-right: 1rpx solid #dcdcdc;
        box-sizing: border-box;
      }

      .value {
        flex: 1;
        padding: 12rpx;
        text-align: left;
        display: flex;
        align-items: center;
        box-sizing: border-box;

        &.full-width {
          width: 100%;
        }
      }
    }

    .section-title {
      background-color: #d0cece;
      font-weight: bold;
      text-align: center;
      padding: 15rpx;
      border: 1rpx solid #dcdcdc;
      width: 100%;
      box-sizing: border-box;
    }
  }

  .inner-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 15rpx;
    overflow-x: auto;

    .table-header {
      display: flex;
      background-color: #f5f5f5;

      .th {
        border: 1rpx solid #dcdcdc;
        padding: 6rpx;
        text-align: center;
        font-weight: bold;
        word-wrap: break-word;
        white-space: pre-wrap;
        vertical-align: middle;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 60rpx;
      }
    }

    .table-body {
      .table-row-inner {
        display: flex;

        .td {
          border: 1rpx solid #eee;
          padding: 6rpx;
          text-align: center;
          word-wrap: break-word;
          white-space: pre-wrap;
          vertical-align: middle;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60rpx;
        }
      }
    }
  }

  .image-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 30rpx;
    justify-content: center;
    padding: 15rpx;

    .image-container {
      text-align: center;

      .image {
        width: 150rpx;
        height: 150rpx;
        border-radius: 12rpx;
      }
    }
  }

  .sign-image {
    width: 300rpx;
    height: 200rpx;
    height: auto;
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
    font-size: 30rpx;
    font-weight: bold;
    z-index: 100;
  }
}

/* 样式类名定义 */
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
