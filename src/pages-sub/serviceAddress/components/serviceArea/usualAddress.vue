<template>
  <view class="flex flex-col w-full bg-[#ffffff] rounded-20rpx p-[20rpx] box-border">
    <text class="text-[32rpx] font-medium text-[#333333]">常驻接单地址</text>
    <view class="text-[28rpx] text-[#666666] mt-8rpx">
      平台以
      <text class="text-[#F98A0C]">常驻接单地址为中心</text>
      优先推送附近的订单
    </view>
    <view class="flex flex-col w-full mt-[20rpx] bg-[#FAFAFA] p-[20rpx] box-border rounded-20rpx">
      <view class="flex flex-row items-start" @click.stop="onAddressClick">
        <image class="w-36rpx h-36rpx mt-6rpx shrink-0" :src="locationIcon" />
        <text v-if="address" class="flex-1 text-[#333333] text-[32rpx] font-medium">
          {{ address }}
        </text>
        <text v-else class="flex-1 text-[#666666] text-[28rpx]">请选择常驻接单地址</text>
        <image class="w-[36rpx] h-[36rpx] mt-6rpx shrink-0" :src="editIcon" />
      </view>
      <view class="flex flex-row w-full mt-16rpx pl-[32rpx] box-border" @click.stop="onRangeClick">
        <text class="text-[#333333] text-[28rpx] shrink-0">优先服务范围：</text>
        <text v-if="range" class="text-[#F98A0C] text-[30rpx] font-medium shrink-0">
          {{ range }}
        </text>
        <text v-else class="flex-1 text-[#666666] text-[28rpx]">请选择服务范围</text>
      </view>
    </view>
    <uv-picker
      ref="pickerRange"
      title="请选择服务范围"
      :columns="rangeList"
      keyName="name"
      @confirm="pickerRangeConfirm"
      confirmColor="#0366FF"
    ></uv-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'UsualAddress',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const locationIcon = Icons.mineIcons.locationIcon
    const editIcon = Icons.images.editIcon
    const pickerRange = ref(null)

    const rangeList = [
      [
        { name: '5km', value: 5 },
        { name: '10km', value: 10 },
        { name: '15km', value: 15 },
        { name: '20km', value: 20 },
        { name: '25km', value: 25 },
        { name: '30km', value: 30 },
        { name: '40km', value: 40 },
        { name: '60km', value: 60 },
        { name: '80km', value: 80 },
        { name: '100km', value: 100 },
      ],
    ]

    const state = reactive({ lat: 0, lng: 0, address: '', range: '', serviceDistance: 0 })
    const { lat, lng, address, range, serviceDistance } = toRefs(state)

    watch(
      props.dataObj,
      (val) => {
        address.value = val.address || ''
        serviceDistance.value = (val.serviceDistance || 0) / 1000
        if (serviceDistance.value === 0) {
          range.value = ''
        } else {
          range.value = serviceDistance.value + 'km'
        }
      },
      { deep: true },
    )

    async function onAddressClick() {
      const locationInfos = props.dataObj.location || {}
      const location = locationInfos.locationInfos || {}
      let latitude = location.lat || ''
      let longitude = location.lng || ''
      if (latitude.length === 0 && longitude.length === 0) {
        try {
          await uni.authorize({ scope: 'scope.userLocation' } as any)
        } catch (e) {}
        const loc: any = await new Promise((resolve, reject) =>
          uni.getLocation({ type: 'gcj02', success: resolve, fail: reject }),
        )
        latitude = loc.latitude
        longitude = loc.longitude
      }

      uni.chooseLocation({
        latitude,
        longitude,
        success: (res) => {
          const errMsg = res.errMsg || ''
          if (errMsg === 'chooseLocation:ok') {
            lat.value = res.latitude
            lng.value = res.longitude
            address.value = res.address
            change()
            pickerRange?.value.open()
          }
        },
        fail: (err) => {
          console.log(err)
        },
      })
    }

    function onRangeClick() {
      pickerRange?.value.open()
    }

    function pickerRangeConfirm(obj) {
      const list = obj.value || []
      if (list.length > 0) {
        const item = list[0]
        range.value = item.name
        serviceDistance.value = item.value
        change()
      }
    }

    function change() {
      emit('change', {
        lat: lat.value,
        lng: lng.value,
        address: address.value,
        serviceDistance: serviceDistance.value,
      })
    }

    onMounted(() => {})
    onReady(() => {})
    return {
      locationIcon,
      editIcon,
      pickerRange,
      rangeList,
      address,
      range,
      onAddressClick,
      onRangeClick,
      pickerRangeConfirm,
    }
  },
})
</script>

<style lang="scss" scoped></style>
