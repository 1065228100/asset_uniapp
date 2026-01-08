<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '巡检报告',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>
<template>
  <view id="agreement">
    <!-- PDF预览区域 -->
    <view class="pdf-preview-container">
      <view v-if="!pdfLoaded" class="loading-container fcc">
        <uv-loading-page loading-text="PDF加载中..."></uv-loading-page>
      </view>
      <view v-else class="pdf-content">
        <!-- 在微信小程序中，我们使用webview来预览PDF -->
        <!-- #ifdef MP-WEIXIN -->
        <web-view v-if="webViewUrl" :src="webViewUrl"></web-view>
        <!-- #endif -->

        <!-- 在H5中，我们可以使用iframe或者直接显示PDF -->
        <!-- #ifdef H5 -->
        <iframe v-if="pdfUrl" :src="pdfUrl" class="pdf-iframe"></iframe>
        <!-- #endif -->

        <!-- 在APP中，我们使用原生预览 -->
        <!-- #ifdef APP-PLUS -->
        <view class="app-preview-tip fcc">
          <view class="tip-text">点击下方按钮预览PDF文件</view>
        </view>
        <!-- #endif -->
      </view>
    </view>

    <!-- 操作按钮区域 -->
    <view class="action-buttons">
      <uv-button type="primary" plain @click="previewPdf" :customStyle="{ marginBottom: '20rpx' }">
        预览PDF
      </uv-button>
      <uv-button type="primary" @click="downloadPdf">下载PDF</uv-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

defineOptions({
  name: 'InspectTaskReport',
})

// 响应式数据
const pdfUrl = ref(
  'https://imyxg.oss-cn-hangzhou.aliyuncs.com/elf/report-test/公众号巡检项目-2023年11月-8412687321129660416.pdf',
)
const pdfLoaded = ref(false)
const webViewUrl = ref('')

// 获取路由参数
const getRouteParams = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}

  // 如果有传入PDF URL参数，使用传入的URL
  if (options.pdfUrl) {
    pdfUrl.value = decodeURIComponent(options.pdfUrl)
  }
}

// 初始化PDF预览
const initPdfPreview = () => {
  // #ifdef MP-WEIXIN
  // 微信小程序中使用腾讯文档预览服务
  webViewUrl.value = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
    pdfUrl.value,
  )}`
  // #endif

  pdfLoaded.value = true
}

// 预览PDF文件
const previewPdf = () => {
  uni.showLoading({
    title: '正在打开...',
  })

  // #ifdef MP-WEIXIN || H5
  // 微信小程序和H5使用下载后预览的方式
  uni.downloadFile({
    url: pdfUrl.value,
    success: (res) => {
      uni.hideLoading()
      if (res.statusCode === 200) {
        uni.openDocument({
          filePath: res.tempFilePath,
          showMenu: true,
          success: () => {
            console.log('PDF预览成功')
          },
          fail: (err) => {
            console.error('PDF预览失败:', err)
            uni.showToast({
              title: '预览失败',
              icon: 'none',
            })
          },
        })
      }
    },
    fail: (err) => {
      uni.hideLoading()
      console.error('PDF下载失败:', err)
      uni.showToast({
        title: '下载失败',
        icon: 'none',
      })
    },
  })
  // #endif

  // #ifdef APP-PLUS
  // APP中先下载再预览
  uni.downloadFile({
    url: pdfUrl.value,
    success: (res) => {
      uni.hideLoading()
      if (res.statusCode === 200) {
        uni.openDocument({
          filePath: res.tempFilePath,
          showMenu: true,
          success: () => {
            console.log('PDF预览成功')
          },
          fail: (err) => {
            console.error('PDF预览失败:', err)
            uni.showToast({
              title: '预览失败',
              icon: 'none',
            })
          },
        })
      }
    },
    fail: (err) => {
      uni.hideLoading()
      console.error('PDF下载失败:', err)
      uni.showToast({
        title: '下载失败',
        icon: 'none',
      })
    },
  })
  // #endif
}

// 下载PDF文件
const downloadPdf = () => {
  uni.showLoading({
    title: '正在下载...',
  })

  uni.downloadFile({
    url: pdfUrl.value,
    success: (res) => {
      uni.hideLoading()
      if (res.statusCode === 200) {
        // #ifdef MP-WEIXIN
        // 微信小程序中保存到相册或分享
        uni.showActionSheet({
          itemList: ['预览文件', '分享文件'],
          success: (actionRes) => {
            if (actionRes.tapIndex === 0) {
              // 预览文件
              uni.openDocument({
                filePath: res.tempFilePath,
                showMenu: true,
              })
            } else if (actionRes.tapIndex === 1) {
              // 分享文件
              uni.shareFileMessage({
                filePath: res.tempFilePath,
                fileName: '巡检报告.pdf',
              })
            }
          },
        })
        // #endif

        // #ifdef H5
        // H5中创建下载链接
        const link = document.createElement('a')
        link.href = res.tempFilePath || pdfUrl.value
        link.download = '巡检报告.pdf'
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        // #endif

        // #ifdef APP-PLUS
        // APP中保存到本地
        uni.saveFile({
          tempFilePath: res.tempFilePath,
          success: (saveRes) => {
            uni.showToast({
              title: '下载成功',
              icon: 'success',
            })
          },
          fail: (err) => {
            console.error('保存失败:', err)
            uni.showToast({
              title: '保存失败',
              icon: 'none',
            })
          },
        })
        // #endif
      }
    },
    fail: (err) => {
      uni.hideLoading()
      console.error('下载失败:', err)
      uni.showToast({
        title: '下载失败',
        icon: 'none',
      })
    },
  })
}

// 生命周期钩子
onLoad(() => {
  getRouteParams()
  initPdfPreview()
})

onMounted(() => {
  // 页面挂载后的初始化操作
})
</script>
<style lang="scss" scoped>
#agreement {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.pdf-preview-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.loading-container {
  flex: 1;
  min-height: 600rpx;
}

.pdf-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

// H5中的iframe样式
.pdf-iframe {
  width: 100%;
  height: 100%;
  min-height: 600rpx;
  border: none;
}

// APP中的提示样式
.app-preview-tip {
  flex: 1;
  min-height: 600rpx;
  background-color: #ffffff;
  margin: 20rpx;
  border-radius: 16rpx;

  .tip-text {
    color: #666666;
    font-size: 28rpx;
  }
}

// 操作按钮区域
.action-buttons {
  padding: 30rpx;
  background-color: #ffffff;
  border-top: 1rpx solid #eeeeee;
}

// 微信小程序webview样式
web-view {
  width: 100%;
  height: 100%;
  min-height: 600rpx;
}

// 通用样式类
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>