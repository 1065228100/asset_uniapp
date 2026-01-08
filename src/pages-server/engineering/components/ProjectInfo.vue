<!-- 报修信息组件 -->
<template>
  <view class="contentCard">
    <DetailCardTitle title="工程信息">
      <template #default>
        <uv-button
          size="mini"
          v-if="orderDetail.settledNeedDesc"
          :customStyle="{
            borderRadius: '16rpx',
            color: '#07c160',
            borderColor: '#07c160',
          }"
          :type="orderDetail.settledNeedDesc === '收费' ? 'info' : 'primary'"
          plain
        >
          {{ orderDetail.settledNeedDesc }}
        </uv-button>
      </template>
    </DetailCardTitle>
    <view class="info-content">
      <ItemLine label="工程名称" labelWidth="158rpx" :content="orderDetail.name" />
      <ItemLine label="工程类型" labelWidth="158rpx" :content="orderDetail.projectTypeName" />
      <ItemLine label="当前阶段" labelWidth="158rpx" :content="orderDetail.projectStageName" />
      <ItemLine
        label="计划日期"
        labelWidth="158rpx"
        :content="`${orderDetail.startTimeDesc} 至 ${orderDetail.endTimeDesc}`"
      />
      <ItemLine label="服务商" labelWidth="158rpx" :content="orderDetail.tenantName" />
      <ItemLine label="服务站点" labelWidth="158rpx" :content="orderDetail.providerName" />
      <PhoneItemLine
        label="工程负责人"
        labelWidth="158rpx"
        :content="orderDetail.ownerUserName"
        :phone="orderDetail.ownerUserTel"
      />
      <ItemLine label="合同方" labelWidth="158rpx" :content="orderDetail.contractCustomerName" />
      <ItemLine label="网点" labelWidth="158rpx" :content="orderDetail.customerName" />
      <PhoneItemLine
        label="网点负责人"
        labelWidth="158rpx"
        :content="orderDetail.contact"
        :phone="orderDetail.contactTel"
      />
      <ItemLine label="工单进度" labelWidth="158rpx" :isSlot="true">
        <view class="progress fc">
          <view class="progress-container">
            <view :style="{ width: `${getPercentage}%` }" class="progressBox-finish" />
          </view>
          <text class="progress-label">
            {{ orderDetail.orderNum - orderDetail.notFinishNum }}/{{ orderDetail.orderNum }}
          </text>
        </view>
      </ItemLine>
      <ItemLine label="备注" labelWidth="158rpx" :content="orderDetail.memo" />
    </view>
    <view class="line" />
    <view class="tools fc">
      <view class="toolBox">
        <view
          v-for="(item, index) in filteredToolList"
          :key="index"
          class="tools-item"
          @click="goToolPage(item)"
        >
          <image
            :class="{
              toolsItemImg: true,
              ysItemImg: item.icon === 'engineering_ysxx',
            }"
            :src="`${IMG_BASE_URL}/order/${item.icon}.png`"
            alt=""
          />
          <text class="tools-item-label">{{ item.label }}</text>
        </view>
      </view>
    </view>
    <!-- <text class="tips">说明：工程完工验收，请到电脑web端操作</text> -->
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'BasicInfoCom',
})

// 定义props
interface Props {
  orderDetail: {
    settledNeedDesc?: string
    name?: string
    projectTypeName?: string
    projectStageName?: string
    startTimeDesc?: string
    endTimeDesc?: string
    tenantName?: string
    providerName?: string
    ownerUserName?: string
    ownerUserTel?: string
    projectOwnerUserNames?: string
    projectOwnerUserList?: Array<{ contactTel: string }>
    customerTenantName?: string
    contractCustomerName?: string
    customerName?: string
    contact?: string
    contactTel?: string
    orderNum: number
    notFinishNum: number
    memo?: string
    status: string
    templateId?: string
    orderNo?: string
    customerOrderStatus?: string
  }
  orderNo?: string
}

const props = defineProps<Props>()

// 工具列表
const toolList = [
  {
    label: '阶段视图',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_COMMENT'],
    icon: 'engineering_jdst',
    router: 'stepChart',
  },
  {
    label: '器材合并清单',
    showStatus: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'READY_COMMENT'],
    icon: 'engineering_qcqd',
    router: 'equipmentList',
  },
  {
    label: '完成信息',
    showStatus: ['READY_APPROVE', 'FINISH', 'READY_COMMENT'],
    icon: 'engineering_wcxx',
    router: 'finishInfo',
  },
]

