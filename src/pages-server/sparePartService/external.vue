<!-- 外协库存 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '外协库存',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view
    class="stock-list"
    :style="{
      background: `url(${IMG_BASE_URL}/apply/banner_bgc.png) no-repeat`,
      backgroundSize: 'contain',
    }"
  >
    <!-- 仓库信息 -->
    <view class="warehouse-info">
      <view class="warehouse-icon">
        <image :src="`${IMG_BASE_URL}/apply/warehouse-external-icon.png`" alt="仓库" />
      </view>
      <view class="warehouse-detail">
        <view class="name">{{ warehouseInfo.tenantName }}</view>
        <view class="org">机构服务站点：{{ warehouseInfo.tenantName }}</view>
      </view>
    </view>

    <!-- 搜索框 -->
    <view class="search-input">
      <uv-search
        v-model="searchText"
        shape="round"
        showAction
        placeholder="请输入名称、型号、品牌关键字查询"
        @search="onRefresh()"
        @clear="onRefresh()"
      >
        <template #action>
          <view @click="onRefresh()">搜索</view>
        </template>
      </uv-search>
    </view>

    <!-- 库存列表标题栏 -->
    <view class="order-title flex justify-between">
      <view class="flex items-center">
        <view class="order-title-text-line"></view>
        <view class="order-title-text">库存列表</view>
      </view>
    </view>

    <!-- 主体内容区 -->
    <view class="content-wrapper">
      <!-- 左侧分类导航 - 自定义实现 -->
      <view class="custom-sidebar">
        <view
          v-for="(item, index) in categories"
          :key="item.id"
          class="custom-sidebar-item"
          :class="{ 'custom-sidebar-item--active': activeCategory === index }"
          @click="onCategoryChange(index)"
        >
          <text class="custom-sidebar-item__text">{{ item.name }}</text>
        </view>
      </view>

      <!-- 右侧列表 -->
      <view class="list-container">
        <!-- 统计数据 -->
        <view class="statistics">
          <view class="stat-item">
            <view class="stat-title">产品种类</view>
            <view class="stat-value">
              {{ warehouseOverview.groupCount || 0 }}
            </view>
          </view>
          <view class="stat-item">
            <view class="stat-title">备件库存</view>
            <view class="stat-value">
              {{ warehouseOverview.canUsedQuantity || 0 }}
            </view>
          </view>
        </view>
        <view class="stat-desc">备件列表({{ stockList.length }})</view>
        <view class="stock-items">
          <view v-if="stockList.length === 0" class="empty-state">
            <uv-empty text="暂无备件数据" />
          </view>
          <view
            v-else
            v-for="item in stockList"
            :key="item.id"
            class="stock-item"
            @click="goToDetail(item)"
          >
            <text class="name">{{ item.name }}</text>
            <text class="model">{{ item.modelNumber }}</text>
            <view class="item-brand">{{ item.brand }}</view>
            <view class="item-stock">
              <text class="stock-info">
                <text class="label">库存</text>
                <text class="in-stock">{{ item.canUsedQuantity }}台</text>
              </text>
              <text class="stock-info">
                <text class="label">总数</text>
                <text class="total-stock">{{ item.storeQuantity }}台</text>
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-btn">
      <view class="btn" @click="goBack">返回</view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
// @ts-expect-error 导入模块路径问题
import { httpGet, httpPost } from '@/utils/http'
// @ts-expect-error 导入模块路径问题
import { IMG_BASE_URL } from '@/utils/constants'

// 数据定义
const warehouseInfo = ref({})
const searchText = ref('')
const activeCategory = ref(0)
const currentTab = ref('all')
const categories = ref([])
const tabs = ref([
  { label: '全部', value: 'all' },
  { label: '产品种类', value: 'productType' },
  { label: '备件库存', value: 'stock' },
])
const stockList = ref([])
const groupId = ref('')

// 计算属性
const routeParams = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-expect-error options属性在uni-app类型中未定义
  const options = currentPage?.options || {}
  return options
})

const warehouseId = computed(() => {
  return routeParams.value.warehouseId || ''
})

