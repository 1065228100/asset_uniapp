<route lang="json5">
{
  style: {
    navigationBarTitleText: '',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<!-- 入库详情 -->
<template>
  <view class="detail" v-if="pageLoad">
    <view class="detail-page">
      <view class="detail-card" v-if="true">
        <OrderNoTag :orderTypeName="typeName" :orderDetail="orderDetail" />

        <StockInInfo :orderDetail="orderDetail" />

        <!-- 备件清单 -->
        <view class="contentCard" style="margin-top: 32rpx; padding: 32rpx">
          <view class="detailCardTitle fbc">
            <view class="detail-title fc">备件清单</view>
            <text>产品数：{{ equipmentsList.length }} | 备件数：{{ totalCount }}</text>
          </view>

          <view class="equipments" v-if="equipmentsList.length">
            <view class="table">
              <view class="tr table-header">
                <view class="th" style="width: 300rpx">备件信息</view>
                <view class="th" style="width: 225rpx">{{ typeName }}数量</view>
                <view class="th" style="width: 150rpx">单位</view>
              </view>
              <view
                class="tr"
                v-for="(item, index) in equipmentsList"
                :key="index"
                @click="showProductDetail(item)"
              >
                <view class="td" style="width: 300rpx">
                  <view class="Product">
                    <view class="product-name">{{ item.equipmentName }}</view>
                    <view class="product-brand">{{ item.modelNumber }}</view>
                    <view class="product-type">{{ item.brand }}</view>
                  </view>
                </view>
                <view class="td green" style="width: 225rpx">
                  {{ item.applyQuantity }}
                </view>
                <view class="td green" style="width: 150rpx">{{ item.unit }}</view>
              </view>
            </view>
          </view>
          <uv-empty v-else description="暂无备件" />
        </view>
      </view>
      <view v-else style="width: 100%; height: 200rpx" class="fcc">
        <uv-loading-page :loading="true" loading-text="加载中..." />
      </view>
    </view>

    <BottomBtn v-if="!from" :isShowBack="true" label="删除" @click="deleteProduct" />
    <BottomBtn v-else label="返回" @click="goBack()" />

    <!-- 产品详情弹窗 -->
    <ProductDetailPopup
      :showPicker="detailPopup"
      :equipmentId="currentEquipmentId"
      @update:showPicker="(val) => (detailPopup = val)"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import OrderNoTag from './components/orderNoTag.vue'
import detailCardTitle from './components/detailCardTitle.vue'
import ProductDetailPopup from './components/ProductDetailPopup.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import StockInInfo from './components/StockInInfo.vue'

// 获取页面参数
const from = ref('')
const orderNo = ref('')
const stockType = ref('')

// 页面数据
const pageLoad = ref(false)
const orderDetail = ref<any>({})
const equipmentsList = ref<any[]>([]) // 备件列表
const detailPopup = ref(false)
const currentEquipmentId = ref('') // 当前选中的备件ID

// 计算属性
const typeName = computed(() => {
  if (stockType.value === 'STOCK_OUT' || orderNo.value.includes('CKD')) {
    return '出库'
  } else {
    return '入库'
  }
})

const totalCount = computed(() => {
  let count = 0
  if (orderDetail.value.equipmentContents) {
    count = orderDetail.value.equipmentContents.reduce((acc, curr) => acc + curr.applyQuantity, 0)
  }
  return count
})

// 初始化
onMounted(() => {
  // 初始化页面
  init()
})

// 初始化方法
const init = async () => {
  // 获取页面参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage?.options || {}
  console.log('options', options)
  from.value = options.from || ''
  orderNo.value = options.orderNo || ''
  stockType.value = options.stockType || ''

  // 设置动态导航栏标题
  uni.setNavigationBarTitle({
    title: stockType.value === 'STOCK_OUT' ? '出库详情' : '入库详情',
  })

  try {
    getOrderDetail()
  } catch (error) {
    console.error('初始化失败', error)
  }
}

// 显示产品详情
const showProductDetail = (item: any) => {
  currentEquipmentId.value = item.equipmentId
  detailPopup.value = true
}

// 删除产品
const deleteProduct = () => {
  uni.showModal({
    title: '提示',
    content: '确认删除？',
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: '删除中...' })
          await httpPost('/drsp_elf/warehouse/stock/flow/order/delete', {
            orderNo: orderNo.value,
          })
          uni.navigateBack()
        } catch (err: any) {
          uni.showToast({
            title: err.message || '删除失败',
            icon: 'none',
          })
        } finally {
          uni.hideLoading()
        }
      }
    },
  })
}

