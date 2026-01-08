<template>
  <view class="signature-container">
    <!-- 签名图片显示区域 -->
    <view class="canvas-dom" v-if="imgUrl">
      <image :src="imgUrl" alt="签名" :style="{ width: '100%', height: 'auto' }" />
    </view>

    <!-- 弹窗模式的签名区域 -->
    <view v-if="isShowPopup" class="simple-popup">
      <view class="popup-mask" @click="onClose"></view>
      <view class="popup-content">
        <view class="signature-popup-container">
          <view class="title fbc">
            <view>请签字</view>
            <view class="close-btn" @click="onClose">×</view>
          </view>
          <slot></slot>
          <view class="content">
            <canvas
              id="signatureCanvas"
              ref="canvas"
              canvas-id="signatureCanvas"
              :disable-scroll="true"
              :style="{ width: '730rpx', height: '350rpx', background: '#fff' }"
              @touchstart="onEventStart"
              @touchmove.stop.prevent="onEventMove"
              @touchend="onEventEnd"
            />
            <view class="reset-sign fec" @click="handleClearSign">
              <image
                :src="IMG_BASE_URL + '/home/reset-sign.png'"
                :style="{ width: '24rpx', height: '24rpx' }"
              />
              <text>重签</text>
            </view>
          </view>
          <BottomBtn label="提交" @click="onConfirm" />
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import {
  ref,
  computed,
  onMounted,
  defineProps,
  defineEmits,
  defineExpose,
  getCurrentInstance,
} from 'vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { useFileUpload } from '@/hooks/useUpload'
import { IMG_BASE_URL } from '@/utils/constants'

// 定义组件名称
defineOptions({
  name: 'SignaturePad',
})

// 定义Props
interface Props {
  isShow: boolean
  height?: string
}

const props = withDefaults(defineProps<Props>(), {
  isShow: false,
  height: '50%',
})

// 定义事件
const emit = defineEmits<{
  'update:isShow': [value: boolean]
  confirm: [data: any]
}>()

// 响应式数据
const imgUrl = ref('')
const popup = ref()
const canvas = ref()
let ctx: any = null

// 签名绘制状态（基于demo的成功实现）
const isDrawing = ref(false)
const lastX = ref(0)
const lastY = ref(0)

// canvas位置信息（用于真机坐标转换）
const canvasRect = ref<{ left: number; top: number } | null>(null)

// 获取当前组件实例
const instance = getCurrentInstance()

// 使用文件上传hook
const { loading: uploadLoading, uploadFile } = useFileUpload()

// 计算属性 - 弹窗显示控制
const isShowPopup = computed({
  get() {
    return props.isShow
  },
  set(value) {
    emit('update:isShow', value)
  },
})

// 生命周期
onMounted(() => {
  // UniApp中canvas需要在页面渲染完成后初始化，延迟执行
  setTimeout(() => {
    initCanvas()
  }, 100)
})

// 方法
const onClose = () => {
  console.log('关闭签名组件')
  emit('update:isShow', false)
}

// 获取触摸点相对于canvas的坐标（兼容真机和模拟器）
const getTouchPosition = (e: any) => {
  const touch = e.touches[0]
  // 优先使用 x/y（UniApp canvas 组件通常会提供相对坐标）
  if (typeof touch.x === 'number' && typeof touch.y === 'number') {
    return { x: touch.x, y: touch.y }
  }
  // 如果没有 x/y，使用 clientX/clientY 并减去 canvas 位置偏移
  if (canvasRect.value && touch.clientX !== undefined) {
    return {
      x: touch.clientX - canvasRect.value.left,
      y: touch.clientY - canvasRect.value.top,
    }
  }
  // 最后回退
  return { x: touch.clientX || 0, y: touch.clientY || 0 }
}

// 获取canvas位置信息
const getCanvasRect = () => {
  return new Promise<void>((resolve) => {
    uni
      .createSelectorQuery()
      .in(instance?.proxy)
      .select('#signatureCanvas')
      .boundingClientRect((rect: any) => {
        if (rect) {
          canvasRect.value = { left: rect.left, top: rect.top }
          console.log('SignaturePad: canvas位置信息:', canvasRect.value)
        }
        resolve()
      })
      .exec()
  })
}

// 触摸事件处理（优化版本，解决快速绘制时的断点问题）
const onEventStart = (e: any) => {
  console.log('SignaturePad: 触摸开始', e)
  if (!ctx) {
    initCanvas()
  }

  isDrawing.value = true
  const pos = getTouchPosition(e)
  lastX.value = pos.x
  lastY.value = pos.y

  ctx.beginPath()
  ctx.moveTo(lastX.value, lastY.value)
  console.log('SignaturePad: 开始绘制，起点:', lastX.value, lastY.value)
}

const onEventMove = (e: any) => {
  if (!isDrawing.value || !ctx) return

  const pos = getTouchPosition(e)
  const currentX = pos.x
  const currentY = pos.y

  // 计算两点之间的距离
  const distance = Math.sqrt(
    Math.pow(currentX - lastX.value, 2) + Math.pow(currentY - lastY.value, 2),
  )

  // 每次绘制前重新开始路径并设置样式（真机兼容）
  ctx.beginPath()
  ctx.setStrokeStyle('#000000')
  ctx.setLineWidth(3)
  ctx.setLineCap('round')
  ctx.setLineJoin('round')
  ctx.moveTo(lastX.value, lastY.value)

  // 如果距离太大，说明移动太快，需要插值填充中间点
  if (distance > 5) {
    // 计算需要插值的点数
    const steps = Math.ceil(distance / 2)
    const stepX = (currentX - lastX.value) / steps
    const stepY = (currentY - lastY.value) / steps

    // 绘制插值点
    for (let i = 1; i <= steps; i++) {
      const interpolatedX = lastX.value + stepX * i
      const interpolatedY = lastY.value + stepY * i
      ctx.lineTo(interpolatedX, interpolatedY)
    }
  } else {
    // 距离较小，直接连线
    ctx.lineTo(currentX, currentY)
  }

  ctx.stroke()
  ctx.draw(true) // 保留之前的绘制内容

  lastX.value = currentX
  lastY.value = currentY

  console.log('SignaturePad: 绘制中:', currentX, currentY, '距离:', distance.toFixed(2))
}

