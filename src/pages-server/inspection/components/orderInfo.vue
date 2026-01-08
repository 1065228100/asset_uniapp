<!-- 巡检工单信息组件 -->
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
    <ItemLine label="网点机构" labelWidth="158rpx" :content="orderDetail?.childCustomerName" />

    <ItemLine label="巡检任务" labelWidth="158rpx" :content="orderDetail?.taskName" />
    <ItemLine label="巡检周期" labelWidth="158rpx" :content="orderDetail?.cycle" />
    <!-- <ItemLine label="巡检模板" labelWidth="158rpx" isSlot>
      <view class="viewTemplete" @click="goOrderTemp()">
        {{ orderDetail?.templateName }}
      </view>
    </ItemLine> -->
    <ItemLine
      label="起止日期"
      :content="`${timeFormatStr(orderDetail?.startTime)} 至 ${timeFormatStr(
        orderDetail?.endTime,
      )}`"
      labelWidth="158rpx"
    />
    <!-- <ItemLine
      v-if="orderDetail?.status !== 'READY_DISPATCH'"
      label="创建日期"
      :content="orderDetail?.createTimeDesc"
      labelWidth="158rpx"
    /> -->
    <view class="line" v-if="orderDetail?.contact"></view>
    <ItemLine label="服务商" :content="orderDetail?.tenantName" labelWidth="158rpx" />
    <PhoneItemLine
      label="工程师"
      labelWidth="158rpx"
      :content="engineers"
      :phone="engineerPhone"
    ></PhoneItemLine>
    <ItemLine
      v-for="(item, index) in orderDetail?.orderConfigList"
      :key="index"
      :label="item.propertiesName"
      :content="item.propertiesValue"
      labelWidth="158rpx"
    />

    <!-- <LocationItemLine
      label="联系地址"
      labelWidth="158rpx"
      :content="orderDetail?.contactAddress"
      :locationTitle="orderDetail?.childCustomerName"
    ></LocationItemLine> -->

    <!-- SignInfoDialog 组件 -->
    <SignInfoDialog
      ref="signInfoDialogRef"
      title="签到信息"
      :eventList="orderDetail?.signRecordList || []"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'
import { httpGet } from '@/utils/http'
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
// 工程师
const engineers = computed(() => {
  const { engineerList } = props.orderDetail
  if (engineerList && engineerList.length) {
    return engineerList.map((v: any) => v.name).join('、')
  } else {
    return ''
  }
})

// 工程师电话
const engineerPhone = computed(() => {
  const { engineerList } = props.orderDetail
  return engineerList && engineerList.length ? engineerList[0].phone : '-'
})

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

const getOrderAllEventList = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/order/all_event/list', { orderNo: props.orderNo })
    data.result.forEach((item: any) => {
      item.createTime = item.createTime ? timeFormat(item.createTime, 'YYYY-MM-DD HH:mm') : ''
    })
    eventList.value = data.result
  } catch (error) {
    console.error('获取工单事件列表失败', error)
  }
}

// 查看巡检模板
const goOrderTemp = () => {
  uni.navigateTo({
    url: `/pages-sub/template/index?taskOrderNo=${props.orderDetail?.taskOrderNo}`,
  })
}

// 生命周期
onMounted(() => {
  getOrderAllEventList()
})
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
