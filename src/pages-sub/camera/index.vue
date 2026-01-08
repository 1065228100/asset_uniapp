<!-- 使用 route 设置页面配置 -->
<route lang="json5">
{
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '拍照',
  },
}
</route>
<template>
  <view class="camera-page-container">
    <!-- 相机界面 -->
    <view v-if="showCamera" class="camera-container">
      <camera
        id="scanCamera"
        mode="normal"
        device-position="back"
        flash="auto"
        class="camera-view"
        @error="handleCameraError"
      ></camera>

      <!-- 相机控制按钮 - 使用cover-view替代view -->
      <cover-view
        v-if="controlsVisible"
        class="camera-controls flex justify-between items-center p-[20rpx]"
      >
        <cover-view
          class="cancel-btn px-[30rpx] py-[15rpx] bg-gray-200 rounded-[8rpx]"
          @click="cancelCamera"
        >
          <cover-view class="text-[26rpx]">取消</cover-view>
        </cover-view>

        <cover-view
          class="take-photo-btn w-[100rpx] h-[100rpx] rounded-full border-4 border-white flex items-center justify-center"
          @click="takePhoto"
        >
          <cover-view class="inner-circle w-[80rpx] h-[80rpx] bg-white rounded-full"></cover-view>
        </cover-view>

        <cover-view
          class="album-btn px-[30rpx] py-[15rpx] bg-gray-200 rounded-[8rpx]"
          @click="chooseFromAlbum"
        >
          <cover-view class="text-[26rpx]">相册</cover-view>
        </cover-view>
      </cover-view>

      <!-- 扫描提示 - 使用cover-view替代view -->
      <cover-view
        v-if="controlsVisible"
        class="scan-tip text-center py-[20rpx] bg-[rgba(0,0,0,0.5)]"
        :style="{ paddingTop: `${safeAreaInsets?.top + 20 || 40}px` }"
      >
        <cover-view class="text-white text-[28rpx]">请将设备对准镜头拍摄</cover-view>
      </cover-view>

      <!-- 扫描动画线 -->
      <!-- <cover-view
        class="scan-line absolute left-0 right-0 h-[4rpx] bg-[#2979ff] scanning-animation"
        :style="{ top: `${(safeAreaInsets?.top || 20) + 60}px` }"
      ></cover-view> -->
    </view>

    <!-- 识别结果预览 -->
    <view v-if="showPreview" class="preview-container bg-black">
      <!-- 顶部安全区域 -->
      <view class="safe-area-top" :style="{ height: `${safeAreaInsets?.top + 20 || 40}px` }"></view>

      <!-- 图片预览区 -->
      <image :src="previewImage" mode="aspectFit" class="preview-image"></image>

      <!-- 底部控制区 -->
      <view class="preview-controls flex justify-between p-[30rpx]">
        <uv-button size="normal" @click="cancelPreview">取消</uv-button>
        <uv-button size="normal" type="primary" @click="confirmPreview" :loading="uploadLoading">
          确认使用
        </uv-button>
      </view>

      <!-- 底部安全区域 -->
      <view class="safe-area-bottom" :style="{ height: `${safeAreaInsets?.bottom || 0}px` }"></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '@/store/user'
import { getEnvBaseUploadUrl } from '@/utils/index'

// 获取屏幕安全区域尺寸
const { safeAreaInsets } = uni.getWindowInfo()

// 页面参数
const params = defineProps({
  fileType: {
    type: String,
    default: 'MARK_IMG',
  },
})

// 页面事件 - 仍然保留，但不会用于页面间通信
const emit = defineEmits(['success', 'cancel'])

// 定义事件名称常量，保证事件名称一致
const CAMERA_EVENTS = {
  SUCCESS: 'camera:success',
  CANCEL: 'camera:cancel',
}

// 相机状态
const showCamera = ref(true)
const showPreview = ref(false)
const previewImage = ref('')
const uploadLoading = ref(false) // 上传加载状态
const controlsVisible = ref(false) // 控制元素可见性状态

// 用户信息 - 移动到函数内部调用
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 启动相机
const startCamera = () => {
  showCamera.value = true
  showPreview.value = false

  // 设置控制可见
  controlsVisible.value = true
}

// 取消相机
const cancelCamera = () => {
  // 通过全局事件总线发送取消事件
  uni.$emit(CAMERA_EVENTS.CANCEL)
  console.log('已发送取消事件:', CAMERA_EVENTS.CANCEL)

  // 返回上一页
  uni.navigateBack()
}

// 处理相机错误
const handleCameraError = (e) => {
  console.error('相机错误：', e)
  uni.showToast({
    title: '相机调用失败，请检查权限',
    icon: 'none',
  })
  setTimeout(() => {
    uni.navigateBack()
  }, 1500)
}

