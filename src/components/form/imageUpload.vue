<template>
  <uv-form-item
    :label="label"
    :labelPosition="labelPosition"
    :prop="prop"
    :required="isRequired"
    :labelWidth="labelWidth"
    :customStyle="{ padding: labelPosition === 'top' ? `${yPadding} 0` : 'auto' }"
    :borderBottom="borderBottom"
  >
    <view class="flex flex-col w-full">
      <view class="flex flex-row flex-wrap w-full shrink-0 mt-[10rpx]">
        <ThumbnailItem
          v-for="(item, index) in fileList"
          :key="index"
          :dataObj="item"
          :showDelete="!disabled"
          @deleteClick="deleteClick(index)"
          @previewImage="previewImage(index)"
        ></ThumbnailItem>
        <image
          v-if="!isCountOver && !disabled"
          :class="['w-[144rpx] h-[144rpx] shrink-0', fileList.length > 0 ? 'ml-[20rpx]' : '']"
          :src="imgUpload"
          @click="onShowImagePicker"
          mode="aspectFill"
        />
        <view v-if="fileList.length === 0 && tips" class="text-[28rpx] text-[#999]">
          {{ tips }}
        </view>
        <view v-if="fileList.length === 0 && disabled && !tips" class="text-[28rpx] text-[#999]">
          暂无数据
        </view>
      </view>
      <!-- <view v-if="showLine" class="flex w-full h-[2rpx] bg-[#EFEFEF]"></view> -->
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
import ThumbnailItem from '../cell/item/thumbnailItem.vue'
import { drspUpload } from '@/hooks/useUpload'
import { Icons } from '@/utils/iconGroups'

// 定义组件属性
const props = defineProps({
  borderBottom: {
    type: Boolean,
    default: false,
  },
  tips: {
    type: String,
    default: '',
  },
  modelValue: {
    type: Array,
    default: () => [],
  },
  label: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  showLine: {
    type: Boolean,
    default: true,
  },
  count: {
    type: Number,
    default: 9,
  },
  // 以下是form-item相关属性
  labelPosition: {
    type: String,
    default: 'top',
  },
  // 用于表单验证的属性名
  prop: {
    type: String,
    default: '',
  },
  // 是否必填
  isRequired: {
    type: Boolean,
    default: false,
  },
  labelWidth: {
    type: [String, Number],
    default: 'auto',
  },
  yPadding: {
    type: String,
    default: '8rpx',
  },
})

const { run, data, dataList } = drspUpload()

const imgUpload = Icons.images.imgUpload

// 定义事件
const emit = defineEmits(['update:modelValue', 'change'])

// 文件列表
const fileList = ref([])

// 是否显示添加按钮
const isCountOver = computed(() => {
  return props.count <= fileList.value.length
})

// 监听传入的值变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      const list = []
      console.log('watch-newVal1111', newVal)
      newVal.forEach((item) => {
        if (typeof item === 'string') {
          list.push({ url: item, isNetwork: true })
        } else {
          list.push(item)
        }
      })
      console.log('watch-newVal2222', list)
      fileList.value = list
    }
  },
  { immediate: true },
)

watch(data, (res: any) => {
  if (res) {
    if (res.code === 0) {
      fileList.value.push({
        ...res.data,
        fileType: 'NORMAL_IMG',
      })
      updateValue()
    } else {
      uni.showToast({
        title: res.msg || '图片上传失败！',
        icon: 'none',
      })
    }
    console.log('watch-imgdata', res, fileList.value)
  }
})

// 监听多图上传结果
watch(
  dataList,
  (list: any[]) => {
    if (list && list.length > 0) {
      list.forEach((res: any) => {
        if (res.code === 0) {
          // 检查是否已存在，避免重复添加
          const exists = fileList.value.some((item: any) => item.url === res.data?.url)
          if (!exists) {
            fileList.value.push({
              ...res.data,
              fileType: 'NORMAL_IMG',
            })
          }
        }
      })
      updateValue()
      console.log('watch-imgdataList', list, fileList.value)
    }
  },
  { deep: true },
)

// 预览图片
function previewImage(index) {
  uni.previewImage({
    showmenu: false,
    urls: fileList.value.map((item) => item.url),
    current: index,
  })
}

// 删除图片
function deleteClick(index) {
  fileList.value.splice(index, 1)
  updateValue()
}

// 选择图片
function onShowImagePicker() {
  if (props.disabled) return

  const count = props.count - fileList.value.length
  run(count)
  //   const count = props.count - fileList.value.length
  //   uni.chooseMedia({
  //     count,
  //     mediaType: ['image'],
  //     sourceType: ['album', 'camera'],
  //     camera: 'front',
  //     success: (res) => {
  //       const tempFiles = []
  //       const list = res.tempFiles || []
  //       console.log('list: ', list)
  //       list.forEach((item) => {
  //         tempFiles.push({
  //           url: item.tempFilePath,
  //           fileType: item.fileType,
  //           size: item.size,
  //           isNetwork: false,
  //         })
  //       })
  //       fileList.value.push(...tempFiles)
  //       updateValue()
  //     },
  //     fail: () => {},
  //   })
}

// 更新值
function updateValue() {
  emit('update:modelValue', fileList.value)
  emit('change', fileList.value)
}

// 暴露方法
defineExpose({
  fileList,
})
</script>

<style lang="scss" scoped>
.date-input {
  border-radius: 8rpx;
  background-color: #f8fafc;
}
</style>
