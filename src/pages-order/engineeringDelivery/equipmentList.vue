<!--
 * @Descripttion: 全部工程-工程详情-器材清单
 * @Author: hehua
 * @Date: 2024-07-11 16:40:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-08-08 15:39:34
-->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="equipment-list-page">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container fcc">
      <text>加载中...</text>
    </view>

    <!-- 器材表格 -->
    <view v-else class="equipments">
      <!-- 表格标题行 -->
      <view class="table-row table-title-row">
        <view class="table-cell table-title">
          {{ !isMerge ? '器材合并清单' : '器材清单' }}
        </view>
      </view>

      <!-- 表格头部 -->
      <view class="table-row table-header-row">
        <view class="table-cell cell-index">序号</view>
        <view class="table-cell cell-name">器材名称</view>
        <view class="table-cell cell-brand">品牌</view>
        <view class="table-cell cell-model">型号</view>
        <view class="table-cell cell-quantity">数量</view>
        <view class="table-cell cell-source">来源</view>
        <view class="table-cell cell-memo">备注</view>
      </view>

      <!-- 表格内容 -->
      <template v-if="equipmentsList && equipmentsList.length > 0">
        <view class="table-row table-data-row" v-for="(item, index) in equipmentsList" :key="index">
          <view class="table-cell cell-index">{{ index + 1 }}</view>
          <view class="table-cell cell-name">{{ item.name }}</view>
          <view class="table-cell cell-brand">{{ item.brand || '--' }}</view>
          <view class="table-cell cell-model">{{ item.modelNumber || '--' }}</view>
          <view class="table-cell cell-quantity">{{ item.installQuantity || '--' }}</view>
          <view class="table-cell cell-source">{{ item.source || '--' }}</view>
          <view class="table-cell cell-memo">{{ item.memo || '--' }}</view>
        </view>
      </template>

      <!-- 空状态 -->
      <view v-else class="table-row table-data-row">
        <view class="table-cell no-data">暂无数据</view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <bottomBtn v-if="!isMerge" label="返回" @click="navigateBack" />
    <bottomBtn v-else label="器材同步至众包单" :isShowBack="true" @click="syncToCrowdsourcing" />
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'
import { equipmentType } from '@/utils/enums'
import { isEmpty } from '@/utils/index'
import bottomBtn from '@/components/button/bottomBtn.vue'

// 响应式数据
const loading = ref(false)
const equipmentsList = ref([])
const orderNo = ref('')
const customerQueryFlag = ref('')
const isMerge = ref(false)

// 获取路由参数
onLoad((options) => {
  orderNo.value = options?.orderNo || ''
  customerQueryFlag.value = options?.customerQueryFlag || ''
  // 从路由参数中获取 isMerge
  isMerge.value = options?.isMerge === 'true' || options?.isMerge === true

  // 根据 isMerge 动态设置导航栏标题
  uni.setNavigationBarTitle({
    title: isMerge.value ? '器材合并清单' : '器材清单',
  })

  if (orderNo.value) {
    getOrderEquipmentContentInfo()
  }
})

// 也可以在 onMounted 中通过 getCurrentPages 获取路由参数（备用方案）
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}

  // 如果 onLoad 中没有获取到，可以在这里再次尝试获取
  if (!orderNo.value) {
    orderNo.value = options?.orderNo || ''
    customerQueryFlag.value = options?.customerQueryFlag || ''
    isMerge.value = options?.isMerge === 'true' || options?.isMerge === true

    // 根据 isMerge 动态设置导航栏标题
    uni.setNavigationBarTitle({
      title: isMerge.value ? '器材合并清单' : '器材清单',
    })

    if (orderNo.value) {
      getOrderEquipmentContentInfo()
    }
  }
})

// 获取器材列表
const getOrderEquipmentContentInfo = async () => {
  try {
    loading.value = true
    const response = await httpGet('/drsp_elf/order/equipment/content_info', {
      orderNo: orderNo.value,
      summaryFlag: !isMerge.value,
      settled: customerQueryFlag.value,
    })

    const data = response?.data || {}
    equipmentsList.value = []

    // 辅助器材列表
    if (data.auxiliaryEquipments && Array.isArray(data.auxiliaryEquipments)) {
      data.auxiliaryEquipments.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.name,
          modelNumber: e.modelNumber,
          installQuantity: e.installQuantity + e.unit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    // 器材内容列表
    if (data.equipmentContents && Array.isArray(data.equipmentContents)) {
      data.equipmentContents.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.equipmentName,
          modelNumber: e.modelNumber,
          installQuantity: e.installQuantity + e.measureUnit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    // 其他结算器材列表
    if (data.otherSettleEquipments && Array.isArray(data.otherSettleEquipments)) {
      data.otherSettleEquipments.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.name,
          modelNumber: e.modelNumber,
          installQuantity: e.installQuantity + e.unit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    console.log('equipmentsList', equipmentsList.value)
  } catch (error) {
    console.error('获取器材列表失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none',
    })
  } finally {
    loading.value = false
  }
}

// 器材同步至众包单
const syncToCrowdsourcing = () => {
  console.log('器材同步至众包单')
  uni.navigateTo({
    url: `/pages-order/publicTool/syncToCrowdsourcing?orderNo=${orderNo.value}`,
  })
}

// 返回上一页
const navigateBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.equipment-list-page {
  height: 100vh;
  background-color: #fff;
  padding-bottom: 144rpx;
  box-sizing: border-box;
}

.loading-container {
  height: 400rpx;
  color: #999;
  font-size: 28rpx;
}

.equipments {
  overflow-x: scroll;
  width: 100vh;
  height: calc(100vw - 144rpx);
  margin-top: 290rpx;
  margin-left: -290rpx;
  transform: rotate(90deg);
  overflow: auto;

  .table-row {
    display: table;
    width: 100%;
    table-layout: fixed;
    border-bottom: 2rpx solid #eee;

    &.table-title-row {
      .table-cell.table-title {
        font-size: 26rpx;
        color: #333333;
        font-weight: 400;
        background-color: #f7f8fa;
        text-align: center;
        width: 1658rpx; // 所有列宽度总和: 98+320+320+320+120+160+320
        min-width: 1658rpx;
      }
    }

    &.table-header-row {
      background-color: #f7f8fa;

      .table-cell {
        font-size: 26rpx;
        color: #333333;
        font-weight: 400;
      }
    }

    &.table-data-row {
      .table-cell {
        font-size: 24rpx;
        color: #666666;
        font-weight: 400;
      }
    }
  }

  .table-cell {
    word-wrap: break-word;
    white-space: pre-wrap;
    vertical-align: middle;
    border: 2rpx solid #eee;
    padding: 20rpx;
    box-sizing: border-box;
    display: table-cell;
    text-align: center;

    &.cell-index {
      width: 98rpx;
    }

    &.cell-name {
      width: 320rpx;
    }

    &.cell-brand {
      width: 320rpx;
    }

    &.cell-model {
      width: 320rpx;
    }

    &.cell-quantity {
      width: 120rpx;
    }

    &.cell-source {
      width: 160rpx;
    }

    &.cell-memo {
      width: 320rpx;
    }

    &.no-data {
      width: 1658rpx; // 所有列宽度总和: 98+320+320+320+120+160+320
      min-width: 1658rpx;
      color: #999;
      font-size: 28rpx;
    }
  }
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