const onEventEnd = (e: any) => {
  console.log('SignaturePad: 触摸结束')
  isDrawing.value = false
}

// 判断画布是否为空 - UniApp中需要使用不同的方式
const isCanvasBlank = () => {
  // 在UniApp中，需要使用canvasToTempFilePath来判断
  return new Promise((resolve) => {
    uni.canvasToTempFilePath(
      {
        canvasId: 'signatureCanvas',
        success: (res) => {
          // 简单判断，实际可能需要更复杂的逻辑
          resolve(false) // 假设有内容
        },
        fail: () => {
          resolve(true) // 获取失败认为是空的
        },
      },
      instance?.proxy,
    )
  })
}

// 保存为图片
const handleSaveImg = () => {
  return new Promise((resolve, reject) => {
    uni.canvasToTempFilePath(
      {
        canvasId: 'signatureCanvas',
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: (err) => {
          uni.showToast({
            title: '当前签名文件为空',
            icon: 'none',
          })
          reject(err)
        },
      },
      instance?.proxy,
    )
  })
}

// 清空画布
const handleClearSign = () => {
  console.log('清空画布')
  if (ctx) {
    // 根据canvas的实际尺寸清空，730rpx ≈ 365px, 350rpx ≈ 175px
    ctx.clearRect(0, 0, 365, 175)
    ctx.draw()
    console.log('画布已清空')
  } else {
    console.error('canvas上下文不存在，无法清空')
  }
}

/**
 * 点击提交
 */
const onConfirm = async () => {
  try {
    const tempFilePath = await handleSaveImg()
    if (tempFilePath) {
      const res = await uploadFile(tempFilePath)
      emit('confirm', res)
      onClose()
    }
  } catch (error) {
    console.error('签名提交失败:', error)
  }
}

// 暴露方法给父组件（弹窗模式）
const openPopup = () => {
  console.log('SignaturePad: 打开弹窗')
  emit('update:isShow', true)
  // 弹框打开后，延迟重新初始化canvas，确保DOM已渲染
  setTimeout(() => {
    initCanvas()
  }, 300)
}

const closePopup = () => {
  console.log('SignaturePad: 关闭弹窗')
  emit('update:isShow', false)
}

// 初始化canvas上下文
const initCanvas = async () => {
  console.log('SignaturePad: 开始初始化canvas')

  try {
    // 获取canvas位置信息（用于真机坐标转换）
    await getCanvasRect()

    // 尝试不同的方式创建canvas上下文
    // 方法1: 传入组件实例
    ctx = uni.createCanvasContext('signatureCanvas', instance?.proxy)

    // 如果方法1失败，尝试方法2: 直接创建
    if (!ctx) {
      console.log('SignaturePad: 尝试直接创建canvas上下文')
      ctx = uni.createCanvasContext('signatureCanvas')
    }

    console.log('SignaturePad: Canvas上下文创建成功:', ctx)

    // 设置绘制样式 - 使用 UniApp 推荐的 set 方法（真机兼容）
    if (ctx) {
      ctx.setStrokeStyle('#000000')
      ctx.setLineWidth(3)
      ctx.setLineCap('round')
      ctx.setLineJoin('round')

      console.log('SignaturePad: Canvas样式设置完成')
    }
  } catch (error) {
    console.error('SignaturePad: 初始化canvas失败:', error)
  }
}

// 暴露给父组件的方法和属性
defineExpose({
  openPopup,
  closePopup,
  initCanvas,
})
</script>

<style scoped lang="scss">
.signature-container {
  // 签名组件的根容器
}

// 简洁弹窗样式
.simple-popup {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-end;
}

.popup-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(0, 0, 0, 0.5);
}

.popup-content {
  position: relative;
  z-index: 1;
  width: 100%;
  background: #fff;
  border-radius: 20rpx 20rpx 0 0;
}

.title {
  box-sizing: border-box;
  height: 110rpx;
  padding: 34rpx 30rpx;
  font-family: PingFang-Regular;
  font-size: 30rpx;
  font-weight: 500;
  color: #333333;
  background: #ffffff;
  border-radius: 20rpx 20rpx 0px 0px;
  box-shadow: 0px 2rpx 8rpx 0px rgba(0, 0, 0, 0.06);
}

.close-btn {
  font-size: 40rpx;
  line-height: 1;
  color: #666;
  cursor: pointer;
}

.content {
  position: relative;
  box-sizing: border-box;
  margin: 30rpx 30rpx 0 30rpx;
  border: 2rpx solid #e6e6e6;
}

.reset-sign {
  position: absolute;
  right: 30rpx;
  bottom: 30rpx;
  z-index: 1;
  text-align: right;

  text {
    margin-left: 8rpx;
    font-size: 24rpx;
    color: #666;
  }
}

.signature-popup-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 700rpx; // 固定高度
  overflow: hidden;
  background: #fff;
}

.canvas-dom {
  width: 100%;
  height: 100%;
  padding: 0 40rpx;
  background-color: #fff;
  border: 2rpx solid #e6e6e6;
  border-radius: 20rpx;

  .i-carbon-close {
    font-size: 32rpx;
    color: #666;
  }
}
/* 样式类名对应的样式 */
.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fbe {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.fec {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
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