const cooperateTenantId = computed(() => {
  return routeParams.value.cooperateTenantId || ''
})

const warehouseOverview = computed(() => {
  return (warehouseInfo.value as any)?.warehouseOverview || {}
})

const tenantId = computed(() => {
  return routeParams.value.tenantId || ''
})

// 获取库存器材列表
const getEquipmentList = async () => {
  uni.showLoading({ title: '加载中...' })
  try {
    const res = await httpPost('/drsp_elf/equipment/list', {
      groupId: groupId.value, // 分组id
      warehouseId: warehouseId.value, // 仓库id
      keyword: searchText.value, // 搜索关键字
      cooperateTenantId: cooperateTenantId.value, // 合作机构id
      tenantId: tenantId.value, // 机构id
    })

    if (res.code === 0) {
      stockList.value = res.data.result || []
    } else {
      uni.showToast({
        title: res.msg || '获取库存列表失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({
      title: '获取库存列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 获取分组列表
const getCategories = async () => {
  uni.showLoading({ title: '库存列表获取中...' })
  try {
    const res = await httpGet('/drsp_elf/equipment/group/list', {
      tenantId: tenantId.value,
    })

    if (res.code === 0) {
      // 添加"全部"选项
      categories.value = [
        { id: '', name: '全部' },
        ...(res.data.result || []).map((item) => ({
          id: item.groupId,
          name: item.groupName,
        })),
      ]
      getEquipmentList()
    } else {
      uni.showToast({
        title: res.msg || '获取分组列表失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取库存列表失败:', error)
    uni.showToast({
      title: '获取库存列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 获取仓库详情
const getWarehouseCooperateStockDetail = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })
    const res = await httpGet('/drsp_elf/warehouse/cooperate_stock/detail', {
      warehouseId: warehouseId.value,
      cooperateTenantId: cooperateTenantId.value,
    })

    if (res.code === 0) {
      warehouseInfo.value = res.data || {}
    } else {
      uni.showToast({
        title: res.msg || '获取仓库详情失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('获取仓库详情失败:', error)
    uni.showToast({
      title: '获取仓库详情失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 刷新数据
const onRefresh = () => {
  console.log('搜索关键字:', searchText.value)
  getEquipmentList()
}

// 分类切换
const onCategoryChange = (index) => {
  activeCategory.value = index
  groupId.value = categories.value[index].id
  console.log('切换分类:', categories.value[index])
  getEquipmentList()

  // 获取右侧列表容器
  const listContainer = document.querySelector('.list-container')
  if (listContainer) {
    // 在UniApp中使用nextTick和dom操作
    uni
      .createSelectorQuery()
      .select('.list-container')
      .boundingClientRect((data) => {
        if (data) {
          // 滚动到顶部
          uni.pageScrollTo({
            scrollTop: 0,
            duration: 300,
          })
        }
      })
      .exec()
  }
}

// 查看详情
const goToDetail = (item) => {
  const customerQueryFlag =
    routeParams.value.customerQueryFlag === 'true' ? '&customerQueryFlag=true' : ''
  uni.navigateTo({
    url: `/pages-server/sparePartService/warehouseStorageOnlineDetail?equipmentId=${item.equipmentId}&storeQuantity=${item.storeQuantity}&name=${item.name}&modelNumber=${item.modelNumber}&brand=${item.brand}&cooperateQuantity=${item.cooperateQuantity}&canUsedQuantity=${item.canUsedQuantity}&stockType=CIRCULATION&cooperateQueryFlag=true${customerQueryFlag}`,
  })
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 页面加载
onLoad(() => {
  getCategories()
  getWarehouseCooperateStockDetail()
})
</script>

<style lang="scss" scoped>
.stock-list {
  padding: 24rpx 24rpx 0;
  padding-bottom: 120rpx;
  height: 100vh;
  box-sizing: border-box;

  .warehouse-info {
    display: flex;
    align-items: center;
    padding: 24rpx 32rpx;
    background: #fff;
    margin-bottom: 24rpx;
    border-radius: 16rpx;

    .warehouse-icon {
      width: 80rpx;
      height: 80rpx;
      margin-right: 24rpx;

      image {
        width: 100%;
        height: 100%;
      }
    }

    .warehouse-detail {
      .name {
        font-size: 32rpx;
        font-weight: 500;
      }

      .org {
        font-size: 24rpx;
        color: #999;
        margin-top: 8rpx;
      }
    }
  }

  .search-input {
    border-radius: 16rpx;
  }

  .order-title {
    margin-top: 24rpx;
    height: 100rpx;
    width: 750rpx;
    margin-left: -24rpx;
    background: linear-gradient(180deg, #e6f1ff 0%, #f6faff 50%, rgba(249, 250, 251, 0) 100%);
    border-radius: 10rpx 10rpx 0rpx 0rpx;
    padding: 0 30rpx;
    box-sizing: border-box;
    position: relative;

    .order-title-text {
      font-family:
        PingFangSC,
        PingFang SC;
      font-weight: 500;
      font-size: 32rpx;
      color: #000000;
      line-height: 44rpx;
      text-align: left;
    }

    .order-title-text-line {
      width: 8rpx;
      height: 40rpx;
      background: #1d7bf8;
      border-radius: 4rpx;
      margin-right: 12rpx;
    }
  }

  .content-wrapper {
    display: flex;
    height: calc(100vh - 560rpx);

    // 自定义侧边栏样式
    .custom-sidebar {
      width: 180rpx;
      background: #fff;
      border-radius: 8rpx;
      overflow: hidden;

      &-item {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 88rpx;
        background-color: #fff;
        font-size: 24rpx;
        color: #333;
        padding: 0 20rpx;
        border-left: 4rpx solid transparent;
        transition: all 0.2s ease;

        &__text {
          text-align: center;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        &--active {
          background-color: #f5f7fa;
          color: #207df5;
          font-weight: 500;
          border-left-color: #207df5;
        }
      }
    }

    .list-container {
      flex: 1;
      background: #fff;
      margin-left: 16rpx;
      overflow-y: auto;

      .statistics {
        display: flex;
        background: #fff;
        border-radius: 16rpx;
        padding: 24rpx;
        border-bottom: 1rpx solid #f5f5f5;

        .stat-item {
          flex: 1;
          text-align: center;
          position: relative;

          &:first-child::after {
            content: '';
            position: absolute;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 1rpx;
            height: 70%;
            background: #eee;
          }

          .stat-title {
            font-size: 28rpx;
            color: #666;
            margin-bottom: 16rpx;
          }

          .stat-value {
            font-size: 48rpx;
            font-weight: bold;
            color: #207df5;
          }
        }
      }

      .stat-desc {
        font-size: 24rpx;
        margin-top: 12rpx;
        margin-bottom: 12rpx;
        margin-left: 16rpx;
        font-weight: bold;
      }

      .stock-items {
        .empty-state {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 400rpx;
          background: #fff;
          border-radius: 16rpx;
          margin: 0 10rpx;
        }

        .stock-item {
          display: flex;
          flex-direction: column;
          padding: 24rpx 32rpx;
          border-bottom: 1rpx solid #f5f5f5;
          background: #f6faff;
          margin: 0 10rpx;
          border-radius: 10rpx;
          margin-bottom: 12rpx;

          .name {
            font-size: 28rpx;
            font-weight: 500;
          }

          .model {
            font-size: 24rpx;
            color: #666;
            margin-top: 16rpx;
            margin-bottom: 16rpx;
          }

          .item-brand {
            font-size: 24rpx;
            color: #666;
            margin-bottom: 16rpx;
          }

          .item-stock {
            display: flex;
            gap: 32rpx;

            .stock-info {
              font-size: 24rpx;

              .label {
                color: #666;
                margin-right: 8rpx;
              }

              .in-stock {
                font-style: normal;
                color: #07c160;
              }

              .total-stock {
                font-style: normal;
                color: #207df5;
              }
            }
          }
        }
      }
    }
  }

  .bottom-btn {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 999;
    background: #fff;
    box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
    padding: 20rpx 30rpx;

    .btn {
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
