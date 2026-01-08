<!-- 扫描识别弹窗组件 -->
<template>
  <uv-popup
    ref="scanModalRef"
    mode="center"
    closeable
    @close="closeScanModal"
    @maskClick="closeScanModal"
    :overlay="true"
    round="16"
    :custom-style="{ width: '90%' }"
  >
    <view class="scan-modal px-[30rpx] pt-[24rpx]">
      <view class="modal-title text-center text-[32rpx] font-bold mb-[24rpx]">扫描识别</view>

      <view class="camera-preview mb-[24rpx]" :class="{ scanning: isScanning }">
        <view
          @click="startScanning"
          class="camera-frame h-[260rpx] border-[4rpx] border-dashed border-[#d9d9d9] rounded-[16rpx] flex flex-col items-center justify-center relative overflow-hidden"
        >
          <uv-icon v-if="!capturedImage" name="camera-fill" color="#888" size="60"></uv-icon>
          <view v-if="!capturedImage" class="text-[32rpx] text-[#888]">点击进行拍摄扫描</view>
          <uv-image
            v-if="capturedImage"
            :src="capturedImage"
            width="100%"
            height="360rpx"
          ></uv-image>
          <view
            v-if="isScanning"
            class="scanning-animation absolute w-full h-[8rpx] bg-[#1890ff] top-0"
          ></view>
        </view>

        <!-- <uv-imag
            :src="capturedImage"
            class="preview-image w-full h-[360rpx] object-contain rounded-[16rpx] border border-solid border-[#eee]"
          /> -->
      </view>

      <view class="modal-actions flex justify-between gap-[24rpx] mb-[24rpx]">
        <!-- <uv-button
          v-if="!isScanning && !capturedImage"
          @click="startScanning"
          type="primary"
          plain
          customStyle="flex: 1; height: 72rpx;"
        >
          开始扫描
        </uv-button> -->
        <!-- <uv-button
          v-if="isScanning"
          @click="cancelScanning"
          type="error"
          plain
          customStyle="flex: 1; height: 72rpx;"
        >
          取消
        </uv-button> -->
        <uv-button
          v-if="capturedImage"
          @click="retakePhoto"
          type="error"
          plain
          :custom-style="{ height: '52rpx', marginTop: '10rpx' }"
        >
          重新扫描
        </uv-button>
        <uv-button
          v-if="capturedImage && scanResults && scanResults.length > 0"
          @click="confirmScanResult"
          type="primary"
          :custom-style="{ height: '52rpx', marginTop: '10rpx' }"
        >
          全部使用
        </uv-button>
      </view>

      <view class="recognition-results" v-if="scanResults.length > 0">
        <view class="results-title text-[32rpx] font-bold mb-[20rpx]">识别结果</view>
        <view
          class="result-item flex items-center mb-[16rpx] bg-[#f5f7fa] p-[16rpx_24rpx] rounded-[12rpx]"
          v-for="(result, index) in scanResults"
          :key="index"
        >
          <view class="result-label font-medium text-[#666] w-[160rpx] text-[32rpx]">
            {{ result?.label || '-' }}:
          </view>
          <view class="result-value flex-1 text-[#333] text-[32rpx]">
            {{ result?.text || '-' }}
          </view>
          <uv-button
            v-if="!result.used"
            @click="useResult(result, index)"
            type="primary"
            size="mini"
            customStyle="height: 50rpx; font-size: 32rpx;"
          >
            使用
          </uv-button>
        </view>
      </view>
    </view>
  </uv-popup>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { httpPost } from '@/utils/http'

// 定义组件名称，使其能被正确引入
defineOptions({
  name: 'DeviceScanModal',
})

const emit = defineEmits(['confirm', 'use-result', 'identify-image'])

// 组件内部状态
const isScanning = ref(false)
const capturedImage = ref('')
const scanResults = ref([])

// 组件方法
const scanModalRef = ref(null)

// 定义事件名称常量，与相机页面保持一致
const CAMERA_EVENTS = {
  SUCCESS: 'camera:success',
  CANCEL: 'camera:cancel',
}