// 获取订单详情
const getOrderDetail = async () => {
  try {
    pageLoad.value = false
    uni.showLoading({ title: '详情获取中...' })
    const { data } = await httpGet('/drsp_elf/warehouse/stock/flow/order/detail', {
      orderNo: orderNo.value,
    })

    // 格式化时间
    if (data.createTime) {
      data.createTime = timeFormat(data.createTime, 'YYYY-MM-DD HH:mm')
    }

    // 设置备件列表
    equipmentsList.value = data.equipmentContents || []
    orderDetail.value = data
    pageLoad.value = true
  } catch (error) {
    console.error('获取详情失败', error)
  } finally {
    uni.hideLoading()
  }
}

// 时间格式化
const timeFormat = (date: string | number | Date, format = 'YYYY-MM-DD') => {
  if (!date) return ''
  const dateObj = new Date(date)
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  const hours = String(dateObj.getHours()).padStart(2, '0')
  const minutes = String(dateObj.getMinutes()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.detail {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #00a8ff 0, #007bff 340rpx, #f7f7f7 494rpx);

  .detail-page {
    overflow-y: auto;
    flex: 1;
    padding: 40rpx 0;
  }
}

.selectEngineerCard {
  height: 200rpx;
  width: 100%;
  box-sizing: border-box;
  background-color: #fff;
  padding: 32rpx 32rpx 0;

  .title {
    font-size: 32rpx;
    font-family: PingFangSC-Bold;
    color: #1770ff;
  }

  .selectEngineer {
    overflow-x: auto;
    flex: 1;

    .selectEngineer-item {
      padding: 0 30rpx;
      text-align: center;
    }

    .selectEngineer-avatar {
      width: 100rpx;
      height: 100rpx;
    }

    .selectEngineer-name {
      text-align: center;
      font-size: 24rpx;
      padding-top: 8rpx;
    }
  }
}

.engineer-name-span {
  color: #333;
  font-size: 24rpx;
  font-family: PingFangSC-Bold;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  margin-right: 4rpx;

  .owner-icon-wrapper {
    display: inline-block;
    background-image: linear-gradient(to Bottom, #fad861 0%, #f76c1d 100%);
    color: white;
    box-sizing: border-box;
    border-radius: 4rpx;

    .owner-icon {
      transform: scale(0.8);
      display: inline-block;
    }
  }
}

.back_text {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  img {
    width: 72rpx;
    height: 72rpx;
  }
}

.footer {
  height: 144rpx;
  background-color: #fff;
  box-shadow: 0 -4rpx 8rpx 0 rgba(0, 0, 0, 0.09);
  .btn-item {
    flex: 1;
    margin-right: 20rpx;
  }
}

.equipments {
  overflow-x: auto;

  .equipments-title {
    font-size: 24rpx;
    padding: 10rpx 0 0;
    color: #666666;
  }

  .table {
    width: 100%;
    text-align: center;
    border-radius: 10rpx;
    margin-top: 10rpx;

    .th,
    .td {
      word-wrap: break-word;
      white-space: pre-wrap;
      vertical-align: middle;
      border-bottom: 2rpx solid #eee;
      width: 160rpx;
      padding: 11rpx;
      box-sizing: border-box;
    }

    .tr {
      display: flex;
      width: 100%;
    }

    .table-header {
      background-color: #ecf6ff;
    }

    .th {
      text-align: center;
      font-size: 26rpx;
      color: #333333;
      font-weight: 400;
    }

    .td {
      text-align: center;
      font-weight: 400;
      font-size: 24rpx;
      color: #666666;
    }
  }
}

.green {
  color: green !important;
}

.Product {
  box-sizing: border-box;
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #999;
  text-align: left;
  padding-left: 20rpx;

  .product-name {
    font-size: 28rpx;
    font-weight: 600;
    color: #000;
  }

  .product-brand {
    margin: 10rpx 0;
  }
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.contentCard {
  background-color: #fff;
  border-radius: 16rpx;
  margin: 0 32rpx;
}
</style>
