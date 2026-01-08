<template>
  <view class="notice-list">
    <view class="notice-item" v-for="(item, index) in list" :key="index">
      <view class="title">{{ item.sceneCodeDesc }}</view>
      <view class="apply-wrap">
        <view
          class="apply-item"
          v-for="(item1, index1) in item.moduleList"
          :key="index1"
          @click="goApp(item1)"
        >
          <image :src="item1.icon || ''" class="img" mode="aspectFill" v-if="item1.icon" />
          <view class="text">{{ item1.moduleName }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'MsgList',
  props: {
    list: {
      type: Array,
      default: () => [],
    },
  },
  setup(props) {
    const goApp = (data) => {
      // 模块代码与路径的映射关系

      const moduleCodePathMap = {
        cleverWorkOrder: '/pages-order/repairOrder/home',
        // sparePartsManager: '',
        sparePartsManager: '/pages-server/sparePartsManager/index',
        performanceManagement: '/pages-performance/index',
        maintenanceServices: '/pages-server/maintenanceServices/home/index',
        FilingManage: '/pages-server/filingManage/index',
        inspectionOrder: '/pages-order/inspectionOrder/home',
        EventOrderManage: '/pages-order/eventOrder/home',
        EngineeringDelivery: '/pages-order/engineeringDelivery/home',
        DataCockpit: '',
        SettlementCenter: '',
        CostCenter: '',
        inspectionServices: '/pages-server/inspection/index',
        engineeringServices: '/pages-server/engineering/index',
        // sparePartService: '/pages-server/sparePartService/index',
        sparePartService: '',
        diagnosisPlan: '',
        assetManagement: '/pages-assets/home',
        AssetAnalysis: '',
        outManage: '',
        dutyService: '/pages-order/dutyService/home',
      }

      const pagePath = moduleCodePathMap[data.moduleCode] || ''
      if (pagePath) {
        uni.navigateTo({ url: pagePath })
      } else {
        uni.showToast({
          title: '该功能暂未开放',
          icon: 'none',
        })
      }
      uni.setStorageSync('moduleId', data.moduleId)
    }

    return {
      goApp,
    }
  },
})
</script>

<style lang="scss" scoped>
.notice-list {
  display: flex;
  flex-direction: column;
  // padding-top: 26.67rpx;

  .notice-item {
    padding: 0rpx;
    margin-bottom: 32rpx;
    background: #ffffff;
    border-radius: 16rpx;

    .title {
      //   padding-left: 40rpx;
      padding-bottom: 5.33rpx;
      font-family: PingFangSC-Bold;
      font-size: 32rpx;
      font-style: normal;
      line-height: 32rpx;
      color: #222222;
      text-align: left;
    }

    .apply-wrap {
      display: flex;
      flex-wrap: wrap;
      align-items: center;

      .apply-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 25%;
        padding-top: 48rpx;
        margin: 0;

        &:nth-child(4n) {
          margin-right: 0;
        }

        .img {
          width: 80rpx;
          height: 80rpx;
          margin-bottom: 16rpx;
          border-radius: 50%;
        }

        .text {
          font-size: 26rpx;
          font-style: normal;
          font-weight: 400;
          line-height: 32rpx;
          color: #222222;
          text-align: center;
        }
      }
    }
  }
}
</style>
