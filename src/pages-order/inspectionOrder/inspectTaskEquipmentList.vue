<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '器材清单',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>
<template>
  <view class="equipments-container">
    <view class="equipments" v-if="equipmentsList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 97.5rpx">序号</view>
        <view class="table-cell header-cell" style="width: 320rpx">器材名称</view>
        <view class="table-cell header-cell" style="width: 320rpx">品牌</view>
        <view class="table-cell header-cell" style="width: 320rpx">型号</view>
        <view class="table-cell header-cell" style="width: 120rpx">数量</view>
        <view class="table-cell header-cell" style="width: 97.5rpx">单位</view>
        <view class="table-cell header-cell" style="width: 160rpx">来源</view>
        <view class="table-cell header-cell" style="width: 160rpx">是否结算</view>
        <view class="table-cell header-cell" style="width: 320rpx">备注</view>
      </view>
      <!-- 表格内容 -->
      <view class="table-content">
        <view class="table-row" v-for="(item, index) in equipmentsList" :key="index">
          <view class="table-cell" style="width: 97.5rpx">{{ index + 1 }}</view>
          <view class="table-cell" style="width: 320rpx">{{ item.name }}</view>
          <view class="table-cell" style="width: 320rpx">{{ item.brand || '--' }}</view>
          <view class="table-cell" style="width: 320rpx">{{ item.modelNumber || '--' }}</view>
          <view class="table-cell" style="width: 120rpx">{{ item.installQuantity || '--' }}</view>
          <view class="table-cell" style="width: 97.5rpx">{{ item.unit || '--' }}</view>
          <view class="table-cell" style="width: 160rpx">{{ item.source || '--' }}</view>
          <view class="table-cell" style="width: 160rpx">{{ item.settled || '--' }}</view>
          <view class="table-cell" style="width: 320rpx">{{ item.memo || '--' }}</view>
        </view>
      </view>
    </view>
    <text v-else style="color: #ccc">暂无器材</text>

    <!-- 底部按钮 -->
    <!-- <view class="bottomBtn fcc">
      <uv-button
        type="primary"
        @click="goBack"
        :customStyle="{
          width: '690rpx',
          height: '88rpx',
          fontSize: '32rpx',
        }"
      >
        返回
      </uv-button>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
import { equipmentType } from '@/utils/enums'
import { isEmpty } from '@/utils/validate'

defineOptions({
  name: 'InspectTaskEquipmentList',
})

// 响应式数据
const orderNo = ref('')
const customerQueryFlag = ref('')
const equipmentsList = ref([])

// 获取路由参数
const getRouteParams = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  orderNo.value = options.orderNo || ''
  customerQueryFlag.value = options.customerQueryFlag || ''
}

// 获取器材列表
const getOrderEquipmentContentInfo = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/equipment/content_info', {
      orderNo: orderNo.value,
      settled: customerQueryFlag.value,
    })

    equipmentsList.value = []

    // 辅助器材列表
    if (data.auxiliaryEquipments && data.auxiliaryEquipments.length > 0) {
      data.auxiliaryEquipments.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.name,
          modelNumber: e.modelNumber, // 使用数量
          installQuantity: e.installQuantity,
          unit: e.unit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    // 器材内容列表
    if (data.equipmentContents && data.equipmentContents.length > 0) {
      data.equipmentContents.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.equipmentName,
          modelNumber: e.modelNumber,
          installQuantity: e.installQuantity, // 安装数量
          unit: e.measureUnit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    // 其他结算器材列表
    if (data.otherSettleEquipments && data.otherSettleEquipments.length > 0) {
      data.otherSettleEquipments.forEach((e: any) => {
        equipmentsList.value.push({
          brand: e.brand,
          name: e.name,
          modelNumber: e.modelNumber,
          installQuantity: e.installQuantity, // 安装数量
          unit: e.unit,
          source: !isEmpty(e.type) ? equipmentType[e.type] : '--',
          settled: !isEmpty(e.settled) ? (e.settled ? '是' : '否') : '--',
          memo: e.memo,
        })
      })
    }

    console.log('data', data)
    console.log('equipmentsList', equipmentsList.value)
  } catch (error) {
    console.error('获取器材列表失败:', error)
    uni.showToast({
      title: '获取器材列表失败',
      icon: 'none',
    })
  }
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 生命周期
onMounted(() => {
  getRouteParams()
  getOrderEquipmentContentInfo()
})
</script>
<style lang="scss" scoped>
.equipments-container {
  position: relative;
  padding: 20rpx;
  height: 100vh;
  box-sizing: border-box;
}

.equipments {
  overflow-x: auto;
  overflow-y: hidden;
  margin-top: 20rpx;
  width: 100%;
  border: 1px solid #eee;
  border-radius: 8rpx;

  .equipments-title {
    font-size: 24rpx;
    padding: 10rpx 0 0;
    color: #666666;
  }

  .table-header,
  .table-row {
    display: flex;
    min-width: max-content; /* 确保表格行不会被压缩 */
    border-bottom: 1px solid #eee;
    flex-shrink: 0; /* 防止flex项目收缩 */
  }

  .table-header {
    background-color: #f8f9fa;
    font-weight: 400;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .table-content {
    max-height: 600rpx; /* 设置最大高度，超出时垂直滚动 */
    // overflow-y: auto;
    // overflow-x: hidden;
  }

  .table-cell {
    word-wrap: break-word;
    white-space: nowrap; /* 防止文字换行，保持单行显示 */
    overflow: hidden;
    text-overflow: ellipsis; /* 超出部分显示省略号 */
    vertical-align: middle;
    border-right: 1px solid #eee;
    min-width: 160rpx; /* 设置最小宽度 */
    padding: 20rpx;
    box-sizing: border-box;
    text-align: center;
    font-size: 24rpx;
    color: #666666;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80rpx;
    flex-shrink: 0; /* 防止单元格收缩 */

    &:last-child {
      border-right: none;
    }
  }

  .header-cell {
    font-size: 26rpx;
    color: #333333;
    font-weight: 400;
    background-color: #f8f9fa;
  }

  .table-row:last-child {
    border-bottom: none;
  }
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx;
  background-color: #fff;
  border-top: 1px solid #eee;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