// 调用设备图片识别接口
const identifyDevice = async (imageData: any) => {
  if (!imageData || !imageData.id || !imageData.url) {
    uni.showToast({
      title: '图片数据不完整',
      icon: 'none',
    })
    return
  }

  // 先设置组件的扫描状态，让用户看到动画效果
  isScanning.value = true

  // 使用setTimeout确保UI更新后再显示loading
  setTimeout(async () => {
    uni.showLoading({
      title: '图片识别中...',
      mask: true, // 添加遮罩防止触摸穿透
    })

    try {
      // 调用设备识别接口
      const res: any = await httpPost('/drsp_asset/device/image/identify', {
        transferMethod: 'local_file', // 文件ID识别
        uploadFileId: imageData.id, // 文件ID
        url: imageData.url,
      })

      console.log('调用设备识别接口,返回数据：', res)

      if (res && res.code === 0) {
        // 发送图像相关信息
        emit('identify-image', imageData)
        // 处理识别结果
        const { data } = res
        uni.showToast({
          title: '识别成功',
          icon: 'none',
        })
        scanResults.value = [
          {
            used: false,
            label: '设备名称',
            value: data?.deviceName || '',
            key: 'deviceName',
            text: data?.deviceName,
          },
          {
            used: false,
            label: '设备编号',
            value: data?.deviceSn || '',
            key: 'deviceSn',
            text: data?.deviceSn,
          },
          {
            used: false,
            label: '设备类型',
            value: data?.productId || '',
            key: 'productId',
            text: data?.productMame,
          },
          {
            used: false,
            label: '制造商',
            value: data?.manufacturerId || '',
            key: 'manufacturerId',
            text: data?.manufacturerName,
          },
          {
            label: '型号规格',
            value: data?.specification || '',
            key: 'specification',
            text: data?.specification,
            used: false,
          },
        ]
      } else {
        uni.showToast({
          title: res?.msg || '识别失败',
          icon: 'none',
        })
      }
    } catch (error) {
      console.error('识别设备出错:', error)
      uni.showToast({
        title: '识别过程出错，请重试',
        icon: 'none',
      })
    } finally {
      // 确保无论成功失败都会关闭loading并重置扫描状态
      uni.hideLoading()
      isScanning.value = false
    }
  }, 100)
}

// 处理相机页面返回的图片数据
const handleCameraSuccess = (imageData) => {
  console.log('接收到相机页面返回的数据:', imageData)
  if (imageData && imageData.url) {
    // 更新图片预览
    capturedImage.value = imageData.url
    scanModalRef.value.open('center')

    // 延迟调用识别接口，确保模态框已经完全显示
    setTimeout(() => {
      // 调用设备识别接口
      identifyDevice(imageData)
    }, 300) // 延迟300ms
  }
}

// 处理相机页面取消事件
const handleCameraCancel = () => {
  console.log('用户取消拍照')
  // 可以在这里添加其他处理逻辑
}

// 关闭扫描模态框
const closeScanModal = () => {
  isScanning.value = false
  capturedImage.value = ''
  scanResults.value = []
  scanModalRef.value.close()
}

// 开始扫描 - 导航到相机页面
const startScanning = () => {
  // 跳转到相机页面
  uni.navigateTo({
    url: '/pages-sub/camera/index',
    success: () => {
      console.log('打开相机页面成功')
    },
    fail: (err) => {
      console.error('打开相机页面失败:', err)
      uni.showToast({
        title: '打开相机页面失败',
        icon: 'none',
      })
    },
  })
}

// 重新拍照
const retakePhoto = () => {
  capturedImage.value = ''
  scanResults.value = []
  startScanning()
}

// 确认扫描结果
const confirmScanResult = () => {
  // 将结果发送到父组件
  emit('confirm', scanResults.value)
  // 关闭模态框
  closeScanModal()
}

// 使用单个结果
const useResult = (result: any, index: number) => {
  console.log('useResult called with:', { result, index })
  console.log('scanResults before update:', scanResults.value)

  // 使用 Vue 的响应式方式更新
  if (index !== undefined) {
    const newResults = [...scanResults.value]
    newResults[index] = {
      ...newResults[index],
      used: true,
    }
    scanResults.value = newResults
  }

  console.log('scanResults after update:', scanResults.value)
  // 发送单个结果到父组件
  emit('use-result', result)
}

// 在组件挂载时注册事件监听
onMounted(() => {
  uni.$on(CAMERA_EVENTS.SUCCESS, handleCameraSuccess)
  uni.$on(CAMERA_EVENTS.CANCEL, handleCameraCancel)
})

// 在组件卸载时移除事件监听
onUnmounted(() => {
  uni.$off(CAMERA_EVENTS.SUCCESS, handleCameraSuccess)
  uni.$off(CAMERA_EVENTS.CANCEL, handleCameraCancel)
})

// 对外暴露方法
defineExpose({
  open: () => {
    if (scanModalRef.value) {
      scanModalRef.value.open('center')
      scanResults.value = []
      capturedImage.value = ''
    }
  },
  startScanning: () => {
    scanResults.value = []
    capturedImage.value = ''
    startScanning()
  },
})
</script>

<style>
/* 扫描动画 */
@keyframes scan-animation {
  0% {
    top: 0;
  }
  50% {
    top: 100%;
  }
  100% {
    top: 0;
  }
}

.scanning-animation {
  animation: scan-animation 2s ease-in-out infinite;
}
</style>
