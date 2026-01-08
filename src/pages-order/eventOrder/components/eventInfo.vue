<!-- 完工信息 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <text class="detail-title">完工信息</text>
      <uv-button
        v-if="['READY_APPROVE', 'FINISH'].includes(orderDetail?.status)"
        class="check-btn"
        @click="goPerformancePage"
        :customStyle="{
          width: '180rpx',
          height: '60rpx',
          fontSize: '24rpx',
          borderRadius: '8rpx',
          backgroundColor: '#1770ff',
          color: '#ffffff',
        }"
      >
        查看绩效
      </uv-button>
    </view>
    <ItemLine label="完工说明" :content="orderDetail?.finishInfo?.finishDescription"></ItemLine>
    <ImageItemLine label="完工图片" :imgs="orderDetail?.finishInfo?.finishFiles"></ImageItemLine>
    <ItemLine
      :labelPosition="orderDetail?.finishInfo?.attachmentFiles?.length > 0 ? 'top' : 'bot'"
      label="完工附件"
      isSlot
    >
      <!-- 文件列表展示 -->
      <view v-if="orderDetail?.finishInfo?.attachmentFiles?.length > 0" class="file-list">
        <view
          v-for="file in orderDetail?.finishInfo?.attachmentFiles"
          :key="file.url"
          class="file-item"
        >
          <view class="i-carbon-document file-icon" />
          <view class="file-info">
            <view class="info-top">{{ file.fileName || '--' }}</view>
            <view class="info-bot">
              <view class="info-size">
                {{ formatFileSize(file.size) || '--' }}
              </view>
              <view class="info-time">
                {{ formatDate(file.createTime, 'yyyy-MM-dd') || '--' }}
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="no-data">暂无数据</view>
    </ItemLine>
    <ItemLine label="完工时间" :content="orderDetail?.finishTimeDesc || '--'" labelWidth="172rpx" />
    <view class="line"></view>
    <ItemLine label="服务站点" :content="orderDetail?.providerName" labelWidth="172rpx" />
    <PhoneItemLine
      label="站点负责人"
      labelWidth="172rpx"
      :content="orderDetail?.ownerUserName"
      :phone="orderDetail?.ownerUserTel"
    ></PhoneItemLine>
    <ItemLine isSlot label="工程师" labelWidth="172rpx">
      <view class="engineer-wrap">
        <view
          class="engineer-item"
          v-for="(engineer, index) in orderDetail?.engineerList"
          :key="index"
        >
          <view class="name">{{ engineer?.name }}</view>
          <view
            v-if="engineer?.phone"
            class="line-engineer-tell fc"
            @click="makePhoneCall(engineer?.phone)"
          >
            <image
              :style="{ width: '24rpx', height: '24rpx' }"
              :src="`${IMG_BASE_URL}/home/order_icon_phone.png`"
              alt=""
            />
            <text :style="{ marginLeft: '8rpx' }">联系Ta</text>
          </view>
        </view>
      </view>
    </ItemLine>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { formatDate } from '@/utils/index'

// 定义props
interface Props {
  checkList?: any[]
  orderDetail?: any
}

const props = withDefaults(defineProps<Props>(), {
  checkList: () => [],
  orderDetail: () => ({}),
})

// 响应式数据
const showPerformance = ref(false) // 是否展示绩效信息

// 计算属性
const engineers = computed(() => {
  const { engineerList } = props.orderDetail
  if (engineerList && engineerList.length) {
    return engineerList.map((v: any) => v.name).join('、')
  } else {
    return ''
  }
})

const engineerPhone = computed(() => {
  const { engineerList } = props.orderDetail
  return engineerList && engineerList.length ? engineerList[0].phone : '-'
})

// 是否展示查看绩效按钮
const showPerformanceBtn = computed(() => {
  const showStatusList = ['READY_APPROVE', 'FINISH']
  const isShowStatus = showStatusList.includes(props.orderDetail.status)
  return isShowStatus && showPerformance.value
})

// 生命周期
onMounted(() => {
  getConfigmoduleList()
})

// 方法
// 下载附件
const download = (file: any) => {
  console.log('file', file)
  // UniApp环境下载文件
  uni.downloadFile({
    url: file.url,
    success: (res) => {
      if (res.statusCode === 200) {
        uni.saveFile({
          tempFilePath: res.tempFilePath,
          success: () => {
            uni.showToast({
              title: '下载成功',
              icon: 'success',
            })
          },
        })
      }
    },
  })
}

// 请求是否展示器材和绩效权限
const getConfigmoduleList = async () => {
  try {
    const { providerId } = props.orderDetail
    const res = await httpGet('/drsp_elf/provider/config/module/list', { providerId })
    console.log('获取到的配置模块列表:', res)
    showPerformance.value = res?.data?.result?.includes('PERFORMANCE')
  } catch (error) {
    console.error('获取配置模块列表失败:', error)
  }
}

// 去绩效查看页面
const goPerformancePage = () => {
  console.log('goPerformancePage', props.orderDetail.orderNo, props.orderDetail)
  uni.navigateTo({
    url: `/pages-order/eventOrder/performance?orderNo=${props.orderDetail.orderNo}`,
  })
}

/**
 * 格式化文件大小
 * @param {number} size - 文件大小，单位为字节 (B)
 * @returns {string} 格式化后的文件大小，单位为KB或MB
 */
const formatFileSize = (size: number) => {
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

// 拨打电话
const makePhoneCall = (phoneNumber: string) => {
  if (phoneNumber) {
    uni.makePhoneCall({
      phoneNumber,
    })
  }
}
</script>

<style lang="scss" scoped>
.imgList {
  display: flex;
  flex-wrap: wrap;

  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    margin: 0 10rpx 10rpx 0;
    border-radius: 10rpx;
  }
}

.detail-title {
  font-family: PingFangSC-Bold;
  position: relative;
  padding-left: 20rpx;
  font-size: 32rpx;
  color: #000000;
  line-height: 60rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10rpx;
    background-color: #007bff;
    width: 8rpx;
    height: 40rpx;
    border-radius: 2px;
  }
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
}

:deep(.ownerUser .module-title-line .title) {
  width: 150rpx !important;
}

.line-engineer-tell {
  color: #007bff;
  line-height: 48rpx;
}

.templateList {
  color: #007bff;
  cursor: pointer;
  line-height: 48rpx;
}

.file-list {
  margin-top: 40rpx;

  .file-item {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    padding-bottom: 16rpx;
    border-bottom: 1px solid #e5e5e5;
  }

  .file-info {
    flex: 1;

    .info-bot {
      display: flex;
      color: #999999;
      margin-top: 8rpx;
    }

    .info-size {
      margin-right: 20rpx;
    }
  }

  .file-icon {
    font-size: 36rpx;
    color: #1770ff;
    margin-right: 20rpx;
  }

  .file-name {
    flex: 1;
  }
}

.tips {
  color: #969799;
  font-size: 24rpx;
  line-height: 40rpx;
  margin-top: 20rpx;
}

.delete-icon {
  font-size: 32rpx;
}

.no-data {
  color: #969799;
  font-size: 28rpx;
  text-align: center;
  display: flex;
  align-items: center;
}

.download-btn {
  padding: 12rpx 16rpx;
  background-color: #dbebff;
  color: #1770ff;
  border: none;
  border-radius: 20rpx;
}

.engineer-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1;

  .engineer-item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;

    .name {
      width: 260rpx;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-size: 28rpx;
      font-weight: 400;
      color: #333333;
      line-height: 48rpx;
    }
  }
}

.check-btn {
  padding: 8rpx 16rpx;
  background-color: #007bff;
  color: white;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
