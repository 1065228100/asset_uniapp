<!-- 工程交付工单信息组件 -->
<template>
  <view class="contentCard">
    <view class="title fbc">
      <text class="detail-title">工单信息</text>
      <uv-button
        class="check-btn"
        v-if="orderDetail?.status === 'READY_COMPLETE'"
        @click="showSignInfoDialog"
        :customStyle="{
          width: '180rpx',
          height: '60rpx',
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
        }"
      >
        签到信息{{ signRecordList.filter((v) => v.signType).length }}/{{ signRecordList.length }}
      </uv-button>
    </view>
    <ItemLine label="工程名称" labelWidth="158rpx" :content="orderDetail?.projectName" />
    <ItemLine label="工程类型" labelWidth="158rpx" :content="orderDetail?.projectTypeName" />
    <ItemLine label="当前阶段" labelWidth="158rpx" :content="orderDetail?.projectStageName" />
    <ItemLine
      label="工程负责人"
      labelWidth="158rpx"
      :content="orderDetail?.projectOwnerUserNames"
    />
    <ItemLine
      label="阶段事项"
      labelWidth="158rpx"
      :content="`${orderDetail?.stageName}-${orderDetail?.taskTypeName}`"
    />
    <ItemLine label="上门时间" labelWidth="158rpx" :content="orderDetail?.visitTimeDesc" />
    <ItemLine label="描述" labelWidth="158rpx" :content="orderDetail?.description" />
    <view class="line" v-if="orderDetail?.contact"></view>
    <ItemLine label="客户网点" :content="orderDetail?.customerName" labelWidth="158rpx" />
    <PhoneItemLine
      label="联系人"
      labelWidth="158rpx"
      :content="orderDetail?.contact"
      :phone="orderDetail?.contactTel"
    ></PhoneItemLine>
    <LocationItemLine
      label="工作地址"
      labelWidth="158rpx"
      :content="orderDetail?.contactAddress"
      :locationTitle="orderDetail?.customerName"
    ></LocationItemLine>

    <!-- SignInfoDialog 组件 -->
    <SignInfoDialog
      ref="signInfoDialogRef"
      title="签到信息"
      :eventList="orderDetail?.signRecordList || []"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'
import { timeFormat } from '@/utils/index'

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

// 响应式数据
const eventList = ref([])
const signInfoDialogRef = ref()

// 计算属性
const signRecordList = computed(() => {
  return props.orderDetail?.signRecordList || []
})

// 方法
const timeFormatStr = (val: string) => {
  return val ? timeFormat(val, 'YYYY-MM-DD') : ''
}

const openProgress = () => {
  emit('openProgress')
}

// 显示签到信息弹窗
const showSignInfoDialog = () => {
  if (signInfoDialogRef.value) {
    signInfoDialogRef.value.openDialog()
  }
}
</script>

<style lang="scss" scoped>
.contentCard {
  background-color: #fff;
  border-radius: 16rpx;
  margin: 32rpx 20rpx; // marginTop: 0.4267rem * 75 = 32rpx
  padding: 32rpx; // 0.4267rem * 75 = 32rpx
}

.imgList {
  image {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 180rpx; // 2.4rem * 75 = 180rpx
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; // 0.1333rem * 75 = 10rpx
    border-radius: 10rpx; // 0.1333rem * 75 = 10rpx
  }
}

.title {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx; // 0.2667rem * 75 = 20rpx
    font-size: 32rpx; // 0.4267rem * 75 = 32rpx
    color: #000000;
    line-height: 60rpx; // 0.8rem * 75 = 60rpx

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10rpx; // 0.1333rem * 75 = 10rpx
      background-color: #007aff; // 使用主题色
      width: 8rpx; // 0.1067rem * 75 = 8rpx
      height: 40rpx; // 0.5333rem * 75 = 40rpx
      border-radius: 2px;
    }
  }

  .check-btn {
    width: 180rpx; // 2.4rem * 75 = 180rpx
    height: 60rpx; // 0.8rem * 75 = 60rpx
  }
}

.detail-deviceName {
  padding: 32rpx 0; // 0.4267rem * 75 = 32rpx
  font-size: 28rpx; // 0.3733rem * 75 = 28rpx
  font-family: PingFangSC-Medium;
  color: #222222;
  line-height: 40rpx; // 0.5333rem * 75 = 40rpx
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0; // 0.1333rem * 75 = 10rpx
}

.line-engineer-tell,
.viewTemplete {
  color: #007aff; // 使用主题色
  line-height: 48rpx; // 0.64rem * 75 = 48rpx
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
</style>
