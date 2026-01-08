<!-- 备件管家-协同库存 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '协同库存',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="warehouse-storage">
    <!-- 顶部组织选择 -->
    <TreeSelect
      ref="treeSelectRef"
      :data="selectedList"
      @onChange="onChangeIncludeChildAll"
      @onSelectOrg="onSelectOrg"
    />

    <!-- 内容区域 -->
    <!-- 协同库存 -->
    <view class="detail-card-title">
      <view class="detail-title">协同库存</view>
      <text class="subtitle">（向客户商的申请备件库存）</text>
    </view>

    <view class="storage-section external">
      <view class="external-list" v-if="cooperateList.length">
        <view
          class="external-item"
          v-for="item in cooperateList"
          :key="item.id"
          @click="goToDetail('external', item)"
        >
          <view class="stats-row">
            {{ item.orgName || '--' }}（{{ item.sceneName || '--' }}）
            <view class="i-carbon-chevron-right" />
          </view>
          <view class="external-item-info">
            <text>产品种类：{{ item.warehouseOverview?.groupCount || 0 }}</text>
            <text class="ml-20">备件库存：{{ item.warehouseOverview?.storeQuantity || 0 }}</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <uv-empty
          mode="search"
          text="暂无协同库存数据"
        />
      </view>
    </view>

    <!-- 底部按钮 -->
    <!-- <view class="bottom-btn-container">
      <view class="bottom-btn" @click="goBack">
        <text>返回</text>
      </view>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'

// 定义组件名称
defineOptions({
  name: 'CollaborativeInventory',
})

// 响应式数据
const treeSelectRef = ref()
const includeChildAll = ref(true)
const selectedOrgId = ref('')
const selectedList = ref([])
const cooperateList = ref([])

// 获取用户信息
const userStore = useUserStore()

// 页面加载时执行
onMounted(() => {
  fetchWarehouseList()
  getCustomerTree()
})

// 获取客户树数据
const getCustomerTree = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/customer/tree')
    selectedList.value = (data as any)?.result || []
  } catch (error) {
    console.error('获取客户树失败:', error)
  }
}

// 获取仓库列表
const fetchWarehouseList = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })
    const { data } = await httpPost('/drsp_elf/warehouse/cooperate/list', {
      orgId: selectedOrgId.value || '',
      includeChildAll: includeChildAll.value || '',
    })
    cooperateList.value = (data as any)?.result || []
  } catch (error) {
    console.error('获取仓库列表失败:', error)
    uni.showToast({
      title: '获取仓库列表失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 处理包含辖内选择变化
const onChangeIncludeChildAll = (value: boolean) => {
  includeChildAll.value = value
  fetchWarehouseList()
}

// 处理机构选择
const onSelectOrg = (data: any) => {
  selectedOrgId.value = data.id
  fetchWarehouseList()
}

// 跳转到详情页面
const goToDetail = (_name: string, item: any) => {
  const userInfo = userStore.userInfo
  uni.navigateTo({
    url: `/pages-server/sparePartService/external?warehouseId=${item.warehouseId}&cooperateTenantId=${userInfo.tenantId}&tenantId=${item.tenantId}`
  })
}
</script>

<style lang="scss" scoped>
.warehouse-storage {
  background: #f5f5f5;
  padding-bottom: 120rpx;
  min-height: 100vh;

  .detail-card-title {
    background-color: #fff;
    margin: 20rpx;
    margin-bottom: 0;
    padding: 20rpx;
    display: flex;
    align-items: baseline;
    justify-content: flex-start;
    border-bottom: 2rpx solid #f5f5f5;

    .detail-title {
      font-family: PingFangSC-Bold;
      position: relative;
      padding-left: 20rpx;
      font-size: 32rpx;
      color: #000000;
      line-height: 60rpx;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        background-color: #4080ff;
        width: 8rpx;
        height: 40rpx;
        border-radius: 2px;
        top: 10rpx;
      }
    }

    .subtitle {
      font-size: 24rpx;
      color: #999;
      margin-left: 10rpx;
    }
  }

  .storage-section {
    margin: 20rpx;
    margin-top: 0;
    background: #fff;
    height: calc(100vh - 360rpx);
    overflow-y: auto;

    .empty-state {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
    }

    .external-list {
      .external-item {
        position: relative;
        padding: 24rpx 32rpx;
        border-bottom: 2rpx solid #f5f5f5;

        .stats-row {
          display: flex;
          font-size: 28rpx;
          color: #000;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30rpx;

          .i-carbon-chevron-right {
            color: #999;
            font-size: 32rpx;
          }
        }

        .external-item-info {
          display: flex;
          align-items: center;
          font-size: 28rpx;
          color: #666;

          .ml-20 {
            margin-left: 40rpx;
          }
        }
      }
    }
  }

}

.bottom-btn-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 120rpx;
  padding: 15rpx 30rpx;
  background-color: #fff;
  box-sizing: border-box;
  border-top: 1rpx solid #eef2f6;
  z-index: 99;
}

.bottom-btn {
  width: 100%;
  height: 90rpx;
  background-color: #4080ff;
  border-radius: 45rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 32rpx;

  &:active {
    opacity: 0.8;
  }
}
</style>