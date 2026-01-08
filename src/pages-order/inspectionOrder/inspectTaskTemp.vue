<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '巡检模板',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="inspectTaskTemp">
    <view>
      <uv-collapse v-model="activeNames">
        <uv-collapse-item
          v-for="(groupItem, index) in deviceGroupList"
          :title="groupItem.name"
          :name="groupItem.id"
          :key="index"
        >
          <template #title>
            <view class="group fc">
              <image
                class="group-icon"
                :src="IMG_BASE_URL + '/order/groupIcon.png'"
                mode="aspectFit"
              />
              <text class="group-title">{{ groupItem.name }}</text>
            </view>
          </template>
          <view
            class="inspectTaskTemp-item"
            v-for="typeItem in groupItem.deviceTypeList"
            :key="typeItem.id"
          >
            <view class="type fc">
              <image
                class="type-icon"
                :src="IMG_BASE_URL + '/order/typeIcon.png'"
                mode="aspectFit"
              />
              <text class="type-title">{{ typeItem.name }}</text>
            </view>
            <view v-for="contItem in typeItem.contentList" :key="contItem.id">
              <text class="contItem-title">{{ contItem.contentNo }}、{{ contItem.name }}</text>
              <view class="referenceStandards">
                参考标准：{{ contItem.referenceStandards || '--' }}
              </view>
            </view>
          </view>
        </uv-collapse-item>
      </uv-collapse>
    </view>
    <!-- <view class="bottomBtn fcc" @click="goBack">
      <text>返回</text>
    </view> -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

defineOptions({
  name: 'inspectTaskTemp',
})

// 响应式数据
const activeNames = ref<string[]>([])
const deviceGroupList = ref<any[]>([]) // 模板列表

// 路由参数
let templateId = ''
let taskOrderNo = ''

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 获取巡检任务模板列表
const getInspectionTaskTemplate = async () => {
  try {
    uni.showLoading({
      title: '模板获取中...',
      mask: true,
    })

    let url = ''
    let params = {}

    if (taskOrderNo) {
      url = '/drsp_elf/inspect/order/template'
      params = { taskOrderNo }
    } else {
      url = '/drsp_elf/maintain/template/inventory/info'
      params = { templateId }
    }

    const { data } = await httpGet(url, params)
    activeNames.value = []
    const deviceGroupListData = data.deviceGroupList || []
    deviceGroupListData.forEach((v: any) => {
      activeNames.value.push(v.id)
    })
    deviceGroupList.value = deviceListHandel(deviceGroupListData)
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('获取模板失败:', error)
  }
}

// 处理模板list
const deviceListHandel = (array: any[]) => {
  array.forEach((groupItem) => {
    if (groupItem.deviceTypeList.length === 0) {
      groupItem.deviceTypeList.push({
        contentList: [],
        id: '',
        name: '--',
      })
    }
  })
  return array
}

// 页面加载时获取路由参数
onLoad((options) => {
  templateId = options?.templateId || ''
  taskOrderNo = options?.taskOrderNo || ''
})

// 页面挂载后获取数据
onMounted(() => {
  getInspectionTaskTemplate()
})
</script>
<style lang="scss" scoped>
.inspectTaskTemp {
  padding-top: 40rpx;
  padding-bottom: 120rpx;

  .group {
    .group-icon {
      width: 24rpx;
      height: 24rpx;
      margin-right: 22rpx;
    }

    .group-title {
      height: 48rpx;
      font-size: 30rpx;
      font-family: PingFangSC-Bold;
      color: #222222;
      line-height: 48rpx;
    }
  }

  :deep(.uv-collapse-item) {
    margin: 0 32rpx 32rpx;
    overflow: hidden;
    border-radius: 16rpx;
    background-color: #fff;
  }

  :deep(.uv-collapse-item__content) {
    padding-top: 0;
  }

  .type {
    height: 42rpx;
    font-family: PingFangSC-Medium;
    font-size: 30rpx;
    color: #333333;
    line-height: 42rpx;
    position: relative;
    padding-top: 30rpx;

    .type-icon {
      width: 20rpx;
      height: 20rpx;
      margin-right: 14rpx;
    }

    .type-title {
      font-family: PingFangSC-Bold;
      font-size: 30rpx;
      color: #222222;
    }
  }

  .contItem-title {
    font-size: 26rpx;
    color: #333333;
    line-height: 36rpx;
    text-align: left;
    margin-top: 24rpx;
    display: block;
  }

  .referenceStandards {
    width: 100%;
    box-sizing: border-box;
    padding: 26rpx;
    margin-top: 8rpx;
    background-color: #f5f9fc;
    border-radius: 8rpx;
  }
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  background-color: #007aff;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}
</style>
