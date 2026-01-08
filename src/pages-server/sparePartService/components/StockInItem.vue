<!-- 备件列表 -->
<template>
  <view class="order">
    <template v-if="list && list.length">
      <view
        class="order-item"
        v-for="(item, index) in list"
        :key="index + (item.id || '')"
        @click="goPage(item)"
      >
        <view class="fbc" style="margin-bottom: 15px">
          <view class="fc" @click.stop>
            <view>
              <view class="order-item-orderNo fc">
                <text class="orderNo row-1">单号：{{ item.orderNo }}</text>
                <image
                  class="order-copy"
                  :src="`${IMG_BASE_URL}/copy.png`"
                  @click="copyOrderNo(item.orderNo)"
                />
              </view>
            </view>
          </view>
        </view>
        <text class="line" />
        <ItemLine labelWidth="225rpx" :label="`${orderType}仓库`" :content="item.warehouseName" />

        <ItemLine labelWidth="225rpx" :label="`${orderType}类型`" :content="item.flowTypeDesc" />
        <ItemLine
          labelWidth="225rpx"
          :label="`${orderType}日期`"
          :content="formatTime(item.createTime)"
        />

        <ItemLine labelWidth="225rpx" :isSlot="true" :label="`${orderType}产品/备件数`">
          <text class="text-green">{{ item.groupCount }}</text>
          /
          <text class="text-red">{{ item.storeQuantity }}</text>
        </ItemLine>
        <text class="line" />

        <ItemLine labelWidth="225rpx" label="操作人员" :content="item.creatorName" />
        <ItemLine labelWidth="225rpx" label="操作时间" :content="formatTime(item.createTime)" />
      </view>
    </template>
    <template v-else>
      <u-empty description="暂无数据" />
    </template>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import dayjs from 'dayjs'
import { IMG_BASE_URL } from '@/utils/constants'

export default defineComponent({
  name: 'StockInItem',
  components: { ItemLine },
  props: {
    list: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      default: '',
    },
    from: {
      type: String,
      default: '',
    },
    stockType: {
      type: String,
      default: 'STOCK_IN',
    },
  },
  setup(props) {
    const orderType = computed(() => {
      return props.stockType === 'STOCK_OUT' ? '出库' : '入库'
    })

    const goPage = (item: any) => {
      uni.navigateTo({
        url: `/pages-server/sparePartService/stockInDetail?orderNo=${item.orderNo}&stockType=${props.stockType}`,
      })
    }

    const formatTime = (time: number | string) => {
      if (!time) return '--'
      return dayjs(+time).format('YYYY-MM-DD HH:mm:ss')
    }

    const copyOrderNo = (orderNo: string) => {
      uni.setClipboardData({
        data: orderNo,
        success: () => {
          uni.showToast({
            title: '已复制该单号',
            icon: 'none',
          })
        },
      })
    }

    return {
      orderType,
      goPage,
      formatTime,
      copyOrderNo,
      IMG_BASE_URL,
    }
  },
})
</script>

<style lang="scss" scoped>
.order-item {
  margin: 0 32rpx;
  overflow: hidden;
  border-radius: 16rpx;
  background-color: #fff;
  padding: 40rpx 32rpx 30rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  position: relative;

  .order-item-level {
    width: 100rpx;
    height: 44rpx;
    color: #fff;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 24rpx;
    border-bottom-right-radius: 10rpx;

    image {
      width: 100%;
    }

    .order-item-level-title {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
    }
  }

  .order-item-icon {
    width: 40rpx;
    height: 40rpx;
    margin-right: 12rpx;
  }

  .order-item-orderNo {
    font-size: 30rpx;
    font-weight: 600;
    color: #333333;
    white-space: nowrap;

    .orderNo {
      max-width: 420rpx;
    }
  }

  .order-item-tag {
    width: 116rpx;
    height: 48rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
  }
  .service-scene-tag {
    background-color: #1890ff;
    color: #fff;
    padding: 2px 5px;
    border-radius: 8rpx;
    font-size: 28rpx;
  }
  .order-item-pubtitle {
    padding-top: 30rpx;
    font-size: 30rpx;
    font-family: PingFangSC-Bold;
    font-weight: 500;
    padding-bottom: 8rpx;
  }

  .order-item-line {
    padding: 8rpx 0;
    display: flex;
    padding-top: 16rpx;

    .line-label {
      width: 112rpx;
      padding-right: 20rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #999999;
    }

    .line-content {
      flex: 1;
      font-size: 28rpx;
      font-weight: 400;
      color: #333333;
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background-color: #f1f1f1;
    margin: 16rpx 0;
  }

  .line-engineer {
    height: 70rpx;

    .engineerList {
      flex: 1;
      display: flex;
      font-size: 24rpx;
      font-weight: 400;
      color: #333333;
    }

    .line-engineer-tell {
      width: 160rpx;
      height: 70rpx;
      color: #207df5;
    }
  }
}

.order-copy {
  width: 28rpx;
  height: 28rpx;
  margin-left: 8rpx;
}

.text-red {
  color: #ff7509;
}
.text-green {
  color: green;
}

.fc {
  display: flex;
  align-items: center;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
