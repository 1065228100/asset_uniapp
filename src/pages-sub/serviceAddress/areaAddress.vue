<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '常驻地址',
    enablePullDownRefresh: false, // 禁止下拉刷新
    disableScroll: true, // 禁止页面滚动
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex flex-col w-full shrink-0">
      <MapBg @onCurrentPosition="onCurrentPosition">
        <map
          class="w-full h-full"
          id="map"
          :show-location="true"
          :latitude="lat"
          :longitude="lng"
          :scale="17"
        ></map>
      </MapBg>
    </view>
    <view class="flex-1 flex flex-col w-full">
      <view class="flex-1">
        <AddressList></AddressList>
      </view>
      <BottomButton title="提交" @click="onSubmit"></BottomButton>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { toRefs, reactive, computed } from 'vue'
import MapBg from './components/areaAddress/mapBg.vue'
import AddressList from './components/areaAddress/addressList.vue'
import BottomButton from '@/components/button/bottom_button.vue'

const state = reactive({
  lat: 30.274085,
  lng: 120.15507,
})
const { lat, lng } = toRefs(state)
let mapCtx: any

onReady(() => {
  mapCtx = uni.createMapContext('map')
  init()
})

async function init() {
  try {
    await uni.authorize({ scope: 'scope.userLocation' } as any)
  } catch (e) {}
  const loc: any = await new Promise((resolve, reject) =>
    uni.getLocation({ type: 'gcj02', success: resolve, fail: reject }),
  )
  lat.value = loc.latitude
  lng.value = loc.longitude
  uni.chooseLocation({
    latitude: lat.value,
    longitude: lng.value,
    success: (res) => {
      console.log(res)
    },
    fail: (err) => {
      console.log(err)
    },
  })
}

/**
 * 回到当前位置
 */
function onCurrentPosition() {
  if (!mapCtx) {
    return
  }
  mapCtx?.moveToLocation()
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      lat.value = res.latitude
      lng.value = res.longitude
      uni.chooseLocation({
        latitude: lat.value,
        longitude: lng.value,
        success: (res) => {
          console.log(res)
        },
      })
    },
  })
}

function onSubmit() {}
</script>

<style lang="scss" scoped></style>
