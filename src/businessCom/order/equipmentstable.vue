<template>
  <view class="equipments-container">
    <uv-button
      v-if="equipmentsList.length && isShowSync"
      @click="syncToCrowdsourcing"
      class="syncToCrowdsourcing"
      type="primary"
      :customStyle="{
        position: 'absolute',
        marginLeft: '380rpx',
        top: '-48rpx',
        width: '280rpx',
        height: '50rpx',
        fontSize: '24rpx',
      }"
    >
      器材同步至众包单
    </uv-button>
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
        <view class="table-cell header-cell" style="width: 160rpx">供应</view>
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
          <view class="table-cell" style="width: 160rpx">{{ item.type || '--' }}</view>
          <view class="table-cell" style="width: 160rpx">{{ item.supplyMode }}</view>
          <view class="table-cell" style="width: 160rpx">
            {{ item.settled !== '' ? (item.settled ? '是' : '否') : '--' }}
          </view>
          <view class="table-cell" style="width: 320rpx">{{ item.memo || '--' }}</view>
        </view>
      </view>
    </view>
    <text v-else style="color: #ccc">暂无器材</text>
  </view>
</template>

<script lang="ts" setup>
import { computed, withDefaults } from 'vue'

defineOptions({
  name: 'EquipmentsTable',
})

interface Equipment {
  name: string
  brand?: string
  modelNumber?: string
  installQuantity?: number | string
  unit?: string
  type?: string
  supplyMode?: string
  settled?: boolean | string
  memo?: string
}

const props = withDefaults(
  defineProps<{
    equipmentsList: Equipment[]
    isShowSync?: boolean
  }>(),
  {
    isShowSync: true,
  },
)

// 获取路由参数
const orderNo = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.orderNo || ''
})

const syncToCrowdsourcing = () => {
  console.log('器材同步至众包单')
  uni.navigateTo({
    url: `/pages-order/publicTool/syncToCrowdsourcing?orderNo=${orderNo.value}`,
  })
}
</script>

<style lang="scss" scoped>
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

.syncToCrowdsourcing {
  position: absolute;
  right: 0;
  top: -50rpx;
}

.equipments-container {
  position: relative;
}
</style>
