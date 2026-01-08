<template>
  <view
    class="inventory-overview-section rounded-[12rpx] overflow-hidden shadow-sm my-[24rpx] mx-[24rpx]"
  >
    <view
      class="overview-header px-[24rpx] bg-white flex justify-between items-center"
      @click="toggleContent"
    >
      <view class="overview-title text-[32rpx] font-semibold text-[#1e293b] flex items-center">
        <view class="w-[8rpx] h-[32rpx] bg-[#4080ff] rounded-[4rpx] mr-[16rpx]"></view>
        库存概览
      </view>
      <view class="total-count text-[28rpx] text-[#64748b] flex items-center">
        <view v-if="totalInventory">
          总库存:
          <text class="text-[#4080ff] font-medium mr-[12rpx]">{{ totalInventory }}</text>
        </view>
        <view class="arrow-icon transition-transform duration-300" :class="arrowIconClass">
          <view class="i-carbon-chevron-down text-[#64748b] h-[46rpx] w-[46rpx]"></view>
        </view>
      </view>
    </view>

    <view
      class="overview-content bg-white transition-all duration-300 overflow-hidden pb-[24rpx]"
      :class="contentAreaClass"
      :style="contentStyle"
    >
      <view
        class="warehouse-list flex flex-wrap"
        v-if="inventoryOverview && inventoryOverview.length > 0"
      >
        <view
          v-for="(item, index) in inventoryOverview"
          :key="index"
          class="warehouse-item flex flex-col items-center justify-center w-[20%] mb-[24rpx]"
        >
          <view
            class="warehouse-icon flex items-center justify-center w-[60rpx] h-[60rpx] mb-[12rpx]"
            :class="[item.iconClass, 'text-[#fff] bg-[#4080ff]']"
          ></view>
          <view class="warehouse-name text-[24rpx] text-[#64748b] mb-[4rpx] text-center">
            {{ item.warehouse }}
          </view>
          <view class="warehouse-count text-[28rpx] font-medium text-[#1e293b]">
            {{ item.count }}
          </view>
        </view>
      </view>
      <uv-empty v-else mode="data"></uv-empty>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'
import { isEmpty } from '@/utils/validate'

// 库存概览数据类型
interface WarehouseInventory {
  warehouse: string
  count: number
  iconClass: string
}

// 接口返回的数据类型
// interface InventoryResponse {
//   code: number
//   data: {
//     installationNum?: number
//     repairNum?: number
//     scrapNum?: number
//     stashNum?: number
//     totalNum?: number
//     unInstallationNum?: number
//   }
//   msg?: string
//   success: boolean
// }

// 组件属性定义
const props = defineProps({
  // 是否自动加载数据，默认为true
  // autoLoad: {
  //   type: Boolean,
  //   default: true,
  // },
  // 默认是否展开
  defaultExpanded: {
    type: Boolean,
    default: true,
  },
})

// 组件事件
const emit = defineEmits(['loaded', 'error', 'toggle'])

// 控制内容区域展开/折叠状态
const isExpanded = ref(props.defaultExpanded)
const contentHeight = ref('auto')
const contentStyle = computed(() => {
  return isExpanded.value ? { height: contentHeight.value } : { height: '0px', padding: '0px' }
})

// 计算属性：箭头图标的class
const arrowIconClass = computed(() => {
  return isExpanded.value ? '' : 'rotate-180'
})

// 计算属性：内容区域的class
const contentAreaClass = computed(() => {
  return isExpanded.value ? 'pt-[24rpx]' : 'h-0 p-0'
})

// 切换折叠/展开状态
const toggleContent = () => {
  isExpanded.value = !isExpanded.value
  //   emit('toggle', isExpanded.value)
}

// 库存概览数据
const inventoryOverview = ref<WarehouseInventory[]>([])

// // 获取库房图标样式
// const getWarehouseIconClass = (warehouse: string): string => {
//   const found = inventoryOverview.value.find((item) => item.warehouse === warehouse)
//   return found ? found.iconClass : 'i-carbon-cube'
// }

