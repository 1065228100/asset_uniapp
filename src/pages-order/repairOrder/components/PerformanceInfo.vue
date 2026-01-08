<!-- PerformanceInfo.vue -->
<template>
  <view class="performance">
    <view class="contentCard performanceCard" v-if="hasPerformance">
      <!-- 绩效信息折叠面板 -->
      <view class="collapse-item">
        <view class="collapse-header" @click="toggleCollapse">
          <view class="detail-title">
            工单绩效预估
            <view class="totalScore">
              {{ totalScore }}
              <text style="font-size: 18rpx">分</text>
            </view>
          </view>
          <view class="collapse-arrow" :class="{ 'collapse-arrow-active': isCollapsed }">
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="!isCollapsed">
          <!-- 量化信息 -->
          <view class="quantify-section">
            <!-- 量化绩效部分 -->
            <view class="section-block" v-if="hasQuantitativePerformance">
              <view class="section-header" @click="toggleQuantify('quantify')">
                <view class="header-left">
                  <view class="arrow-icon" :class="{ 'arrow-down': showQuantify }"></view>
                  <text class="title">量化绩效</text>
                </view>
                <view class="header-right">
                  <text class="score">{{ quantifiedTotal }}分</text>
                </view>
              </view>
              <view class="collapse-item" v-show="showQuantify">
                <view class="collapse-content">
                  <view class="cell-item" @click="showMyInventoryFn(false)">
                    <text class="cell-title">添加</text>
                    <view class="cell-value">
                      <view class="i-carbon-chevron-right cell-arrow"></view>
                    </view>
                  </view>

                  <view
                    class="performance"
                    v-if="quantitativePerformanceContents && quantitativePerformanceContents.length"
                  >
                    <view
                      class="performance-item fbc"
                      v-for="(item, index) in quantitativePerformanceContents"
                      :key="item.typeId"
                    >
                      <text class="performance-title row-1">{{ item.typeName }}</text>
                      <!--  旧分-->
                      <text class="performance-score row-1" v-if="item.providerScore">
                        {{ roundToThree(item.providerScore / item.scale) }}
                        <text>分</text>
                      </text>
                      <!--  新分-->
                      <text class="performance-score row-1" v-else>
                        {{ roundToThree(item.score / item.scale) }}
                        <text>分</text>
                      </text>
                      <view class="performance-unit fec">
                        <uv-number-box
                          v-model="item.typeCount"
                          :min="1"
                          :max="999999999"
                          @blur="typeCountChange(item, index)"
                          @minus="typeCountChange(item, index, 'minus')"
                          @plus="typeCountChange(item, index, 'plus')"
                        />
                      </view>
                    </view>
                  </view>
                  <uv-empty v-else :text="`暂无量化绩效内容`" />
                </view>
              </view>
            </view>
            <!-- 非量化绩效部分 -->
            <view class="section-block">
              <view class="section-header" @click="toggleQuantify('nonQuantify')">
                <view class="header-left">
                  <view class="arrow-icon" :class="{ 'arrow-down': showNonQuantify }"></view>
                  <text class="title">非量化绩效</text>
                </view>
                <view class="header-right">
                  <text class="score">{{ nonQuantifiedTotal }}分</text>
                </view>
              </view>
              <view class="section-content" v-show="showNonQuantify">
                <view class="cell-item" @click="workSelectRef?.init(performanceIds)">
                  <text class="cell-title">添加</text>
                  <view class="i-carbon-chevron-right cell-arrow"></view>
                </view>
                <view class="performance" v-if="performanceContents && performanceContents.length">
                  <view
                    class="performance-item fbc"
                    v-for="(item, index) in performanceContents"
                    :key="item.typeId"
                  >
                    <text class="performance-title row-1">{{ item.typeName }}</text>
                    <!--  旧分-->
                    <text class="performance-score row-1" v-if="item.providerScore">
                      {{ roundToThree(item.providerScore / item.scale) }}
                      <text>分</text>
                    </text>
                    <!--  新分-->
                    <text class="performance-score row-1" v-else>
                      {{ roundToThree(item.score / item.scale) }}
                      <text>分</text>
                    </text>
                    <view class="performance-unit fec">
                      <uv-number-box
                        v-model="item.typeCount"
                        :min="1"
                        :max="item.type === 1 ? 1 : 999999999"
                        @blur="typeCountChange(item, index)"
                        @minus="typeCountChange(item, index, 'minus')"
                        @plus="typeCountChange(item, index, 'plus')"
                      />
                    </view>
                  </view>
                </view>
                <uv-empty v-else :text="`暂无非量化绩效内容`" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <!-- 工作内容选择弹窗 -->
    <ContentDialog
      v-model="performanceIds"
      title="工作内容"
      :list="performanceTypeList"
      ref="workSelectRef"
      key="workSelect"
      @change="performanceIdsChange"
      :orderType="orderType"
    ></ContentDialog>

    <!-- 添加库存器材弹窗 -->
    <AddTabsEquipmentDialog
      @resultChange="equipmentIdsChange"
      :showPop="showPop"
      :selectedProducts="quantitativePerformanceContents"
      :cooperateDataFlag="false"
      @update:showPop="showPop = $event"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, defineProps, defineEmits, defineExpose, onMounted } from 'vue'
