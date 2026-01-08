<!-- 报修信息组件 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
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
    <ItemLine label="事项名称" labelWidth="172rpx" :content="orderDetail?.name" />
    <ItemLine label="事项类型" labelWidth="172rpx" :content="orderDetail?.typeName" />
    <ItemLine
      label="是否客户事项"
      labelWidth="172rpx"
      :content="orderDetail?.customerMatterFlag ? '是' : '否'"
    />
    <ItemLine
      label="计划时间"
      :content="`${timeFormatStr(orderDetail?.startTime)} 至 ${timeFormatStr(orderDetail?.endTime)}`"
      labelWidth="172rpx"
    />
    <ItemLine
      label="事项描述"
      :content="orderDetail?.description || '-'"
      labelWidth="172rpx"
    ></ItemLine>
    <ItemLine
      label="事项图片"
      :labelPosition="orderDetail?.imgUrls?.length ? 'top' : 'left'"
      isSlot
      labelWidth="172rpx"
    >
      <view class="cont">
        <view class="imgList" v-if="orderDetail?.imgUrls && orderDetail?.imgUrls?.length">
          <image
            v-for="(item, index) in orderDetail?.imgUrls"
            :src="item"
            alt=""
            :key="index"
            @click="previewImage(orderDetail?.imgUrls, index)"
            mode="aspectFill"
          />
        </view>
        <text v-else :style="{ color: '#ccc', lineHeight: '48rpx' }">暂无图片</text>
      </view>
    </ItemLine>
    <view class="line" v-if="orderDetail?.customerMatterFlag"></view>
    <ItemLine
      v-if="orderDetail?.customerMatterFlag"
      label="服务网点"
      :content="orderDetail?.customerName"
      labelWidth="172rpx"
    />
    <PhoneItemLine
      v-if="orderDetail?.customerMatterFlag"
      label="联系人"
      labelWidth="172rpx"
      :content="orderDetail?.contact"
      :phone="orderDetail?.contactTel"
    ></PhoneItemLine>
    <LocationItemLine
      label="事项地址"
      labelWidth="158rpx"
      :content="orderDetail?.address"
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
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import LocationItemLine from '@/components/itemLine/locationItemLine.vue'
import SignInfoDialog from '@/components/signInfoDialog.vue'
import { httpGet, httpPost } from '@/utils/http'
import { formatDate, timeFormat } from '@/utils/index'
import { IMG_BASE_URL } from '@/utils/constants'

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

// 图片预览
const previewImage = (urls: string[], current: number) => {
  uni.previewImage({
    urls,
    current,
  })
}

// 显示签到信息弹窗
const showSignInfoDialog = () => {
  if (signInfoDialogRef.value) {
    signInfoDialogRef.value.openDialog()
  }
}

// 打开位置
const openLocation = async () => {
  try {
    let { customerName, address } = props.orderDetail
    const addressList = address.split('$')
    address = address.replace(/\$/g, '')

    // 调用地理编码API
    const data = await httpGet('/drsp_sys/map/geocode', {
      address,
      city: addressList[1] || '',
    })

    if (data.status === 0) {
      uni.showToast({
        title: '该地址无法定位，请联系客户网点修改',
        icon: 'none',
      })
      return
    }

    const latLonList = data.geocodes[0].location.split(',')

    // 使用UniApp的打开位置API
    uni.openLocation({
      latitude: Number(latLonList[1]),
      longitude: Number(latLonList[0]),
      name: customerName,
      address,
      scale: 14,
    })
  } catch (error) {
    console.error('打开位置失败:', error)
    uni.showToast({
      title: '打开位置失败',
      icon: 'none',
    })
  }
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
</style>
