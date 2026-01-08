<route lang="json5">
{
  style: {
    navigationBarTitleText: '仓库管理',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>

<template>
  <view class="warehouse-storage">
    <!-- 顶部组织选择 -->
    <TreeSelect ref="treeSelect" @onChange="onChangeIncludeChildAll" @onSelectOrg="onSelectOrg" />

    <!-- 骨架屏 -->
    <template v-if="!dataLoaded">
      <view class="skeleton-container warehouse-card">
        <uv-skeleton title avatar :row="3" />
        <uv-skeleton title :row="6" />
        <uv-skeleton title :row="2" />
      </view>
      <view class="skeleton-container storage-section">
        <uv-skeleton title :row="3" />
      </view>
      <view class="skeleton-container storage-section">
        <uv-skeleton title :row="3" />
      </view>
    </template>

    <!-- 内容区域 -->
    <template v-else>
      <!-- 仓库信息卡片 -->
      <template v-if="warehouseList.length > 0">
        <view class="warehouse-card" v-if="currentWarehouse">
          <view class="warehouse-header">
            <view class="warehouse-icon">
              <image :src="warehouseIcon" alt="仓库" />
            </view>
            <view class="warehouse-title">
              <view class="name">{{ currentWarehouse.name }}</view>
              <view class="id">ID:{{ currentWarehouse.id }}</view>
            </view>
            <view class="switch-btn" @click="showWarehouseList">
              <text>仓库切换</text>
              <view class="i-carbon-chevron-right"></view>
            </view>
          </view>

          <uv-cell-group :border="false">
            <uv-cell title="所属机构" :value="currentWarehouse.orgName" />
            <uv-cell title="仓库管理角色" :value="currentWarehouse.roleName" />
            <uv-cell title="收货联系人" :value="currentWarehouse.contactPerson" />
            <uv-cell title="联系电话" :value="currentWarehouse.contactTel" />
            <uv-cell title="收货地址" :value="currentWarehouse.address" />
            <uv-cell title="备注说明" :value="currentWarehouse.remark" />
            <uv-cell title="创建时间" :value="timeFormat(currentWarehouse.createTime)" />
          </uv-cell-group>

          <view class="storage-stats" v-if="stockStats.totalStats">
            <view class="stats-item">
              <view class="label">总库存数</view>
              <view class="value">
                <text>产品种类：</text>
                <text class="number">{{ stockStats.totalStats.groupCount }}</text>
                <text>备件库存：</text>
                <text class="number">{{ stockStats.totalStats.storeQuantity }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 在库库存 -->
        <view class="storage-section" v-if="stockStats.warehouseStats">
          <view class="external-list">
            <view
              class="external-item"
              v-for="item in stockStats.warehouseStats"
              :key="item.id"
              @click="goToDetail('warehouseStorageOnline', item)"
            >
              <view class="company-name">{{ item.name }}</view>
              <view class="stats-row">
                <text>产品种类：{{ item.groupCount }}</text>
                <text>备件库存：{{ item.canUsedQuantity }}</text>
              </view>
              <view class="i-carbon-chevron-right"></view>
            </view>
          </view>
        </view>

        <!-- 外协库存 -->
        <view class="storage-section external" v-if="stockStats.cooperateStats.length">
          <view class="section-header">
            <view class="title">外协库存</view>
            <view class="subtitle">(客户商的申请后分配的备件库存)</view>
          </view>
          <view class="external-list">
            <view
              class="external-item"
              v-for="item in stockStats.cooperateStats"
              :key="item.id"
              @click="goToDetail('external', item)"
            >
              <view class="company-name">{{ item.name }}</view>
              <view class="stats-row">
                <text>产品种类：{{ item.groupCount }}</text>
                <text>备件库存：{{ item.canUsedQuantity }}</text>
              </view>
              <view class="i-carbon-chevron-right"></view>
            </view>
          </view>
        </view>

        <view class="tips">
          <view class="i-carbon-information"></view>
          <text>总库存数等于在库库存和外协库存总和。</text>
        </view>
      </template>

      <!-- 空状态展示 -->
      <template v-else>
        <view class="empty-state">
          <uv-empty class="custom-empty" mode="search" description="暂无仓库数据" />
        </view>
      </template>
    </template>

    <!-- 底部按钮 -->
    <bottom-btn class="bottom-btn" label="返回" @click="goBack" />

    <!-- 仓库切换弹窗 -->
    <uv-popup v-model="showWarehousePopup" mode="bottom" round closeable class="warehouse-popup">
      <view class="popup-title">选择仓库</view>
      <view class="warehouse-list">
        <template v-if="!dataLoaded">
          <view class="skeleton-container">
            <uv-skeleton title :row="2" v-for="i in 3" :key="i" />
          </view>
        </template>
        <template v-else>
          <view
            v-for="item in warehouseList"
            :key="item.warehouseId"
            class="warehouse-item"
            :class="{ active: currentWarehouse?.id === item.warehouseId }"
            @click="handleSelectWarehouse(item)"
          >
            <view class="warehouse-info">
              <view class="name">{{ item.warehouseName }}</view>
              <view class="org-name">{{ item.orgName }}</view>
            </view>
            <view
              class="i-carbon-checkmark"
              v-if="currentWarehouse?.id === item.warehouseId"
            ></view>
          </view>
        </template>
      </view>
    </uv-popup>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import TreeSelect from '@/components/form/orgPicker/treeSelect.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { timeFormat } from '@/utils/index'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

// 响应式数据
const warehouseIcon = `${IMG_BASE_URL}/apply/warehouse-icon.png`
const includeChildAll = ref(true)
const selectedOrgId = ref('')
const warehouseList = ref<any[]>([])
const currentWarehouse = ref<any>(null)
const showWarehousePopup = ref(false)
const stockStats = reactive({
  totalStats: null as any, // 总库存统计
  warehouseStats: [] as any[], // 在库库存统计
  cooperateStats: [] as any[], // 外协库存统计
})
const dataLoaded = ref(false)

// 页面加载时执行
onLoad(() => {
  fetchWarehouseList()
})

// 获取仓库列表
const fetchWarehouseList = async () => {
  dataLoaded.value = false
  try {
    uni.showLoading({ title: '详情获取中...' })
    const res = await httpPost('/drsp_elf/warehouse/list', {
      orgId: selectedOrgId.value || '',
      includeChildAll: includeChildAll.value || '',
    })

    if (res.code === 0 && Array.isArray(res.data?.result) && res.data?.result.length) {
      warehouseList.value = res.data.result
      console.log(warehouseList.value)
      handleSelectWarehouse(
        warehouseList.value.find((item) => item.defaultFlag) || warehouseList.value[0],
      )
    } else {
      // 展示空状态
      dataLoaded.value = true
      uni.showToast({ title: '暂无仓库', icon: 'none' })
      // 清空仓库列表
      currentWarehouse.value = null
      stockStats.totalStats = null
      stockStats.warehouseStats = []
      stockStats.cooperateStats = []
      warehouseList.value = []
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  } finally {
    uni.hideLoading()
  }
}

// 选择仓库
const handleSelectWarehouse = async (warehouse: any) => {
  currentWarehouse.value = {
    id: warehouse.warehouseId,
    name: warehouse.warehouseName,
    orgId: warehouse.orgId,
    orgName: warehouse.orgName,
    roleId: warehouse.roleId,
    roleName: warehouse.roleName,
    sceneId: warehouse.sceneId,
    sceneName: warehouse.sceneName,
    tenantId: warehouse.tenantId,
    tenantName: warehouse.tenantName,
    contactPerson: warehouse.contact,
    contactTel: warehouse.contactTel,
    address: warehouse.contactAddress,
    remark: warehouse.memo,
    createTime: warehouse.createTime,
    defaultFlag: warehouse.defaultFlag,
    visibleTenantIdList: warehouse.visibleTenantIdList,
    visibleTenantNames: warehouse.visibleTenantNames,
  }
  showWarehousePopup.value = false
  // 切换仓库后重新获取库存概览
  await fetchStockOverview()
}

// 获取库存概览
const fetchStockOverview = async () => {
  if (!currentWarehouse.value?.id) return

  dataLoaded.value = false
  try {
    uni.showLoading({ title: '详情获取中...' })
    const res = await httpPost('/drsp_elf/warehouse/stock/overview', {
      warehouseId: currentWarehouse.value.id,
    })

    if (res.code === 0) {
      const { warehouseStockStats } = res.data
      if (warehouseStockStats?.[0]) {
        // 设置总库存数据
        stockStats.totalStats = {
          groupCount: warehouseStockStats[0].groupCount,
          storeQuantity: warehouseStockStats[0].storeQuantity,
        }

        // 设置在库库存数据
        const stockOverviews = warehouseStockStats[0].stockOverviews || []
        if (stockOverviews.length > 0) {
          stockStats.warehouseStats = [stockOverviews[0]] || []
        } else {
          stockStats.warehouseStats = []
        }

        // 设置外协库存数据
        if (stockOverviews.length > 1) {
          stockStats.cooperateStats = stockOverviews.slice(1)
        } else {
          stockStats.cooperateStats = []
        }
        dataLoaded.value = true
      }
    } else {
      uni.showToast({ title: res.msg || '获取库存概览失败', icon: 'none' })
    }
  } catch (error) {
    console.error('获取库存概览失败:', error)
    uni.showToast({ title: '获取库存概览失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

// 显示仓库列表选择
const showWarehouseList = () => {
  showWarehousePopup.value = true
}

// 处理包含辖内选择变化
const onChangeIncludeChildAll = (value: boolean) => {
  includeChildAll.value = value
  // 刷新数据
  fetchWarehouseList()
}

// 处理机构选择
const onSelectOrg = (data: any) => {
  selectedOrgId.value = data.id
  // 刷新数据
  console.log(selectedOrgId.value)
  fetchWarehouseList()
}

// 跳转到详情页
const goToDetail = (name: string, item: any) => {
  console.log('跳转到详情页', item)
  uni.navigateTo({
    url: `/pages-server/sparePartService/${name}?warehouseId=${currentWarehouse.value.id}&cooperateTenantId=${item.id === '0' ? '' : item.id}&cooperateDataFlag=${name === 'external'}&stockType=${name === 'external' ? 'CIRCULATION' : ''}&customerQueryFlag=true`,
  })
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.warehouse-storage {
  background: #f5f5f5;
  padding-bottom: 144rpx;

  .warehouse-card {
    margin: 24rpx;
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;

    .warehouse-header {
      display: flex;
      align-items: center;
      padding: 32rpx;
      border-bottom: 1px solid #f5f5f5;

      .warehouse-icon {
        width: 80rpx;
        height: 80rpx;
        margin-right: 24rpx;

        image {
          width: 100%;
          height: 100%;
        }
      }

      .warehouse-title {
        flex: 1;

        .name {
          font-size: 32rpx;
          font-weight: 500;
        }

        .id {
          font-size: 24rpx;
          color: #999;
          margin-top: 8rpx;
        }
      }

      .switch-btn {
        display: flex;
        align-items: center;
        color: #207df5;
        font-size: 28rpx;

        .i-carbon-chevron-right {
          margin-left: 8rpx;
        }
      }
    }

    .storage-stats {
      padding: 24rpx 32rpx;
      border-top: 1px solid #f5f5f5;

      .stats-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .label {
          font-size: 28rpx;
          color: #666;
        }

        .value {
          font-size: 28rpx;

          .number {
            color: #207df5;
            margin-right: 32rpx;
          }
        }
      }
    }
  }

  .storage-section {
    margin: 24rpx;
    background: #fff;
    border-radius: 16rpx;

    .section-header {
      display: flex;
      align-items: center;
      padding: 32rpx;
      border-bottom: 1px solid #f5f5f5;

      .title {
        font-size: 32rpx;
        font-weight: 500;
      }

      .subtitle {
        font-size: 24rpx;
        color: #999;
        margin-left: 16rpx;
      }
    }

    .section-content {
      padding: 24rpx 32rpx;
    }

    .stats-row {
      display: flex;
      font-size: 28rpx;
      color: #666;

      text {
        margin-right: 100rpx;
      }
    }
  }

  .external-list {
    .external-item {
      position: relative;
      padding: 24rpx 32rpx;
      border-bottom: 1px solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .company-name {
        font-size: 28rpx;
        margin-bottom: 16rpx;
      }

      .i-carbon-chevron-right {
        position: absolute;
        right: 32rpx;
        top: 50%;
        transform: translateY(-50%);
        color: #999;
      }
    }
  }

  .tips {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 0 24rpx 32rpx;
    font-size: 24rpx;
    color: #999;

    .i-carbon-information {
      margin-right: 8rpx;
    }
  }

  .bottom-btn {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 99;
  }
}

.warehouse-popup {
  max-height: 80vh;

  .popup-title {
    text-align: center;
    font-size: 32rpx;
    font-weight: 500;
    padding: 32rpx;
    border-bottom: 1px solid #f5f5f5;
  }

  .warehouse-list {
    padding: 0 32rpx;
    max-height: calc(80vh - 108rpx);
    overflow-y: auto;

    .warehouse-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx 0;
      border-bottom: 1px solid #f5f5f5;
      cursor: pointer;

      &:last-child {
        border-bottom: none;
      }

      &.active {
        .warehouse-info {
          .name {
            color: #207df5;
          }
        }
        .i-carbon-checkmark {
          color: #207df5;
        }
      }

      .warehouse-info {
        flex: 1;

        .name {
          font-size: 28rpx;
          font-weight: 500;
          margin-bottom: 8rpx;
        }

        .org-name {
          font-size: 24rpx;
          color: #999;
        }
      }

      .i-carbon-checkmark {
        font-size: 36rpx;
        color: #ddd;
      }
    }
  }
}

.skeleton-container {
  padding: 32rpx;
  background: #fff;
  margin: 24rpx;
  border-radius: 16rpx;

  :deep(.uv-skeleton) {
    padding: 16rpx 0;

    &:not(:last-child) {
      border-bottom: 1px solid #f5f5f5;
    }
  }
}

.empty-state {
  background: #fff;
  margin: 24rpx;
  border-radius: 16rpx;
  padding: 80rpx 0;
  height: 720rpx;

  .custom-empty {
    padding: 0;
  }
}
</style>
