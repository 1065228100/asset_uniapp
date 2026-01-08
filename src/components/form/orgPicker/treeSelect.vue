<template>
  <view class="tree-select">
    <view class="flex flex-center justify-between align-center">
      <view class="left flex flex-center items-center" @click="onClickSelectName">
        <image :src="siteNameIcon" alt="" />
        <view class="site-name">{{ siteName }}</view>
        <view class="triangle"></view>
      </view>
      <view class="flex items-center" v-if="isShowIncludeChildAll">
        <text class="text-[32rpx] text-[#585b58] mr-[16rpx] label-text">包含辖内</text>
        <uv-switch v-model="includeChildAll" size="40rpx" @change="onChange" />
      </view>
    </view>
    <orgPopup
      :show="isShowPopup"
      :dataList="treeData"
      :org-id="selectOrgId"
      @onConfirm="onSelectOrg"
      @alertClose="isShowPopup = false"
    />
    <!-- @update:show="isShowPopup = $event" -->
    <!-- -->
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
import orgPopup from './components/orgPopup.vue'
import { getProviderChildTree } from '@/service/app/store'
import get from 'lodash/get'
import { Icons } from '@/utils/iconGroups'

// Props 定义
const props = defineProps({
  data: {
    type: Array as () => any[],
    default: () => [],
  },
  isShowIncludeChildAll: {
    type: Boolean,
    default: true,
  },
})

// Emits 定义
const emit = defineEmits(['onChange', 'onSelectOrg'])
const siteNameIcon = Icons.orderIcons.siteName

// 响应式状态
const siteName = ref<string>('') // 选择的名称
const selectOrgId = ref<string>('') // 选中的组织id
const includeChildAll = ref<boolean>(true) // 包含辖内默认true
const treeData = ref<any[]>([]) // 树选择树的数据
const isShowPopup = ref<boolean>(false) // 是否显示tree的popup

// 监听props变化
watch(
  () => props.data,
  (newVal) => {
    if (Array.isArray(treeData.value) && get(newVal, 'length')) {
      treeData.value = newVal
      siteName.value = get(treeData.value, '[0].name') || '--'
      selectOrgId.value = get(treeData.value, '[0].id') || '--'
      emit('onSelectOrg', get(treeData.value, '[0]'))
      return
    }
    getTreeData()
  },
  { immediate: true },
)

// 监听包含辖内状态
watch(
  () => props.isShowIncludeChildAll,
  (val) => {
    includeChildAll.value = val
  },
  { immediate: true },
)

/**
 * 点击选择名字
 */
function onClickSelectName(): void {
  isShowPopup.value = true
}

/**
 * 点击切换 包含辖内
 */
function onChange(): void {
  emit('onChange', includeChildAll.value)
}

/**
 * 选择组织
 */
function onSelectOrg(data: any): void {
  selectOrgId.value = data.id
  siteName.value = data.name
  emit('onSelectOrg', data)
}

/**
 * 获取选择树的数据
 */
async function getTreeData(): Promise<void> {
  try {
    const { data } = await getProviderChildTree({})
    const resObj = data || {}
    treeData.value = resObj.result || []
    siteName.value = get(treeData.value, '[0].name') || '--'
    selectOrgId.value = get(treeData.value, '[0].id') || '--'
    if (treeData.value.length > 0) {
      emit('onSelectOrg', treeData.value[0])
    }
  } catch (e) {
    console.error(e)
  }
}
</script>

<style scoped lang="scss">
.tree-select {
  padding: 16rpx 24rpx;
  background-color: #fff;
  .left {
    image {
      width: 54rpx;
      height: 54rpx;
      margin-right: 16rpx;
    }
    span {
      vertical-align: bottom;
    }
    .site-name {
      font-family: PingFang-Bold;
      font-size: 32rpx;
      font-weight: 600;
      color: #000000;
    }
    .triangle {
      position: relative;
      width: 0;
      height: 0;
    }

    .triangle::before {
      position: absolute;
      top: -4rpx;
      left: 6rpx;
      content: '';
      border-top: 12rpx solid #666; /* 黑色实心 */
      border-right: 12rpx solid transparent;
      /* 倒三角形的尺寸 */
      border-left: 12rpx solid transparent;
    }
  }
}
</style>