import ContentDialog from '@/pages-order/components/addPerformance/contentDialog.vue'
import { httpGet, httpPost } from '@/utils/http'
import AddTabsEquipmentDialog from '@/pages-order/components/addEquipments/AddTabsEquipmentDialog.vue'

// 定义组件名称
defineOptions({
  name: 'PerformanceInfo',
})

// 定义 props
const props = defineProps({
  orderType: {
    type: [String, Number],
    default: '',
  },
  // 是否存在绩效
  hasPerformance: {
    default: () => false,
  },
  // 是否存在量化绩效
  hasQuantitativePerformance: {
    default: () => false,
  },
  //   // 工作内容
  //   performanceContents: {
  //     type: Array,
  //     default: () => [],
  //   },
  //   量化绩效内容
  // quantitativePerformanceContents: {
  //   type: Array,
  //   default: () => [],
  // },
})

// 定义 emits
const emit = defineEmits([
  'changePerformanceContents', // 非量化绩效改变
  'changeQuantitativePerformanceContents', // 量化绩效改变
  'update:performanceContents',
  'update:performanceIds',
  //   'update:nonQuantifiedTotal',
  'update:quantifiedTotal',
  'update:quantifiedData',
  'performanceIdsChange', // 通知父组件ID变化
  'typeCountChange', // 通知父组件数量变化
])

// 响应式数据
const isCollapsed = ref(false) // 折叠状态
const showQuantify = ref(false)
const showNonQuantify = ref(false)
const workSelectRef = ref()
const performanceTypeList = ref([]) // 工作内容
const performanceContents = ref([]) // 选中的工资内容
const quantitativePerformanceContents = ref([]) // 选中的量化绩效内容

const performanceIds = ref([])
const showPop = ref(false)

// // 计算属性
const totalScore = computed(() => {
  // 从 props 获取，或本地计算 (如果需要)
  return turnToRightNumber(nonQuantifiedTotal.value + quantifiedTotal.value)
})

// 非量化绩效
const nonQuantifiedTotal = computed(() => {
  if (performanceContents.value.length === 0) return 0
  const sum = performanceContents.value.reduce(
    (total, item) => total + (item.typeCount * item.score) / item.scale,
    0,
  )
  return turnToRightNumber(sum)
})
// 量化绩效
const quantifiedTotal = computed(() => {
  if (quantitativePerformanceContents.value.length === 0) return 0
  const sum = quantitativePerformanceContents.value.reduce(
    // (total, item) => total + (item.typeCount * item.score) / item.scale,
    (total, item) => total + turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)),
    0,
  )
  return turnToRightNumber(sum)
})

// 显示库存器材选择弹窗
const showMyInventoryFn = (cooperateFlag: boolean) => {
  showPop.value = true
}
// 生命周期
onMounted(() => {
  getPerformanceTypeList()
})
// 获取工作内容内容列表
const getPerformanceTypeList = async () => {
  const { data } = await httpPost('/drsp_elf/performance/type/list', {
    orderType: props.orderType || null,
  })
  data.result.forEach((item: any) => {
    item.label = item.name
    item.typeName = item.name
    item.key = item.id
    item.typeId = item.id
    // item.isSelect = true
    item.typeCount = 1
    // item.calcScore = 0
  })

  performanceTypeList.value = data.result
  getPerformanceOrderDefaultDoorFee()
}
// 获取上门费
const getPerformanceOrderDefaultDoorFee = async () => {
  const { data } = await httpPost('/drsp_elf/performance/order/default_door_fee', {})

  performanceTypeList.value.unshift({
    ...data,
    typeCount: 1,
    label: data.name,
    typeName: data.typeName,
    key: data.id,
    typeId: data.typeId,
    type: 1,
  })
}

// 库存器材选择变化
const equipmentIdsChange = (result: any[]) => {
  // 创建一个 Map 来存储当前的量化绩效内容，以 equipmentTypeId 为键
  const currentQuantitativeMap = new Map()
  quantitativePerformanceContents.value.forEach((item) => {
    currentQuantitativeMap.set(item.equipmentTypeId, item)
  })

  // 创建一个新的数组来存储更新后的量化绩效内容
  const updatedQuantitativePerformanceContents = result.map((item) => {
    // 检查该项是否已存在于当前列表中
    const existingItem = currentQuantitativeMap.get(item.equipmentTypeId)

    if (existingItem) {
      // 如果已存在，保留原始信息（包括可能已修改的数量）
      return { ...existingItem }
    } else {
      // 如果是新增项，则使用默认值
      return {
        ...item,
        ...item.performanceInfo,
        typeCount: 1,
      }
    }
  })

  // 更新量化绩效内容
  quantitativePerformanceContents.value = updatedQuantitativePerformanceContents
}
// 工具方法
const turnToRightNumber = (x: any) => {
  if (isNaN(x)) return x
  return Math.round(+x * 100) / 100
}