// 计算库存总数
const totalInventory = ref(0)

// 加载库存概览数据
const loadInventoryOverview = async () => {
  try {
    // 在函数内部获取用户信息
    const userStore = useUserStore()
    const storeUserInfo = computed(() => userStore.userInfo)

    console.log('storeUserInfo', storeUserInfo.value)

    // 调用API获取库存概览数据
    const res = await httpPost('/drsp_asset/device/statistics/provider/inventory', {
      tenantId: storeUserInfo.value.tenantId,
    })

    if (res.code === 0 && res.data) {
      // 处理返回数据并设置图标
      const data: any = res.data

      // 根据接口返回的数据重新构建库存概览数据
      const overviewData: WarehouseInventory[] = [
        {
          warehouse: '工程师暂存库',
          count: isEmpty(data?.stashNum) ? '--' : data.stashNum,
          iconClass: 'i-carbon-box',
        },
        {
          warehouse: '新设备库',
          count: isEmpty(data?.newNum) ? '--' : data.newNum,
          iconClass: 'i-carbon-location-current',
        },
        {
          warehouse: '维修库',
          count: isEmpty(data?.repairNum) ? '--' : data.repairNum,
          iconClass: 'i-carbon-tool-kit',
        },
        {
          warehouse: '报废库',
          count: isEmpty(data?.scrapNum) ? '--' : data.scrapNum,
          iconClass: 'i-carbon-trash-can',
        },
        {
          warehouse: '旧设备库',
          count: isEmpty(data?.oldNum) ? '--' : data.oldNum,
          iconClass: 'i-carbon-list-checked',
        },
        {
          warehouse: '现场安装设备',
          count: isEmpty(data?.inventoryNum) ? '--' : data.inventoryNum,
          iconClass: 'i-carbon-3d-curve-auto-colon',
        },
      ]

      inventoryOverview.value = overviewData
      totalInventory.value = isEmpty(data?.totalNum) ? '--' : data.totalNum

      // 触发加载完成事件
      emit('loaded', data)
    } else {
      // 处理错误情况
      console.error('获取库存概览失败', res.msg)
      emit('error', res.msg)

      // 显示错误提示
      uni.showToast({
        title: res.msg || '库存概览加载失败',
        icon: 'none',
        duration: 2000,
      })
    }
  } catch (error) {
    console.error('获取库存概览失败', error)
    // 发出错误事件
    emit('error', error)

    // 显示错误提示
    uni.showToast({
      title: '库存概览加载失败，请重试',
      icon: 'none',
      duration: 2000,
    })
  }
}

// 暴露组件方法供父组件调用
defineExpose({
  loadInventoryOverview,
  // getWarehouseIconClass,
  toggleContent,
  isExpanded,
})

// 组件挂载时自动加载数据
onLoad(() => {
  // if (props.autoLoad) {
  loadInventoryOverview()
  // }
})
</script>

<style lang="scss" scoped>
.inventory-overview-section {
  flex-shrink: 0;
  transition: all 0.3s ease;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.overview-header {
  flex-shrink: 0;
  min-height: 88rpx;
  cursor: pointer;
  user-select: none;
  position: relative;
  border-bottom: 1px solid #e5e5e5;
}

.overview-header:hover {
  background-color: #f8fafc;
}

.arrow-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.overview-content {
  transition: all 0.3s ease-in-out;
}

.warehouse-item {
  transition: all 0.2s ease;
}

.warehouse-item:active {
  transform: scale(0.95);
}

.warehouse-icon {
  transition: all 0.2s ease;
  box-shadow: 0 4rpx 6rpx rgba(0, 0, 0, 0.1);
}

.warehouse-name {
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}

// 在小屏幕上调整库房项宽度
.warehouse-item {
  width: 25%;
}

/* 微信小程序使用rpx单位已经实现响应式，无需媒体查询 */
</style>
