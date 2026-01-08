<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '巡检清单',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>
<template>
  <view class="inspectMenu">
    <view class="equipments" v-if="deviceGroupList.length">
      <!-- 表格头部 -->
      <view class="table-header">
        <view class="table-cell header-cell" style="width: 240rpx">巡检内容分组</view>
        <view class="table-cell header-cell" style="width: 240rpx">巡检内容分项</view>
        <view class="table-cell header-cell" style="width: 450rpx">巡检内容</view>
        <view class="table-cell header-cell" style="width: 180rpx">是否合格</view>
      </view>
      <!-- 表格内容 -->
      <view class="table-content">
        <template v-for="(group, groupIndex) in deviceGroupList">
          <template v-for="(type, typeIndex) in group.deviceTypeList">
            <view
              v-for="(item, itemIndex) in type.contentList"
              :key="`${groupIndex}-${typeIndex}-${itemIndex}`"
              class="table-row"
            >
              <!-- 分组列 -->
              <view class="table-cell" style="width: 240rpx">
                <text v-if="typeIndex === 0 && itemIndex === 0">{{ group.name }}</text>
              </view>
              <!-- 分项列 -->
              <view class="table-cell" style="width: 240rpx">
                <text v-if="itemIndex === 0">{{ type.name }}</text>
              </view>
              <!-- 内容列 -->
              <view class="table-cell" style="width: 450rpx">{{ item.name }}</view>
              <!-- 是否合格列 -->
              <view class="table-cell" style="width: 180rpx">
                {{ item.qualified == 1 ? '是' : '否' }}
              </view>
            </view>
          </template>
        </template>
      </view>
    </view>
    <view v-else class="empty-state">
      <text style="color: #ccc">暂无巡检内容</text>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottomBtn fcc" @click="goBack">
      <text class="btn-text">返回</text>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'

defineOptions({
  name: 'InspectMenu',
})

// 响应式数据
const orderNo = ref('')
const pageLoad = ref(false)
const deviceGroupList = ref([])

// 获取路由参数
onLoad((options) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const routeOptions = (currentPage as any)?.options || {}
  orderNo.value = routeOptions.orderNo || options?.orderNo || ''

  // 页面加载时获取数据
  getInspectionOrderDetail()
})

// 获取订单详情
const getInspectionOrderDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({
      title: '详情获取中...',
    })

    const { data } = await httpGet('/drsp_elf/inspect/order/child/detail', {
      orderNo: orderNo.value,
    })

    deviceGroupList.value = data?.checkList?.deviceGroupList || []
    console.log('deviceGroupList', deviceGroupList.value)
    uni.hideLoading()
  } catch (error) {
    console.error('获取订单详情失败', error)
    uni.hideLoading()
    pageLoad.value = true
  }
}

// 计算占据行数
const getRowSpan = (group: any) => {
  return group.deviceTypeList.reduce(
    (total: number, type: any) => total + type.contentList.length,
    0,
  )
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
</script>
<style lang="scss" scoped>
.inspectMenu {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.equipments {
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  margin: 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  border: 1px solid #eee;

  .table-header,
  .table-row {
    display: flex;
    min-width: max-content;
    border-bottom: 1px solid #eee;
    flex-shrink: 0;
  }

  .table-header {
    background-color: #f8f9fa;
    font-weight: 400;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .table-content {
    max-height: calc(100vh - 200rpx);
    overflow-y: auto;
    overflow-x: hidden;
  }

  .table-cell {
    word-wrap: break-word;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    border-right: 1px solid #eee;
    min-width: 160rpx;
    padding: 20rpx;
    box-sizing: border-box;
    text-align: center;
    font-size: 24rpx;
    color: #666666;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80rpx;
    flex-shrink: 0;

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

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  font-size: 28rpx;
}

.bottomBtn {
  height: 100rpx;
  background-color: #1770ff;
  margin: 20rpx;
  border-radius: 16rpx;

  .btn-text {
    color: #fff;
    font-size: 32rpx;
    font-weight: 500;
  }
}

// 通用样式类
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
