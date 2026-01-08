<!-- 备件-仓库存储在线详情 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '备件详情',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="storage-detail">
    <!-- 备件详情 -->
    <view class="detail-info">
      <DetailCardTitle title="备件详情" />
      <view class="info-content">
        <view class="info-item">
          <text class="label">名称</text>
          <text class="value">{{ name }}</text>
        </view>
        <view class="info-item">
          <text class="label">型号</text>
          <text class="value">{{ model }}</text>
        </view>
        <view class="info-item">
          <text class="label">品牌</text>
          <text class="value">{{ brand }}</text>
        </view>
        <view class="info-item">
          <text class="label">总库存</text>
          <text class="value in-stock">{{ storeQuantity }}台</text>
        </view>
        <view class="info-item">
          <text class="label">在库库存</text>
          <text class="value in-stock">{{ canUsedQuantity }}台</text>
        </view>
        <view class="info-item" v-if="!cooperateQueryFlag">
          <text class="label">外协库存</text>
          <text class="value in-stock">{{ cooperateQuantity }}台</text>
        </view>
      </view>
    </view>

    <!-- 备件清单 -->
    <view class="storage-list">
      <view class="list-header">
        <DetailCardTitle title="备件清单" />
        <view class="desc">说明：最多只显示6个月内数据</view>
      </view>
      <view class="list-content">
        <view class="table">
          <view class="table-header">
            <view class="th" style="width: 200rpx">单号</view>
            <view class="th">类型</view>
            <view class="th">操作人</view>
            <view class="th">变更数量</view>
          </view>
          <view class="table-body">
            <view class="table-row" v-for="item in recordList" :key="item.orderNo">
              <view class="td order-no" style="width: 200rpx" @click="handleOrderClick(item)">
                {{ item.orderNo }}
              </view>
              <view class="td">{{ item.flowTypeDesc }}</view>
              <view class="td">{{ item.creatorName }}</view>
              <view class="td" :class="getAmountClass(item.changeQuantity)">
                {{ formatAmount(item.changeQuantity) }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottom-btn-wrapper">
      <view class="bottom-btn" @click="goBack">返回</view>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import DetailCardTitle from './components/detailCardTitle.vue'

// 设备信息
const recordList = ref([])

// 从路由参数获取数据
const equipmentId = ref('')
const name = ref('')
const model = ref('')
const brand = ref('')
const storeQuantity = ref(0)
const cooperateQuantity = ref(0)
const canUsedQuantity = ref(0)
const stockType = ref('')
const cooperateQueryFlag = ref(false)
const customerQueryFlag = ref(false)

// 处理单号点击事件
const handleOrderClick = (item) => {
  // 根据单号前缀判断跳转到不同页面
  // if (item.orderNo.includes('LZD')) {
  //   // 流转单详情
  //   uni.navigateTo({
  //     url: `/pages-server/sparePartsManager/flowOrderDetail/index?orderNo=${item.orderNo}&from=warehouseStorageOnlineDetail`,
  //   })
  // } else if (item.orderNo.includes('RKD') || item.orderNo.includes('CKD')) {
  //   // 入库出库单详情
  //   uni.navigateTo({
  //     url: `/pages-server/sparePartService/stockInDetail?orderNo=${item.orderNo}&from=warehouseStorageOnlineDetail`,
  //   })
  // } else if (item.stockType === 'ORDER_CIRCULATION' && item.linkInfo) {
  //   uni.navigateTo({
  //     url: `${item.linkInfo}&from=warehouseStorageOnlineDetail`,
  //   })
  // }
}

// 获取金额样式类
const getAmountClass = (amount) => {
  if (amount > 0) return 'amount-positive'
  if (amount < 0) return 'amount-negative'
  return ''
}

// 格式化金额
const formatAmount = (amount) => {
  return amount > 0 ? `+${amount}` : amount
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 获取设备详情
const getDeviceDetail = async () => {
  try {
    const res = await httpPost('/drsp_elf/warehouse/stock/equipment/flow/record/page', {
      equipmentId: equipmentId.value,
      stockType: stockType.value,
      cooperateQueryFlag: cooperateQueryFlag.value ? true : '',
      pageNum: 1,
      pageSize: 999,
      customerQueryFlag: customerQueryFlag.value ? true : '',
    })

    if (res.code === 0) {
      recordList.value = res.data.result || []
    }
  } catch (error) {
    console.error('获取备件流转记录失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none',
    })
  }
}

// 页面加载
onLoad((options) => {
  equipmentId.value = options.equipmentId || ''
  name.value = options.name || ''
  model.value = options.modelNumber || ''
  brand.value = options.brand || ''
  storeQuantity.value = Number(options.storeQuantity || 0)
  cooperateQuantity.value = Number(options.cooperateQuantity || 0)
  canUsedQuantity.value = Number(options.canUsedQuantity || 0)
  stockType.value = options.stockType || ''
  cooperateQueryFlag.value = options.cooperateQueryFlag === 'true'
  customerQueryFlag.value = options.customerQueryFlag === 'true'

  getDeviceDetail()
})
</script>

<style lang="scss" scoped>
.storage-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 24rpx 24rpx 120rpx;

  .detail-info {
    background: #fff;
    border-radius: 16rpx;
    padding: 32rpx;
    margin-bottom: 24rpx;

    .title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 32rpx;
    }

    .info-content {
      .info-item {
        display: flex;
        margin-bottom: 24rpx;

        &:last-child {
          margin-bottom: 0;
        }

        .label {
          min-width: 160rpx;
          color: #666;
          font-size: 28rpx;
        }

        .value {
          flex: 1;
          color: #333;
          font-size: 28rpx;

          &.in-stock {
            color: #07c160;
          }
        }
      }
    }
  }

  .storage-list {
    background: #fff;
    border-radius: 16rpx;
    padding: 32rpx;

    .list-header {
      margin-bottom: 32rpx;

      .title {
        font-size: 32rpx;
        font-weight: 500;
        color: #333;
        margin-bottom: 16rpx;
      }

      .desc {
        font-size: 24rpx;
        color: #999;
      }
    }

    .list-content {
      overflow-x: auto;
      width: 100%;

      .table {
        width: 100%;
        border-collapse: collapse;

        .table-header {
          display: flex;
          border-bottom: 2rpx solid #f5f5f5;

          .th {
            padding: 24rpx 16rpx;
            text-align: center;
            font-size: 28rpx;
            color: #666;
            font-weight: normal;
            flex: 1;
          }
        }

        .table-body {
          .table-row {
            display: flex;
            border-bottom: 2rpx solid #f5f5f5;

            .td {
              padding: 24rpx 16rpx;
              text-align: center;
              font-size: 28rpx;
              color: #333;
              flex: 1;

              &.order-no {
                color: #1989fa;
                word-break: break-all;

                &:active {
                  opacity: 0.8;
                }
              }

              &.amount-positive {
                color: #07c160;
              }

              &.amount-negative {
                color: #ff976a;
              }
            }
          }
        }
      }
    }
  }

  .bottom-btn-wrapper {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
    padding: 20rpx 30rpx;

    .bottom-btn {
      height: 88rpx;
      background: #4080ff;
      border-radius: 44rpx;
      text-align: center;
      line-height: 88rpx;
      color: #ffffff;
      font-size: 32rpx;
      font-weight: 500;
    }
  }
}
</style>