const roundToThree = (num: number) => {
  return Math.round(num * 1000) / 1000
}

watch(
  () => performanceContents.value,
  (newVal) => {
    // 通知父组件更新 performanceContents
    emit('changePerformanceContents', newVal)
  },
  { deep: true }, // 深度监听，确保数组或对象内部变化也能被检测到
)
watch(
  () => quantitativePerformanceContents.value,
  (newVal) => {
    // 通知父组件更新 performanceContents
    emit('changeQuantitativePerformanceContents', newVal)
  },
  { deep: true }, // 深度监听，确保数组或对象内部变化也能被检测到
)

// 方法
const toggleQuantify = (type: string) => {
  if (type === 'quantify') {
    showQuantify.value = !showQuantify.value
  } else if (type === 'nonQuantify') {
    showNonQuantify.value = !showNonQuantify.value
  }
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 2.1 工作内容选择确定事件 - 修改版本
const performanceIdsChange = (newPerformanceIds: Array<any>) => {
  // 使用 Set 存储新的 performanceIds 以提高查找效率
  const newPerformanceIdsSet = new Set(newPerformanceIds)

  // 过滤出保留在新选择中的项目（即删除不在新选择中的项目）
  performanceContents.value = performanceContents.value.filter((item: any) =>
    newPerformanceIdsSet.has(item.id),
  )

  // 添加新增的项目（不存在于当前列表中的项目）
  const existingIds = new Set(performanceContents.value.map((item: any) => item.id))
  const newlyAddedItems = performanceTypeList.value.filter(
    (item: any) => newPerformanceIdsSet.has(item.id) && !existingIds.has(item.id),
  )

  // 合并现有项目和新增项目
  performanceContents.value = [...performanceContents.value, ...newlyAddedItems]

  console.log('工作内容选择确定事件 - 处理新增和删除', performanceContents.value)
}

// 3.1 工作内容内容数量改变
const typeCountChange = (item: any, index: number, type?: string) => {
  const typeCount = item.typeCount
  if (type === 'minus') item.typeCount = typeCount - 1
  if (type === 'plus') item.typeCount = typeCount + 1
}
// 清除工作内容内容和量化绩效内容
const cleatPerformance = () => {
  performanceIds.value = []
  performanceContents.value = []
  quantitativePerformanceContents.value = []
}
// 暴露方法给父组件 (如果需要)
defineExpose({
  // 可以暴露 workSelectRef 或其他需要的方法
  workSelectRef,
  cleatPerformance,
  // 可能需要暴露计算总分的方法，如果父组件不处理
  // calcScore,
})
</script>

<style lang="scss" scoped>
/* --- 原始样式保留 --- */
.performance {
  .contentCard {
    padding: 0;

    background: #fff;
    border-radius: 20rpx;
    border: 1px solid #fff;
    background: #fff;
  }
  // 自定义折叠面板样式
  .collapse-item {
    background: #fff;
    border-bottom: 1rpx solid #ebedf0;
    &:last-child {
      border-bottom: none;
    }
  }
  .collapse-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0;
    background: #fff;
    cursor: pointer;
    position: relative;
  }
  .collapse-arrow {
    position: absolute;
    right: 32rpx;
    top: 50%;
    transform: translateY(-50%) rotate(-90deg);
    transition: transform 0.3s ease;
    font-size: 24rpx;
    color: #969799;
    &.collapse-arrow-active {
      transform: translateY(-50%) rotate(0deg);
    }
  }
  .collapse-content {
    background: #fff;
    overflow: hidden;
  }
  .detail-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    font-family: PingFangSC-Bold;
    position: relative;
    font-size: 32rpx;
    color: #000000;
    padding: 20rpx;
    margin: 0 32rpx;
    flex: 1;
    border-bottom: 1rpx solid #e5e5e5;
    .totalScore {
      // position: absolute;
      // right: 0px;
      // top: 4%;
      text-align: center;
      font-size: 26rpx;
      padding: 20rpx;
      border-radius: 15rpx;
      color: #fff;
      background-color: #366dfd;
      margin-right: 20rpx;
    }
    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #366dfd;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }
  .cell-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 32rpx;
    background-color: #fff;
    border-bottom: 1rpx solid #ebedf0;
    .cell-title {
      font-size: 28rpx;
      color: #333;
    }
    .cell-arrow {
      font-size: 24rpx;
      color: #969799;
    }
  }
  .performance {
    padding-bottom: 20rpx;
    .performance-item {
      background-color: #f9fafe;
      border-radius: 8rpx;
      padding: 32rpx 32rpx 20rpx;
      line-height: 40rpx;
      margin: 20rpx 20rpx 0;
      font-size: 50rpx;
      position: relative;
      .performance-title {
        font-size: 26rpx;
        font-weight: 400;
        color: #333333;
        width: 240rpx;
        .performance-userName {
          font-size: 32rpx;
          color: #333333;
          line-height: 44rpx;
        }
        .performance-phone {
          padding-top: 10rpx;
          font-size: 24rpx;
          color: #666666;
          line-height: 34rpx;
        }
      }
      .performance-score {
        margin-right: 20rpx;
        width: 165rpx;
        color: #366dfd;
        font-size: 40rpx;
        text-align: right;
        text {
          font-size: 22rpx;
        }
      }
      .performance-unit {
        // width: 210rpx;
        font-size: 26rpx;
        font-weight: 400;
        color: #333333;
      }
    }
    .performance-confirm {
      font-size: 24rpx;
      padding: 0 12rpx;
      color: #fff;
      border-radius: 4rpx;
      margin-left: 10rpx;
    }
  }
}
.quantify-section {
  .section-block {
    background: #fff;
    border-radius: 12rpx;
    // margin-bottom: 18rpx;
    margin: 20rpx;
    // 渐变背景
    background: linear-gradient(to bottom, #f9fafe, #f9fafe);
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30rpx;
      cursor: pointer;
      .header-left {
        font-size: 24rpx;
        display: flex;
        align-items: center;
        .arrow-icon {
          width: 24rpx;
          height: 24rpx;
          margin-right: 12rpx;
          position: relative;
          transition: transform 0.3s;
          &::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 9rpx;
            height: 9rpx;
            border-right: 3rpx solid #666;
            border-bottom: 3rpx solid #666;
            transform: translate(-75%, -50%) rotate(-45deg);
          }
          &.arrow-down {
            transform: rotate(90deg);
          }
        }
        .title {
          font-size: 26rpx;
          color: #333;
          font-weight: 500;
        }
      }
      .header-right {
        text-align: center;
        font-size: 24rpx;
        padding: 10rpx;
        border-radius: 15rpx;
        color: #fff;
        border: 1rpx solid #366dfd;
        margin-right: 52.5rpx;
        .score {
          font-size: 24rpx;
          font-weight: 500;
          color: #366dfd;
        }
      }
    }
    .section-content {
      border-top: 1rpx solid #f5f5f5;
      .quantify-list {
        .quantify-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18rpx;
          border-bottom: 1rpx solid #f5f5f5;
          background-color: #fff;
          &:last-child {
            border-bottom: none;
          }
          .item-name {
            flex: 1;
            font-size: 22rpx;
            color: #333;
          }
          .item-count {
            width: 90rpx;
            text-align: center;
            font-size: 22rpx;
            color: #666;
          }
          .item-score {
            width: 120rpx;
            text-align: right;
            font-size: 22rpx;
            color: #366dfd;
          }
        }
      }
    }
  }
}
/* 工具类样式 */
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
.row-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.equipment-item {
  padding: 24rpx;
  border-bottom: 1px solid #f0f0f0;
  background: #fff;

  &:last-child {
    border-bottom: none;
  }

  .equipment-name {
    font-size: 28rpx;
    color: #333;
    font-weight: 500;
    margin-bottom: 16rpx;
    position: relative;

    .equipment-edit {
      width: 32rpx;
      height: 32rpx;
      margin-left: 16rpx;
    }

    .notes {
      font-size: 24rpx;
      color: #666;
      margin-left: 8rpx;
    }
  }

  .equipment-brand {
    font-size: 24rpx;
    color: #666;
    margin-bottom: 8rpx;

    text {
      color: #333;
    }
  }

  .stepperBox {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    position: relative;

    .delete-icon {
      position: absolute;
      top: -60rpx;
      right: -8rpx;
      width: 48rpx;
      height: 48rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ff4757;
      border-radius: 50%;
      z-index: 2;

      .delete-icon-inner {
        font-size: 24rpx;
        color: #fff;
      }
    }

    .stock-info {
      font-size: 20rpx;
      color: #999;
      margin-top: 8rpx;
    }
  }

  .checkboxBox {
    margin-top: 16rpx;
    font-size: 24rpx;
    color: #666;

    text {
      margin-right: 16rpx;
    }
  }
}

.no-data {
  padding: 60rpx 0;
  text-align: center;
  color: #999999;
  font-size: 28rpx;
}
</style>
