<template>
  <view class="flex flex-col w-full">
    <view class="flex flex-row w-full shrink-0 mt-[20rpx]">
      <text v-if="$props.required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0">{{ $props.title }}</text>
    </view>
    <view class="flex flex-row flex-wrap w-full shrink-0 mt-[20rpx]">
      <ThumbnailItem
        v-for="(item, index) in fileList"
        :key="index"
        :dataObj="item"
        :showDelete="true"
        @deleteClick="deleteClick(index)"
        @previewImage="previewImage(index)"
      ></ThumbnailItem>
      <image
        v-if="showAdd"
        class="w-[144rpx] h-[144rpx] shrink-0 ml-[20rpx] mb-[20rpx]"
        :src="imgUpload"
        @click="onShowImagePicker"
        mode="aspectFill"
      />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF]"></view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, watch, computed, toRefs } from 'vue'
import ThumbnailItem from './item/thumbnailItem.vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'PicturesAddCell',
  components: {
    ThumbnailItem,
  },
  props: {
    title: String,
    content: String,
    disabled: Boolean,
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
    count: { type: Number, default: 9 },
    dataList: {
      // 暂时定义为只接受远端地址（其他情况后面考虑）
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    dataList1: {
      // 暂时定义为只接受远端地址（其他情况后面考虑）
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const imgUpload = Icons.images.imgUpload
    const state = reactive({ fileList: [] })
    const { fileList } = toRefs(state)
    const showAdd = computed(() => {
      return props.count > fileList.value.length
    })

    watch(
      () => props.dataList,
      (newVal) => {
        const list = []
        newVal.forEach((item) => {
          if (typeof item === 'string') {
            list.push({ url: item, isNetwork: true })
          } else {
            list.push(item)
          }
        })
        fileList.value = list
      },
      { immediate: true },
    )
    function previewImage(index) {
      uni.previewImage({
        showmenu: false,
        urls: fileList.value.map((item) => item.url),
        current: index,
      })
    }
    function deleteClick(index) {
      fileList.value.splice(index, 1)
      emit('dataChange', fileList)
    }
    function onShowImagePicker() {
      const count = props.count - fileList.value.length
      uni.chooseMedia({
        count,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        camera: 'front',
        success: (res) => {
          const tempFiles = []
          const list = res.tempFiles || []
          console.log('list: ', list)
          list.forEach((item) => {
            tempFiles.push({
              url: item.tempFilePath,
              fileType: item.fileType,
              size: item.size,
              isNetwork: false,
            })
          })
          fileList.value.push(...tempFiles)
          emit('dataChange', fileList)
        },
        fail: () => {},
      })
    }
    return { imgUpload, showAdd, fileList, onShowImagePicker, previewImage, deleteClick }
  },
})
</script>

<style></style>