// 过滤后的工具列表
const filteredToolList = computed(() => {
  return toolList.filter((item) =>
    item.showStatus.includes(props.orderDetail.customerOrderStatus || ''),
  )
})

// 计算进度百分数
const getPercentage = computed(() => {
  const { orderNum, notFinishNum } = props.orderDetail
  if (orderNum === 0) return 0
  if (notFinishNum === 0) return 100
  const num = parseFloat(((orderNum - notFinishNum) / orderNum).toFixed(2))
  return parseInt((num * 100).toString())
})

// 去工具页面
const goToolPage = (item: any) => {
  uni.navigateTo({
    url: `/pages-order/engineeringDelivery/${item.router}?templateId=${props.orderDetail.templateId}&orderNo=${props.orderDetail.orderNo}&customerQueryFlag=true`,
  })
}

// 获取工程联系人电话
const projectOwnerUserPhone = () => {
  const projectOwnerUserList = props.orderDetail.projectOwnerUserList
  if (projectOwnerUserList && projectOwnerUserList.length) {
    return projectOwnerUserList[0].contactTel
  } else {
    return ''
  }
}
</script>
<style lang="scss" scoped>
.contentCard {
  border-radius: 16rpx;
  padding: 30rpx;
  margin: 20rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 0, 0, 0.08);
  background: #fff;
}
.info-content {
  padding: 30rpx; // 0.4rem * 75 = 30rpx
  background: #f5f9fc;
  border-radius: 12rpx; // 0.16rem * 75 = 12rpx
  // margin-top: 20rpx; // 0.2667rem * 75 ≈ 20rpx
  margin-bottom: 24rpx; // 0.32rem * 75 = 24rpx
  padding-top: 20rpx; // 0.2667rem * 75 ≈ 20rpx

  .progress-line {
    align-items: center;
  }
}

.imgList {
  image {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 180rpx; // 2.4rem * 75 = 180rpx
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; // 0.1333rem * 75 ≈ 10rpx
    border-radius: 10rpx; // 0.1333rem * 75 ≈ 10rpx
  }
}

.detail-deviceName {
  padding: 32rpx 0; // 0.4267rem * 75 ≈ 32rpx
  font-size: 28rpx; // 0.3733rem * 75 ≈ 28rpx
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx; // 0.5333rem * 75 ≈ 40rpx
}

.line {
  width: 100%;
  height: 2rpx; // 1px * 2 = 2rpx
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 ≈ 10rpx
}

.line-engineer-tell {
  color: #4080ff; // 主题色
}

.tools {
  padding-top: 20rpx; // 0.2667rem * 75 ≈ 20rpx
  height: 112rpx; // 1.5rem * 75 ≈ 112rpx
  // width: 675rpx; // 9rem * 75 = 675rpx
  overflow-x: scroll;
  white-space: nowrap;

  .toolBox {
    display: flex;
    justify-content: flex-start;
    flex: 1;
  }

  .tools-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    width: 144rpx; // 1.92rem * 75 = 144rpx

    .toolsItemImg {
      width: 56rpx; // 0.7467rem * 75 ≈ 56rpx
      height: 56rpx; // 0.7467rem * 75 ≈ 56rpx
    }

    .ysItemImg {
      width: 40rpx; // 20px * 2 = 40rpx
      height: 40rpx; // 20px * 2 = 40rpx
      margin-top: 6rpx; // 3px * 2 = 6rpx
      margin-bottom: 10rpx; // 5px * 2 = 10rpx
    }

    .tools-item-label {
      margin-top: 8rpx; // 0.1067rem * 75 ≈ 8rpx
      font-size: 24rpx; // 0.32rem * 75 = 24rpx
      color: #333;
      width: 100%;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.progress {
  line-height: 48rpx; // 0.64rem * 75 = 48rpx

  .progress-container {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #d9e4f7;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progressBox-finish {
    height: 16rpx; // 0.2133rem * 75 ≈ 16rpx
    background: #25db9b;
    border-radius: 16rpx; // 0.2133rem * 75 ≈ 16rpx
  }

  .progress-label {
    letter-spacing: 1rpx; // 0.0133rem * 75 ≈ 1rpx
    padding-left: 12rpx; // 0.16rem * 75 = 12rpx
  }

  .progress-percent {
    padding-left: 12rpx; // 0.16rem * 75 = 12rpx
  }
}

.tips {
  padding: 20rpx 0 0 20rpx; // 0.2667rem * 75 ≈ 20rpx
  font-size: 24rpx; // 0.32rem * 75 = 24rpx
  color: #ccc;
}

/* 通用flex布局类 */
.fc {
  display: flex;
  align-items: center;
}
</style>
