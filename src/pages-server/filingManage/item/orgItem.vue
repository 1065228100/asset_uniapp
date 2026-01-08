<template>
  <view class="org-item-container" @click="onOrgClick">
    <view class="org-item-title">机构网点</view>
    <view class="org-item-name">{{ orgName }}</view>
    <image
      class="right-arrow-icon"
      v-if="!disabled"
      :src="rightArrowIcon"
      mode="aspectFit"
      :style="{ width: '24rpx', height: '24rpx' }"
    />
    <!-- 使用 AssetManageUniApp 中的 orgPicker 组件 -->
    <OrgPopup
      ref="orgPopupRef"
      :dataList="dataList"
      @onConfirm="onConfirm"
      @alertClose="handleAlertClose"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'
import { httpGet } from '@/utils/http'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'

// 定义 props
interface DataObj {
  orgName?: string
  [key: string]: any
}

const props = defineProps<{
  dataObj: DataObj
}>()

// 定义 emits
const emit = defineEmits<{
  orgChange: [obj: any]
}>()

// 响应式数据
const orgPopupRef = ref<any>(null)
const dataList = ref<any[]>([])
const disabled = ref(true)

// 图片路径处理
const rightArrowIcon = computed(() => `${IMG_BASE_URL}/arrow/right_arrow.png`)

// 计算属性
const orgName = computed(() => {
  return props.dataObj.orgName || ''
})

// 方法
const onOrgClick = () => {
  if (disabled.value) {
    return
  }
  // 使用ref来打开弹窗
  orgPopupRef.value?.open()
}

const handleAlertClose = () => {
  // 弹窗关闭时的处理，这里不需要额外操作
}

const getProviderChildTree = async () => {
  try {
    const res = await httpGet('/drsp_elf/provider/child_tree')
    if (res.code === 0) {
      const resObj = res.data || {}
      dataList.value = resObj.result || []
      if (dataList.value.length === 1) {
        const item = dataList.value[0]
        const children = item.children || []
        if (children.length === 0) {
          disabled.value = true
        } else {
          disabled.value = false
        }
      }
    } else {
      console.error('获取机构树数据失败', res.message)
      dataList.value = []
    }
  } catch (error) {
    console.error('获取机构树数据失败', error)
    dataList.value = []
  }
}

const onConfirm = (obj: any) => {
  emit('orgChange', obj)
}

// 生命周期
onMounted(() => {
  getProviderChildTree()
})
</script>

<style lang="scss" scoped>
.org-item-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: auto;
  flex-shrink: 0;
  padding: 16rpx 30rpx 16rpx 30rpx; // 8px 15px 8px 15px * 2 = 16rpx 30rpx 16rpx 30rpx
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 8rpx; // 4px * 2 = 8rpx
  align-items: center;
  min-height: 72rpx; // 36px * 2 = 72rpx

  .org-item-title {
    flex-shrink: 0;
    font-size: 28rpx; // 14px * 2 = 28rpx
    color: #999999;
  }

  .org-item-name {
    flex-grow: 1;
    text-align: right;
    font-size: 28rpx; // 14px * 2 = 28rpx
    font-family: PingFangSC-Medium;
    color: #333333;
  }

  .right-arrow-icon {
    margin-left: 20rpx; // 10px * 2 = 20rpx
    flex-shrink: 0;
    height: 24rpx; // 12px * 2 = 24rpx
    width: 24rpx; // 12px * 2 = 24rpx
  }
}
</style>