// 拍照
const takePhoto = () => {
  try {
    const cameraContext = uni.createCameraContext()
    console.log('创建相机上下文:', cameraContext)

    cameraContext.takePhoto({
      quality: 'high',
      success: (res) => {
        console.log('拍照成功，返回数据:', res)
        if (res.tempImagePath) {
          previewImage.value = res.tempImagePath
          showCamera.value = false
          showPreview.value = true
        } else {
          console.error('拍照成功但未获取到图片路径')
          uni.showToast({
            title: '未获取到图片，请重试',
            icon: 'none',
          })
        }
      },
      fail: (err) => {
        console.error('拍照失败:', err)
        uni.showToast({
          title: '拍照失败，请检查相机权限',
          icon: 'none',
        })
      },
    })
  } catch (error) {
    console.error('调用相机接口出错:', error)
    uni.showToast({
      title: '相机调用失败',
      icon: 'none',
    })
  }
}

// 从相册选择
const chooseFromAlbum = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['original', 'compressed'],
    sourceType: ['album'],
    success: function (res) {
      if (res.tempFilePaths && res.tempFilePaths.length > 0) {
        previewImage.value = res.tempFilePaths[0]
        showCamera.value = false
        showPreview.value = true
        // 自动执行确认操作，无需用户再次点击"确认使用"
        confirmPreview()
      }
    },
    fail: function (err) {
      console.error('选择相册失败:', err)
      uni.showToast({
        title: '选择图片失败',
        icon: 'none',
      })
    },
  })
}

// 取消预览
const cancelPreview = () => {
  showPreview.value = false
  showCamera.value = true
  previewImage.value = ''

  // 立即设置控制可见
  controlsVisible.value = true
}

// 确认预览并上传图片
const confirmPreview = async () => {
  if (!previewImage.value) {
    uni.showToast({
      title: '图片不存在',
      icon: 'none',
    })
    return
  }

  uploadLoading.value = true
  uni.showLoading({
    title: '图片上传中...',
  })

  // 创建FormData对象
  const formData = {}

  // 手动上传图片
  uni.uploadFile({
    url: getEnvBaseUploadUrl(),
    filePath: previewImage.value,
    name: 'file',
    formData,
    header: {
      'Tenant-Id': getUserInfo().tenantId,
      Token: getUserInfo().token,
    },
    success: (uploadFileRes) => {
      try {
        // 将返回的数据解析为JSON
        const res = JSON.parse(uploadFileRes.data)
        console.log('上传成功，返回数据：', res)

        // 创建识别结果对象
        const imageData = res.data

        console.log('准备返回图片数据:', imageData)

        // 通过全局事件总线发送成功事件和数据
        uni.$emit(CAMERA_EVENTS.SUCCESS, imageData)
        console.log('已通过全局事件总线发送数据:', CAMERA_EVENTS.SUCCESS, imageData)

        // 返回上一页
        uni.navigateBack()

        uni.showToast({
          title: '上传成功',
          icon: 'success',
        })
      } catch (e) {
        console.error('解析上传结果失败:', e)
        uni.showToast({
          title: '上传失败，请重试',
          icon: 'none',
        })
      }
    },
    fail: (err) => {
      console.error('上传过程发生错误:', err)
      uni.showToast({
        title: '上传失败，请重试',
        icon: 'none',
      })
    },
    complete: () => {
      uploadLoading.value = false
      uni.hideLoading()
    },
  })
}

// 页面加载时自动启动相机
onMounted(() => {
  startCamera()
})
</script>

<style>
.camera-page-container {
  width: 100vw;
  height: 100vh;
  background-color: #000;
  position: relative;
}

/* 相机样式 */
.camera-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.camera-view {
  width: 100%;
  height: 100%;
}

/* cover-view样式需要简化，避免某些不支持的CSS属性 */
.camera-controls {
  position: absolute;
  bottom: 40rpx;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 20rpx;
  z-index: 999;
}

.cancel-btn,
.album-btn {
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 8rpx;
  padding: 15rpx 30rpx;
  text-align: center;
}

.take-photo-btn {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
  margin: 0 auto;
}

.inner-circle {
  width: 80rpx;
  height: 80rpx;
  background-color: white;
  border-radius: 50%;
  margin: 0 auto;
}

.preview-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.preview-image {
  flex: 1;
  width: 100%;
  height: 0; /* 使用flex:1自动撑开高度 */
  object-fit: contain;
  background-color: #000;
}

.preview-controls {
  background-color: #000;
}

.scan-tip {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  text-align: center;
}

/* 扫描动画 */
@keyframes scan-animation {
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(70vh);
  }
  100% {
    transform: translateY(0);
  }
}

.scanning-animation {
  animation: scan-animation 2s ease-in-out infinite;
}

.scan-line {
  z-index: 10;
}

.safe-area-top,
.safe-area-bottom {
  width: 100%;
  background-color: #000;
}

/* 修复cover-view布局 */
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.text-white {
  color: white;
}

/* iOS特定样式 */
/* #ifdef APP-PLUS-IOS */
.camera-controls {
  bottom: 80rpx; /* iOS上调整位置，避免与底部安全区重叠 */
}
/* #endif */
</style>
