<template>
  <view class="flex flex-col w-full h-full p-[30rpx] box-border">
    <view class="flex flex-row w-full">
      <StepsItem class="w-full" :dataList="stepList" :active="active"></StepsItem>
    </view>
    <view class="flex flex-row w-full mt-[20rpx]">
      <view
        class="flex-1 flex flex-col basis-0 mr-[10rpx] items-center"
        @click.stop="openImagePicker('back')"
      >
        <image
          v-show="backUrl.length === 0"
          id="imageCard"
          class="w-full shrink-0"
          :src="idCardBase"
          mode="widthFix"
        />
        <image
          v-show="backUrl.length > 0"
          class="w-full shrink-0"
          :style="{ height: imageCardHeight + 'rpx' }"
          :src="backUrl"
          mode="aspectFill"
        />
        <text class="mt-[16rpx] text-[#007BFF] text-[26rpx]">点击拍照上传</text>
      </view>
      <view
        class="flex-1 flex flex-col basis-0 ml-[10rpx] items-center"
        @click.stop="openImagePicker('front')"
      >
        <image
          v-show="frontUrl.length === 0"
          class="w-full shrink-0"
          :src="idCardFront"
          mode="widthFix"
        />
        <image
          v-show="frontUrl.length > 0"
          class="w-full shrink-0"
          :style="{ height: imageCardHeight + 'rpx' }"
          :src="frontUrl"
          mode="aspectFill"
        />
        <text class="mt-[16rpx] text-[#007BFF] text-[26rpx]">点击拍照上传</text>
      </view>
    </view>
    <view v-show="$props.error" class="flex flex-col w-full mt-[20rpx]">
      <text class="text-[#FF475A] text-[26rpx]">证件信息识别异常，请根据提示检查重新上传证件</text>
      <view class="flex flex-row w-full">
        <view
          class="text-[#ffffff] text-[26rpx] bg-[#FF6868] mt-[12rpx] active:opacity-70"
          :class="['rounded-[8rpx] p-[4rpx_10rpx_4rpx_10rpx] box-border']"
          @click.stop="cleanPic"
        >
          清空证件照片，重新上传
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs } from 'vue'
import StepsItem from './item/stepsItem.vue'
import { Icons } from '@/utils/iconGroups'

export default defineComponent({
  name: 'ThirdStep',
  components: { StepsItem },
  props: {
    error: { type: Boolean, default: false },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const idCardBase = Icons.mineIcons.idCardBase
    const idCardFront = Icons.mineIcons.idCardFront
    const stepList = [{ title: '录入身份证' }, { title: '人脸验证' }]
    const state = reactive({ active: 0, imageCardHeight: 0, backUrl: '', frontUrl: '' })
    const { active, imageCardHeight, backUrl, frontUrl } = toRefs(state)
    const internal = getCurrentInstance()!
    function openImagePicker(type) {
      uni.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        camera: 'back',
        success: (res) => {
          const src = res.tempFiles[0].tempFilePath
          if (type === 'back') {
            backUrl.value = src
          } else if (type === 'front') {
            frontUrl.value = src
          }
          dataChange()
        },
        fail: () => {},
      })
    }
    const measure = () => {
      const vm: any = internal.proxy
      uni
        .createSelectorQuery()
        // 指定查询作用域到当前组件
        .in(vm.$scope)
        .select('#imageCard')
        .boundingClientRect((rect) => {
          const targetRect = Array.isArray(rect) ? rect[0] : rect
          if (targetRect) {
            imageCardHeight.value = targetRect.height * 2
          }
        })
        .exec()
    }
    function cleanPic() {
      frontUrl.value = ''
      backUrl.value = ''
      dataChange()
    }

    function dataChange() {
      if (backUrl.value.length > 0 && frontUrl.value.length > 0) {
        active.value = 1
      } else {
        active.value = 0
      }
      emit('dataChange', { backUrl: backUrl.value, frontUrl: frontUrl.value })
    }

    onReady(() => {
      nextTick(function () {
        setTimeout(() => {
          measure()
        }, 200)
      })
    })
    return {
      idCardBase,
      idCardFront,
      active,
      stepList,
      imageCardHeight,
      backUrl,
      frontUrl,
      openImagePicker,
      cleanPic,
    }
  },
})
</script>

<style lang="scss" scoped></style>
