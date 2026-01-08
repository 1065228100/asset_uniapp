<!--
 * @Descripttion: 用于工单详情内的查阅地址的label块
 * @Author: hehua
 * @Date: 2024-07-03 15:30:20
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-17 18:11:01
-->
<template>
  <ItemLine
    :label="label || ''"
    :labelWidth="labelWidth"
    :content="content ? content.replace(/\$/g, '') : ''"
  >
    <template #right>
      <view
        v-if="content"
        class="line-engineer-tell fc"
        @tap="openLocation"
        style="margin-left: 10rpx"
      >
        <view class="i-carbon-location" style="font-size: 28rpx"></view>
        <text style="margin-left: 8rpx; line-height: 48rpx; font-size: 28rpx">查看</text>
      </view>
    </template>
  </ItemLine>
</template>

<script lang="ts">
import { defineComponent, onMounted } from 'vue'
import ItemLine from './index.vue'
import { geocodeAddress } from '@/service/app/map'

export default defineComponent({
  name: 'LocationItemLine',
  components: { ItemLine },
  props: {
    label: String,
    labelWidth: {
      type: String,
      default: '180rpx',
    },
    content: String,
    locationTitle: String,
    phone: String,
  },
  setup(props) {
    onMounted(() => {
      init()
    })

    const init = async () => {
      // 初始化地图配置，这里可以根据需要实现
      // 在uniapp中可能不需要特殊配置
    }

    const openLocation = async () => {
      try {
        if (!props.content) return

        const addressList = props.content.split('$')
        const address = props.content ? props.content.replace(/\$/g, '') : ''
        const city = addressList[1] || ''

        // 调用地理编码API获取经纬度
        const coordinates = await geocodeAddress(address, city)

        if (!coordinates) {
          uni.showToast({
            title: '该地址无法定位，请联系客户网点修改',
            icon: 'none',
          })
          return
        }

        // 使用uni-app的地图API打开位置
        uni.openLocation({
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          name: props.locationTitle || '',
          address,
          scale: 14,
          success: () => {
            console.log('打开地图成功')
          },
          fail: (err) => {
            uni.showToast({
              title: '打开地图失败',
              icon: 'none',
            })
            console.error('打开地图失败', err)
          },
        })
      } catch (e) {
        console.error('打开地图出错', e)
        uni.showToast({
          title: '地址解析失败',
          icon: 'none',
        })
      }
    }

    return {
      init,
      openLocation,
    }
  },
})
</script>

<style lang="scss" scoped>
.line-engineer-tell {
  color: #4080ff;
  display: flex;
  align-items: center;
}
</style>
