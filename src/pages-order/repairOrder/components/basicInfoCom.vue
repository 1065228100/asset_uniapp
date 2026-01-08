<!-- 报修信息组件 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <text class="detail-title">报修信息</text>
      <view class="totalScore" @click="goPerformancePage" v-if="shouldShowTotalScore">
        <view class="score-circle">
          <view class="yu-text">预</view>
        </view>
        <view class="score-number">{{ props.orderDetail?.performance?.totalScore }}</view>
      </view>
    </view>
    <text class="detail-deviceName" v-if="props.orderDetail?.desc">
      {{ props.orderDetail?.originalDeviceTypeName }}-{{ props.orderDetail?.originalFaultTypeName }}
    </text>

    <ItemLine
      label="设备名称"
      labelWidth="172rpx"
      :content="props.orderDetail?.originalDeviceAliasName || '-'"
    />
    <ItemLine
      label="故障描述"
      labelWidth="172rpx"
      :content="props.orderDetail?.description || '-'"
    ></ItemLine>
    <ItemLine
      label="故障图片"
      :labelPosition="props.orderDetail?.faultImgList?.length ? 'top' : 'left'"
      isSlot
      labelWidth="172rpx"
    >
      <view class="cont">
        <view
          class="imgList"
          v-if="props.orderDetail?.faultImgList && props.orderDetail?.faultImgList?.length"
        >
          <image
            v-for="(item, index) in props.orderDetail?.faultImgList"
            :src="item"
            alt=""
            :key="index"
            @click="ImagePreview(props.orderDetail?.faultImgList, index)"
            mode="aspectFill"
          />
        </view>
        <text v-else :style="{ color: '#ccc', lineHeight: '48rpx' }">暂无图片</text>
      </view>
    </ItemLine>
    <ItemLine
      label="上门时间"
      labelWidth="172rpx"
      :content="props.orderDetail?.visitTime"
    ></ItemLine>
    <ItemLine
      label="报修时间"
      labelWidth="172rpx"
      :content="props.orderDetail?.createTime"
    ></ItemLine>
    <view class="line" v-if="props.orderDetail?.contact"></view>

    <ItemLine label="网点名称" labelWidth="172rpx" :content="props.orderDetail?.customerName" />

    <ItemLine label="报修人" labelWidth="172rpx" :content="props.orderDetail?.creatorName" />
    <PhoneItemLine
      label="联系人"
      labelWidth="172rpx"
      :content="props.orderDetail?.contact"
      :phone="props.orderDetail?.contactTel"
    />

    <LocationItemLine
      label="联系地址"
      labelWidth="158rpx"
      :locationTitle="props.orderDetail?.customerName"
      :content="props.orderDetail?.address"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
})

// 定义emits
const emit = defineEmits<{
  openProgress: []
}>()

// 计算属性：判断是否应该显示总分
const shouldShowTotalScore = computed(() => {
  const allowedStatuses = ['READY_DISPATCH', 'READY_ACCEPT', 'BACK']
  const hasTotalScore = props.orderDetail?.performance?.totalScore
  const isAllowedStatus = allowedStatuses.includes(props.orderDetail?.status)

  return hasTotalScore && isAllowedStatus
})

// 方法
const openProgress = () => {
  emit('openProgress')
}
// 去绩效查看页面
const goPerformancePage = () => {
  const orderNo = props.orderDetail.orderNo || ''

  uni.navigateTo({
    url: `/pages-order/repairOrder/performance?orderNo=${orderNo}`,
  })
}
// 图片预览
const ImagePreview = (urls: string[], startPosition: number) => {
  uni.previewImage({
    urls,
    current: startPosition,
  })
}

// 生命周期
onMounted(() => {
  // 组件挂载后的逻辑
})
</script>
<style lang="scss" scoped>
.imgList {
  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    margin: 0 10rpx 10rpx 0;
    border-radius: 10rpx;
  }
}

.title {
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
      top: 10rpx;
      background-color: #007bff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 2px;
    }
  }

  .check-btn {
    width: 180rpx;
    height: 60rpx;
  }
}

.detail-deviceName {
  padding: 32rpx 0;
  font-size: 28rpx;
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx;
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
}

.line-engineer-tell,
.viewTemplete {
  color: #007bff;
  line-height: 48rpx;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.cont {
  width: 100%;
}
.totalScore {
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: rgb(250, 237, 228);
  border-radius: 35rpx;
  padding: 4rpx;
  padding-right: 12rpx;

  .score-circle {
    width: 40rpx;
    height: 40rpx;
    border: 3rpx solid rgb(238, 124, 51);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgb(250, 237, 228);

    .yu-text {
      font-size: 28rpx;
      font-weight: 600;
      color: rgb(238, 124, 51);
    }
  }

  .score-number {
    font-size: 32rpx;
    font-weight: 600;
    color: rgb(238, 124, 51);
  }
}
</style>
