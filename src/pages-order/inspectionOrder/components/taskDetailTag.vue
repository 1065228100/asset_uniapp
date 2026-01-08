<!--
 * @Descripttion: 详情顶部工单卡片
 * @Author: hehua
 * @Date: 2024-06-14 14:23:03
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-14 16:37:07
-->
<template>
  <view class="orderNoTag fbc">
    <view class="fc">
      <text class="order-item-orderNo">任务编号：{{ orderDetail.orderNo }}</text>
      <image
        class="order-copy"
        :src="IMG_BASE_URL + '/copy.png'"
        :alt="orderDetail.orderNo"
        @click="copyOrderNo"
      />
    </view>
    <view class="order-item-tag fcc" :style="orderTagStyle">
      {{ taskStatusMap[orderDetail.status].label }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { taskStatusMap } from '@/pages-order/inspectionOrder/formdesc.js'
import { copyToClipboard } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'TaskDetailTag',
})

// 定义Props类型
interface OrderDetail {
  orderNo: string
  status: number | string
  [key: string]: any
}

interface Props {
  orderDetail: OrderDetail
}

const props = defineProps<Props>()

// 工单tag的颜色
const orderTagStyle = computed(() => {
  return {
    color: taskStatusMap[props.orderDetail.status].color,
    backgroundColor: taskStatusMap[props.orderDetail.status].tagBack,
  }
})

// 复制单号
const copyOrderNo = () => {
  copyToClipboard(props.orderDetail.orderNo).then(() => {
    uni.showToast({
      title: '已复制该单号',
      icon: 'success',
    })
  })
}
</script>
<style lang='scss' scoped>
.orderNoTag {
  margin: 0 20rpx;
  overflow: hidden;
  border-radius: 16rpx;
  position: relative;
  padding: 54rpx 30rpx 40rpx;
  overflow: hidden;
  background-color: #fff;

  .order-copy {
    width: 28rpx;
    height: 28rpx;
    margin-left: 8rpx;
  }

  .order-item-tag {
    width: 160rpx;
    height: 50rpx;
    transform: rotate(40deg);
    margin-top: -65rpx;
    margin-right: -65rpx;
    font-family: PingFangSC-Bold;
  }
}

/* 通用flex布局类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}
</style>