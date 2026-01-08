<!--
 * @Descripttion: 用于工单详情内的拨打电话label块，不再频繁的书写样式和方法
 * @Author: hehua
 * @Date: 2024-07-03 15:30:20
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-10 16:51:26
-->
<template>
  <ItemLine :label="label || ''" :labelWidth="labelWidth" :content="allContent || ''">
    <template #right>
      <view v-if="phone" class="line-engineer-tell fc" @click="makePhoneCall">
        <view class="i-carbon-phone-filled" style="font-size: 28rpx"></view>
        <text style="margin-left: 4rpx; line-height: 48rpx; font-size: 28rpx">联系Ta</text>
      </view>
    </template>
  </ItemLine>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import ItemLine from './index.vue'

export default defineComponent({
  name: 'PhoneItemLine',
  components: { ItemLine },
  props: {
    label: String,
    labelWidth: {
      type: String,
      default: '180rpx',
    },
    content: String,
    phone: String,
    isShowPhone: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const allContent = computed(() => {
      if (props.isShowPhone && props.phone) {
        return props.content + '(' + props.phone + ')'
      } else {
        return props.content
      }
    })

    const makePhoneCall = (event: Event) => {
      // 阻止事件冒泡
      event.stopPropagation()
      console.log('makePhoneCall', props)
      if (props.phone) {
        uni.makePhoneCall({
          phoneNumber: props.phone,
        })
      }
    }

    return {
      allContent,
      makePhoneCall,
    }
  },
})
</script>

<style lang="scss" scoped>
.line-engineer-tell {
  color: #4080ff;
  line-height: 48rpx;
  display: flex;
  align-items: center;
}
</style>
