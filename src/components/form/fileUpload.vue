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
    <view
      :class="`${labelPosition == 'left' ? 'fec' : 'fbc'}`"
      style="width: 100%; margin-top: 20rpx"
    >
      <view class="uploader">
        <!-- 上传按钮 -->
        <view class="upload-btn" @click="chooseFile" v-if="!isCountOver && !disabled">
          <view class="i-carbon-add upload-icon" />
          <text class="upload-text">上传文件</text>
        </view>

        <!-- 提示信息 -->
        <view class="tips">
          支持上传的文件类型包括rar、zip、doc、docx和pdf，最多可上传{{
            maxCount
          }}个，单个文件大小不超过{{ maxSize }}MB。
        </view>

        <!-- 文件列表展示 -->
        <view v-if="filesList.length > 0" class="file-list">
          <view v-for="(file, index) in filesList" :key="file.url" class="file-item">
            <view class="i-carbon-document file-icon" />
            <view class="file-info">
              <view class="info-top">{{ file.fileName || '--' }}</view>
              <view class="info-bot">
                <view class="info-size">{{ formatFileSize(file.size) || '--' }}</view>
                <view class="info-time">{{ formatDate(file.createTime) || '--' }}</view>
              </view>
            </view>
            <view class="i-carbon-trash-can delete-icon" @click="deleteFile(index)" />
          </view>
        </view>
      </view>
    </view>
  </uv-form-item>
</template>

<script lang="ts" setup>
import { ref, computed, watch, defineEmits, defineProps } from 'vue'
import { timeFormat } from '@/utils/index'
import { useFileUpload } from '@/hooks/useUpload'

// 定义组件名称
defineOptions({
  name: 'FileUpload',
})

// 定义Props类型
interface FileItem {
  url: string
  size?: number
  fileName?: string
  contentType?: string
  createTime?: string | number
}

// 定义Props
const props = defineProps({
  modelValue: {
    type: Array as () => FileItem[],
    default: () => [],
  },
  label: {
    type: String,
    default: '',
  },
  labelPosition: {
    type: String,
    default: 'left',
  },
  prop: {
    type: String,
    default: '',
  },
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
  borderBottom: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  maxCount: {
    type: [String, Number],
    default: 6,
  },
  multiple: {
    type: Boolean,
    default: true,
  },
  maxSize: {
    type: Number,
    default: 20,
  },
})

// 定义事件
const emit = defineEmits(['update:modelValue', 'change'])

// 响应式数据
const filesList = ref<FileItem[]>([])

// 使用文件上传hook
const { loading: uploadLoading, uploadFile } = useFileUpload()

// 计算属性
const isCountOver = computed(() => {
  return Number(props.maxCount) <= filesList.value.length
})

// 监听器
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      const list: FileItem[] = []
      newVal.forEach((item) => {
        list.push({
          url: item.url,
          size: item.size,
          fileName: item.fileName,
          contentType: item.contentType,
          createTime: item.createTime,
        })
      })
      filesList.value = list
    } else {
      filesList.value = []
    }
  },
  { immediate: true },
)

// 方法
const chooseFile = () => {
  if (props.disabled) return

  // 计算剩余可上传数量
  const remainCount = Number(props.maxCount) - filesList.value.length
  if (remainCount <= 0) {
    uni.showToast({
      title: '已达到最大上传数量',
      icon: 'none',
    })
    return
  }

  // 选择文件
  uni.chooseMessageFile({
    count: props.multiple ? remainCount : 1,
    type: 'file',
    success: (res) => {
      console.log('选择文件成功：', res)
      handleFileUpload(res.tempFiles)
    },
    fail: (err) => {
      console.error('选择文件失败：', err)
      uni.showToast({
        title: '选择文件失败',
        icon: 'none',
      })
    },
  })
}

// 处理文件上传
const handleFileUpload = async (tempFiles: any[]) => {
  const validTypes = [
    'application/zip',
    'application/x-zip-compressed',
    'application/x-rar',
    'application/x-rar-compressed',
    'application/x-compressed',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]

  // 验证文件类型和大小
  for (const file of tempFiles) {
    // 检查文件类型
    if (!validTypes.includes(file.type)) {
      uni.showToast({
        title: '不支持该格式，请上传rar、zip、doc、docx、pdf格式文件',
        icon: 'none',
      })
      return
    }

    // 检查文件大小
    const maxSizeBytes = props.maxSize * 1024 * 1024
    if (file.size > maxSizeBytes) {
      uni.showToast({
        title: `文件大小不能超过 ${props.maxSize}MB`,
        icon: 'none',
      })
      return
    }
  }

  // 上传文件
  for (let i = 0; i < tempFiles.length; i++) {
    const file = tempFiles[i]
    await uploadSingleFile(file, i + 1, tempFiles.length)
  }
}

// 上传单个文件
const uploadSingleFile = async (file: any, index: number, total: number) => {
  // 显示当前上传进度
  uni.showLoading({
    title: `(${index}/${total})文件上传中`,
  })

  try {
    const fileData = (await uploadFile(file.path)) as any

    filesList.value.push({
      url: fileData.url,
      size: fileData.size || file.size,
      fileName: fileData.fileName || file.name,
      contentType: fileData.contentType || file.type,
      createTime: fileData.createTime || new Date().getTime(),
    })
    updateValue()

    return fileData
  } finally {
    uni.hideLoading()
  }
}

const deleteFile = (index: number) => {
  filesList.value.splice(index, 1)
  updateValue()
}

const updateValue = () => {
  emit('update:modelValue', filesList.value)
  emit('change', filesList.value)
}

/**
 * 格式化文件大小
 * @param {number} size - 文件大小，单位为字节 (B)
 * @returns {string} 格式化后的文件大小，单位为KB或MB
 */
const formatFileSize = (size?: number) => {
  if (!size) {
    return ''
  }
  const kb = 1024
  const mb = 1024 * kb

  if (size >= mb) {
    return (size / mb).toFixed(2) + 'MB'
  } else {
    return (size / kb).toFixed(2) + 'KB'
  }
}

/**
 * 格式化日期
 */
const formatDate = (time?: string | number) => {
  if (!time) return ''
  return timeFormat(time, 'yyyy-MM-dd')
}
</script>

<style lang="scss" scoped>
.uploader {
  width: 100%;
}

.upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 150rpx;
  height: 60rpx;
  background-color: #1989fa;
  color: white;
  border-radius: 8rpx;
  font-size: 24rpx;

  .upload-icon {
    font-size: 24rpx;
    margin-right: 8rpx;
  }
}

.tips {
  color: #969799;
  font-size: 24rpx;
  line-height: 40rpx;
  margin-top: 20rpx;
}

.file-list {
  margin-top: 40rpx;

  .file-item {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    padding-bottom: 16rpx;
    border-bottom: 1rpx solid #e5e5e5;
  }

  .file-info {
    flex: 1;
    margin-left: 20rpx;

    .info-top {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 8rpx;
    }

    .info-bot {
      display: flex;
      color: #999999;
      font-size: 24rpx;
    }

    .info-size {
      margin-right: 20rpx;
    }
  }

  .file-icon {
    font-size: 36rpx;
    color: #1770ff;
  }

  .delete-icon {
    font-size: 32rpx;
    color: #999;
    padding: 8rpx;
  }
}

/* 样式类名对应的样式 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fb {
  display: flex;
  justify-content: space-between;
}
</style>
