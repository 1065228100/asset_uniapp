<!--
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-07-20 10:35:52
 * @LastEditors: JPF 1065228100@qq.com
 * @LastEditTime: 2024-11-14 08:54:37
-->
<template>
  <view class="performance">
    <view class="contentCard performanceCard" v-if="hasPerformance">
      <!-- 绩效信息折叠面板 -->
      <view class="collapse-item">
        <view class="collapse-header" @click="toggleCollapse('performance')">
          <view class="detail-title">
            绩效信息
            <view class="totalScore">
              {{ totalScore }}
              <text style="font-size: 18rpx">分</text>
            </view>
          </view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('1') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('1')">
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
              <view class="section-content" v-show="showQuantify">
                <view class="quantify-list">
                  <view class="quantify-item" v-for="item in quantifiedData" :key="item.id">
                    <view class="item-name row-1">{{ item.typeName }}</view>
                    <view class="item-count">{{ item.typeCount }}</view>
                    <view class="item-score">
                      {{ turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)) }}分
                    </view>
                  </view>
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
                <view class="cell-item" @click="workSelectRef?.init(params.performanceIds)">
                  <text class="cell-title">工作内容（多选）</text>
                  <view class="i-carbon-chevron-right cell-arrow"></view>
                </view>
                <view
                  class="performance"
                  v-if="params.performanceContents && params.performanceContents.length"
                >
                  <view
                    class="performance-item fbc"
                    v-for="(item, index) in params.performanceContents"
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
                        :min="0"
                        :max="item.type === 1 ? 1 : 999999999"
                        @blur="typeCountChange(item, index)"
                        @minus="typeCountChange(item, index, 'minus')"
                        @plus="typeCountChange(item, index, 'plus')"
                      />
                    </view>
                  </view>
                </view>
                <uv-empty v-else :text="`暂无工作内容`" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 绩效分配折叠面板 -->
      <view class="collapse-item">
        <view class="collapse-header" @click="toggleCollapse('allocation')">
          <view class="detail-title">绩效分配</view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('2') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('2')">
          <view class="cell-item hasRule" @click="workerSelectRef?.init(params.engineerIds)">
            <text class="cell-title">绩效分配（多选）</text>
            <view class="i-carbon-chevron-right cell-arrow"></view>
          </view>
          <view
            class="performance"
            v-if="params.performanceRecords && params.performanceRecords.length"
          >
            <view
              class="performance-item fbc"
              v-for="(item, index) in params.performanceRecords"
              :key="item.typeId"
            >
              <view class="performance-title row-1">
                <view class="fc">
                  <text class="performance-userName row-1">
                    {{ item.name || item.userName }}
                  </text>
                  <text
                    class="performance-confirm"
                    v-if="confirmObj(item.confirm)"
                    :style="{
                      'background-color': confirmObj(item.confirm).color,
                    }"
                  >
                    {{ confirmObj(item.confirm).text }}
                  </text>
                </view>
                <text class="performance-phone">{{ item.phone }}</text>
              </view>
              <text class="performance-score row-1">
                {{ turnToRightNumber(item.allocationScore) }}
                <text>分</text>
              </text>
              <view class="performance-unit fec">
                <uv-number-box
                  v-model="item.allocationRatio"
                  :min="0"
                  :max="100"
                  @blur="allocationRatioChange(item, index)"
                  @minus="allocationRatioChange(item, index, 'minus')"
                  @plus="allocationRatioChange(item, index, 'plus')"
                />
                %
              </view>
            </view>
          </view>
          <uv-empty v-else :text="`暂未分配绩效`" />
        </view>
      </view>
    </view>

    <ContentDialog
      v-model="params.performanceIds"
      title="工作内容"
      :list="performanceTypeList"
      ref="workSelectRef"
      key="workSelect"
      @change="performanceIdsChange"
      :orderType="orderType"
    ></ContentDialog>
    <!-- 绩效分配 -->
    <MultipleSelect
      v-model="params.engineerIds"
      title="工程师"
      :list="engineerList"
      ref="workerSelectRef"
      key="workerSelect"
      @change="engineerIdsChange"
    ></MultipleSelect>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, defineProps, defineEmits, defineExpose } from 'vue'
import MultipleSelect from '@/components/multipleSelect.vue'
import ContentDialog from './contentDialog.vue'
import { httpGet, httpPost } from '@/utils/http'

// 定义组件名称
defineOptions({
  name: 'performance',
})
// 2.5 计算绩效数
const turnToRightNumber = (x: any) => {
  if (isNaN(x)) return x
  return Math.round(+x * 100) / 100
}
// 工具方法
// 5.2.1 工具方法 - 四舍五入方法。平替toFixed(2)
const roundToTwo = (num: number) => {
  return Math.round(num * 100) / 100
}

const roundToThree = (num: number) => {
  return Math.round(num * 1000) / 1000
}
// 定义props
const props = defineProps({
  // ['orderType', 'equipmentList']
  orderType: {
    type: [String, Number],
    default: '',
  },
  equipmentList: {
    default: () => [],
  },
})

// 定义emits
const emit = defineEmits([])

// 响应式数据
const params = ref({
  performanceContents: [], // 绩效内容（工作内容内容）
  performanceRecords: [], // 绩效记录（工程师）
  // 记录id使用，无关提交
  performanceIds: [], // 已选的巡检内容id列表
  engineerIds: [], // 已选的工程师id列表
})

const performanceTypeList = ref([]) // 绩效信息列表
const engineerList = ref([]) // 工程师列表
// const totalScore = ref(0) // 绩效总分
const orderDetail = ref({}) // 工单详情
const activeNames = ref(['1', '2'])
const showQuantify = ref(false)
const showNonQuantify = ref(false)
const doorFeeList = ref([]) // 上门费列表
const hasDoorFeeFlag = ref(false)

// 组件引用
const workSelectRef = ref()
const workerSelectRef = ref()

// 计算属性
const totalScore = computed(() => {
  return turnToRightNumber(nonQuantifiedTotal.value + quantifiedTotal.value)
})

// 是否展示绩效信息
const hasPerformance = computed(() => {
  const { moduleConfig = [] } = orderDetail.value
  return moduleConfig && moduleConfig.includes('PERFORMANCE')
})

// 是否量化绩效
const hasQuantitativePerformance = computed(() => {
  const { moduleConfig = [] } = orderDetail.value
  return moduleConfig && moduleConfig.includes('QUANTITATIVE_PERFORMANCE')
})

// 量化绩效数据
const quantifiedData = computed(() => {
  if (!props.equipmentList || !props.equipmentList.length) return []
  let equipmentList = props.equipmentList.filter((item: any) => {
    if (item && item.performanceInfo) {
      return true
    }
    return false
  })
  equipmentList = equipmentList.map((item: any) => {
    return {
      // ...item
      ...item.performanceInfo,
      typeCount: item.installQuantity,
      // typeName: item.performanceInfo.typeName || item.name
    }
  })

  return equipmentList
})

// 量化绩效总分
const quantifiedTotal = computed(() => {
  if (!hasQuantitativePerformance.value) return 0 // 没有量化绩效
  // 获取所有量化绩效
  return turnToRightNumber(
    quantifiedData.value.reduce(
      (total: number, item: any) =>
        total + turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)),
      0,
    ),
  )
})

// 非量化绩效总分
const nonQuantifiedTotal = computed(() => {
  let totalScore = 0
  const performanceContents = [
    ...params.value.performanceContents,
    // ...params.value.otherPerformanceContents, // 外包绩效
    // ...quantifiedData.value, // 器材绩效
  ]
  performanceContents.forEach((v: any) => {
    // (基础绩效值 / 比例系数) * 数量
    const result = (v.score / v.scale) * v.typeCount
    v.calcScore = roundToTwo(isNaN(result) ? 0 : result)
  })
  totalScore = performanceContents.reduce((sumData: number, key: any) => {
    // key.providerScore
    if (key.providerScore) {
      const result = key.typeCount * (key.providerScore / key.scale)
      return sumData + turnToRightNumber(isNaN(result) ? 0 : result)
    }

    const result = (key.typeCount * key.score) / (key.scale || 1)
    return sumData + turnToRightNumber(isNaN(result) ? 0 : result)
  }, 0)
  return totalScore
})

// 5.2 工具方法 - 获取外层工作内容的总分值
const getTotalScore = () => {
  const quantifiedDataValue = hasQuantitativePerformance.value ? quantifiedData.value : []
  const performanceContents = [
    ...params.value.performanceContents,
    // ...params.value.otherPerformanceContents, // 外包绩效
    ...quantifiedDataValue, // 器材绩效
  ]
  performanceContents.forEach((v: any) => {
    // (基础绩效值 / 比例系数) * 数量
    const result = (v.score / v.scale) * v.typeCount
    v.calcScore = roundToTwo(isNaN(result) ? 0 : result)
  })
  // totalScore.value = performanceContents.reduce((sumData: number, key: any) => {
  //   // key.providerScore
  //   if (key.providerScore)
  //     return sumData + turnToRightNumber(key.typeCount * (key.providerScore / key.scale))

  //   return sumData + turnToRightNumber((key.typeCount * key.score) / (key.scale || 1))
  // }, 0)
  // totalScore.value = roundToTwo(totalScore.value)
}

// 5.1 工具方法 - 根据总分值计算每一项工程师占比对应的绩效分值
const calcScore = () => {
  const quantifiedDataValue = hasQuantitativePerformance.value ? quantifiedData.value : []
  const performanceRecords = params.value.performanceRecords
  const performanceContents = [
    ...params.value.performanceContents,
    // ...params.value.otherPerformanceContents, // 外包绩效
    ...quantifiedDataValue, // 器材绩效
  ]

  performanceContents.forEach((item: any) => {
    if (item.providerScore) {
      // 使用 providerScore 进行计算，保留两位小数
      item.finalScore = turnToRightNumber(item.typeCount * (item.providerScore / item.scale))
    } else {
      // 使用 score 进行计算，保留两位小数
      item.finalScore = turnToRightNumber((item.typeCount * item.score) / (item.scale || 1))
    }
    if (item.oldCalcScore) {
      item.finalScore = turnToRightNumber(item.finalScore - item.oldCalcScore)
    }
    // 绩效分配分，保留两位小数
    performanceRecords.forEach((ele: any) => {
      if ((item.dataType !== undefined ? item.dataType : item.type) === 0) {
        item.type = 0
      } else {
        item.type = 1
      }
    })
  })

  performanceRecords.forEach((item: any) => {
    item.settingScore = 0
    item.baseScore = 0
    item.allocationScore = turnToRightNumber((totalScore.value * item.allocationRatio) / 100)
    performanceContents.forEach((ele: any) => {
      if (ele.type === 0) {
        item.settingScore += turnToRightNumber((item.allocationRatio * ele.finalScore || 0) / 100)
      } else {
        item.baseScore += turnToRightNumber((item.allocationRatio * ele.finalScore || 0) / 100)
      }
    })
  })

  // 按 allocationRatio 分组，排除 allocationRatio 为 0 的项
  const groupedRecords = performanceRecords.reduce((acc: any, item: any) => {
    if (item.allocationRatio === 0) {
      return acc // 跳过 allocationRatio 为 0 的项
    }
    if (!acc[item.allocationRatio]) {
      acc[item.allocationRatio] = []
    }
    acc[item.allocationRatio].push(item)
    return acc
  }, {})

  // 获取所有分组
  const groupKeys = Object.keys(groupedRecords)

  if (groupKeys.length === 0) {
    console.warn('所有的 allocationRatio 都为 0，无法进行补差')
    return // 如果所有的 allocationRatio 都为 0，直接退出
  }

  // 设定总分，保留两位小数
  const settingScoreTotal = turnToRightNumber(
    performanceContents
      .filter((item: any) => item.type === 0)
      .reduce((acc: number, item: any) => acc + item.finalScore, 0),
  )

  // 基础总分，保留两位小数
  const baseScoreTotal = turnToRightNumber(
    performanceContents
      .filter((item: any) => item.type === 1)
      .reduce((acc: number, item: any) => acc + item.finalScore, 0),
  )

  // 当前的设定分和基础分总和，保留两位小数
  const currentSettingScore = turnToRightNumber(
    performanceRecords.reduce((acc: number, item: any) => acc + (item.settingScore || 0), 0),
  )
  const currentBaseScore = turnToRightNumber(
    performanceRecords.reduce((acc: number, item: any) => acc + (item.baseScore || 0), 0),
  )

  // 计算差值，保留两位小数
  const settingScoreDiff = turnToRightNumber(settingScoreTotal - currentSettingScore)
  const baseScoreDiff = turnToRightNumber(baseScoreTotal - currentBaseScore)

  // 检查 allocationRatio 的总和是否为 100%
  const totalAllocationRatio = performanceRecords.reduce(
    (acc: number, record: any) => acc + record.allocationRatio,
    0,
  )

  // 如果 allocationRatio 总和不等于 100，则不进行补差
  if (turnToRightNumber(totalAllocationRatio) !== 100) {
    console.warn('allocationRatio 总和不等于 100，无法进行补差')
    return
  }

  // 对 settingScore 的差值进行补差
  applyDifference(groupedRecords, groupKeys, settingScoreDiff, 'settingScore')

  // 对 baseScore 的差值进行补差
  applyDifference(groupedRecords, groupKeys, baseScoreDiff, 'baseScore')

  // 更新 performanceRecords
  performanceRecords.forEach((record: any) => {
    const baseScore = record.baseScore || 0
    const settingScore = record.settingScore || 0
    record.allocationScore = turnToRightNumber(baseScore + settingScore)
  })

  params.value.performanceRecords = JSON.parse(JSON.stringify(performanceRecords))
}

// 监听器
watch(
  quantifiedTotal,
  () => {
    getTotalScore()
    calcScore()
  },
  { immediate: true },
)

watch(
  totalScore,
  () => {
    getTotalScore()
    calcScore()
  },
  { immediate: true },
)
// 5.3 工具方法 - 数额补差（使其最后一项会补差1）
const distributePoints = (totalPoints: number, numPeople: number) => {
  const baseAllocation = Math.floor(totalPoints / numPeople)
  const remainingPoints = totalPoints % numPeople
  const allocations = []
  for (let i = 0; i < numPeople; i++) {
    let personAllocation = baseAllocation
    if (i === numPeople - 1) personAllocation += remainingPoints
    allocations.push(personAllocation)
  }
  return allocations
}

const confirmObj = (confirm: any) => {
  const confirmObjResult = { text: '', color: '' }
  if ((orderDetail.value as any).status !== 'READY_APPROVE') return false
  if (typeof confirm !== 'boolean') return false
  confirmObjResult.text = confirm ? '认可' : '不认可'
  confirmObjResult.color = confirm ? '#007bff' : '#f4a126'
  return confirmObjResult
}

const toggleQuantify = (type: string) => {
  if (type === 'quantify') {
    showQuantify.value = !showQuantify.value
  } else if (type === 'nonQuantify') {
    showNonQuantify.value = !showNonQuantify.value
  }
}

const toggleCollapse = (type: string) => {
  if (type === 'performance') {
    const index = activeNames.value.indexOf('1')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('1')
    }
  } else if (type === 'allocation') {
    const index = activeNames.value.indexOf('2')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('2')
    }
  }
}

// 外部初始化
const initParams = (data: any) => {
  try {
    orderDetail.value = data
    const { performance, engineerList: engineerListData } = data
    if (!performance) return false
    params.value.performanceRecords = performance.performanceRecords || []
    if (performance.performanceRecords.length) {
      params.value.performanceRecords.forEach((v: any) => {
        v.userNo = v.userNo || v.userId
      })
      params.value.engineerIds = performance.performanceRecords.map((i: any) => i.userId)
    } else {
      params.value.engineerIds = engineerListData.map((i: any) => i.userNo)
    }
    // //根据绩效内容是否为空，若有则填充
    params.value.performanceContents = performance.performanceContents || []
    if (performance.performanceContents.length) {
      params.value.performanceIds = performance.performanceContents.map((i: any) => i.typeId)
    }
    getPerformanceTypeList()

    getDoorFeeList()
  } catch (error) {}
}

// 1.3 获取工作内容内容列表
const getPerformanceTypeList = async () => {
  const { data } = await httpPost('/drsp_elf/performance/type/list', {
    orderType: props.orderType || null,
    providerId: (orderDetail.value as any).providerId || null, // 2.7.1新增服务站绩效占比
    // 针对巡检单和事项单需要一些特殊的标识符
    relationCode:
      Number(props.orderType) === 3 ? (orderDetail.value as any).childCustomerTypeCode : null,
    relationId: Number(props.orderType) === 4 ? (orderDetail.value as any).typeId : null,
    orderNo: (orderDetail.value as any).orderNo || null, // 通过订单号获取对应旧的工作内容
  })
  data.result.forEach((item: any) => {
    item.label = item.name
    item.typeName = item.name
    item.key = item.id
    item.typeId = item.id
    item.isSelect = true
    item.typeCount = 1
    item.calcScore = 0
  })
  if (params.value.performanceContents.length) {
    const recordsIds = data.result.map((v: any) => v.typeId)
    params.value.performanceContents.forEach((v: any) => {
      if (recordsIds.includes(v.typeId)) {
        v.isSelect = true
        params.value.performanceIds.push(v.typeId)
      }
    })
  } else {
    const { statusDesc } = orderDetail.value as any
    if (statusDesc === '待完工') {
      // 默认基础指标
      const baseList = data.result.filter((v: any) => v.type === 1)
      params.value.performanceIds = baseList.map((v: any) => v.typeId)
    }
  }
  performanceTypeList.value = data.result
  getShowPerformance()
  getEngineerList()
}

// 1.2 获取工程师列表
const getEngineerList = async () => {
  const { data } = await httpPost('/drsp_elf/order/engineer/list', {
    orderNo: (orderDetail.value as any).orderNo,
  })
  data.result.forEach((item: any) => {
    item.label = item.name
    item.key = item.userNo
    item.allocationRatio = 0
    item.allocationScore = 0
  })
  const engineerListData = data.result
  // 打上认可/不认可标签，用于删除人员重新选的时候保留标签展示
  engineerListData.forEach((engineer: any) => {
    const target = params.value.performanceRecords.find((e: any) => {
      return e?.userNo === engineer?.userNo
    })
    if (target) {
      engineer.confirm = target.confirm
    }
  })
  engineerList.value = engineerListData || []
  if (!(orderDetail.value as any).performance.performanceRecords.length) getShowEngineerList()
}

// 获取上门费
const getDoorFeeList = async () => {
  // 订单状态为待审核时，不获取上门费
  hasDoorFeeFlag.value = params.value.performanceContents?.find(
    (v: any) => v.typeName && v.typeName.includes('上门费'),
  )
  console.log('工作内容是否已经存在上门费', hasDoorFeeFlag.value)
  if (hasDoorFeeFlag.value) return
  if ((orderDetail.value as any).status === 'READY_APPROVE') return
  // 只有wx订单和巡检订单才需要上门费
  if (
    (orderDetail.value as any).orderNo.includes('WX') ||
    (orderDetail.value as any).orderNo.includes('XJ') ||
    (orderDetail.value as any).orderNo.includes('AI')
  ) {
    try {
      const { data } = await httpGet('/drsp_elf/performance/order/door_fee', {
        orderNo: (orderDetail.value as any).orderNo,
      })
      if (!data) return
      doorFeeList.value = data || []
      params.value.performanceContents.unshift({ ...doorFeeList.value, typeCount: 1 })
      hasDoorFeeFlag.value = true
      // totalScore.value += data.score
    } catch (error: any) {
      error.errMsg && uni.showToast({ title: error.errMsg, icon: 'none' })
    }
  }
}

/** ********************* 2.工作内容方法和工程师选择事件 ************************/
// 2.1 工作内容内容选择确定事件
const performanceIdsChange = () => {
  // 订单详情自带的工作内容内容
  getShowPerformance()
}

// 2.3 工程师选择确定事件
const engineerIdsChange = () => {
  getShowEngineerList()
}

// 2.2 选择事件增生方法 - 根据订单自带的工作内容和选择的工作内容，合并选择，并计算分值
const getShowPerformance = () => {
  let extraContents = params.value.performanceContents.filter(
    (item: any) => item.typeName && item.typeName.includes('上门费'),
  )
  if (hasDoorFeeFlag.value) {
    console.log('已有上门费，不重复添加')
    extraContents = [] //
  }
  // 获取订单详情自带的工作内容内容
  const _oldPerformance = params.value.performanceContents || []
  const oldPerformance = _oldPerformance.filter((v: any) => !v.isSelect)
  oldPerformance.forEach((v: any, i: number) => {
    v = { ...params.value.performanceContents[i] }
  })
  const outShowPerformances: any[] = []
  performanceTypeList.value.forEach((v: any) => {
    if (params.value.performanceIds.includes(v.typeId)) {
      const current = params.value.performanceContents.find((cV: any) => cV.typeId === v.typeId)
      if (current) {
        outShowPerformances.push(current)
        return false
      }
      const result = (v.score / v.scale) * v.typeCount
      v.calcScore = roundToTwo(isNaN(result) ? 0 : result)
      // v.calcScore = v.score * v.typeCount
      outShowPerformances.push({ ...v })
    }
  })
  params.value.performanceContents = [...oldPerformance, ...outShowPerformances, ...extraContents]
  getTotalScore()
  calcScore()
}

// 2.4 选择事件增生方法 - 根据工程师Id获取外层需要分配绩效的工程师列表
const getShowEngineerList = () => {
  const { engineerIds, performanceRecords } = params.value
  const outShowEngineers = engineerList.value.filter((v: any) => engineerIds.includes(v.userNo))
  if (performanceRecords.length === 0) {
    // 当外层没有工程师列表时，应是绩效均摊
    let _totalScore = 0
    const lastIndex = outShowEngineers.length - 1
    const distribute = distributePoints(100, outShowEngineers.length)
    outShowEngineers.forEach((item: any, index: number) => {
      item.allocationRatio = distribute[index]
      item.allocationScore = roundToTwo((totalScore.value * distribute[index]) / 100)
      // 不计算最后一项的得分
      if (index !== lastIndex) {
        _totalScore = _totalScore + item.allocationScore
      }
    })
    outShowEngineers[lastIndex].allocationScore = roundToTwo(totalScore.value - _totalScore)
    params.value.performanceRecords = outShowEngineers
  } else {
    // 其它时候再塞入工程师，只分配1%占比
    const _outShowEngineers: any[] = []
    engineerList.value.forEach((item: any) => {
      if (engineerIds.includes(item.userNo)) {
        const current = params.value.performanceRecords.find((i: any) => i.userNo === item.userNo)
        if (current) {
          _outShowEngineers.push(current)
          return false
        }
        item.allocationRatio = 1
        _outShowEngineers.push({ ...item })
      }
    })
    params.value.performanceRecords = _outShowEngineers
    calcScore()
  }
}

/** ********************* 3.工作内容方法和工程师数量改变事件 ************************/
// 3.1 工作内容内容数量改变
const typeCountChange = (item: any, index: number, type?: string) => {
  const typeCount = item.typeCount
  if (type === 'minus') item.typeCount = typeCount - 1
  if (type === 'plus') item.typeCount = typeCount + 1
  if (item.typeCount <= 0) {
    uni.showModal({
      title: '提示',
      content: '您将移除该项工作内容，是否继续？',
      success: (res) => {
        if (res.confirm) {
          params.value.performanceContents.splice(index, 1)
          params.value.performanceIds.splice(index, 1)
          getTotalScore()
          calcScore()
        } else {
          item.typeCount = 1
          getTotalScore()
          calcScore()
        }
      },
    })
  }
  getTotalScore()
  calcScore()
}

// 3.2绩效数量改变
const allocationRatioChange = (item: any, index: number, type?: string) => {
  const allocationRatio = item.allocationRatio
  if (type === 'minus') item.allocationRatio = allocationRatio - 1
  if (type === 'plus') item.allocationRatio = allocationRatio + 1
  calcScore()
}

// 补差逻辑函数，保留两位小数
const applyDifference = (
  groupedRecords: any,
  groupKeys: string[],
  diff: number,
  scoreType: string,
) => {
  if (diff === 0) {
    console.log(`${scoreType} 分配已完成，没有差值需要补`)
    return
  }

  let targetItem = null

  // 1. 找出只包含一个项的分组
  const singleGroup = groupKeys.filter((key) => groupedRecords[key].length === 1)

  if (singleGroup.length > 0) {
    // 如果有单项分组，选择 allocationRatio 最小的分组
    const minSingleGroup = singleGroup.reduce((minKey, key) => {
      return Number(key) < Number(minKey) ? key : minKey
    }, singleGroup[0])

    targetItem = groupedRecords[minSingleGroup][0] // 选择唯一的项
  } else {
    // 2. 如果没有单项分组，找出有多个项的分组
    const multiGroup = groupKeys.filter((key) => groupedRecords[key].length > 1)

    if (multiGroup.length > 0) {
      // 选择 allocationRatio 最小的分组
      const minMultiGroup = multiGroup.reduce((minKey, key) => {
        return Number(key) < Number(minKey) ? key : minKey
      }, multiGroup[0])

      // 在这个分组中选择最后一个项
      targetItem = groupedRecords[minMultiGroup][groupedRecords[minMultiGroup].length - 1]
    } else {
      // 如果所有分组都相同，则选择最后一个分组中的最后一个项
      const lastGroup = groupKeys[groupKeys.length - 1]
      targetItem = groupedRecords[lastGroup][groupedRecords[lastGroup].length - 1]
    }
  }

  if (targetItem) {
    console.log(
      `选择的项目为: ${targetItem.userId}, 当前 ${scoreType}: ${targetItem[scoreType]}, 需要补差: ${
        diff || 0
      }`,
    )

    // 修改 targetItem 的分数，并根据差值调整分配，保留两位小数
    targetItem[scoreType] = turnToRightNumber(targetItem[scoreType] + diff || 0)
  }
}

// 外层调用，处理绩效信息
const handlePerformance = () => {
  return new Promise((resolve, reject) => {
    const paramsResult = {
      ...params.value,
      quantitativePerformanceContents: hasQuantitativePerformance.value ? quantifiedData.value : [], // 器材绩效
    }
    console.log('handlePerformance', paramsResult, hasPerformance.value)
    if (hasPerformance.value) {
      console.log('handlePerformance000', paramsResult.performanceRecords)
      // 拦截工程师未选择
      if (paramsResult.performanceRecords.length <= 0) {
        return reject({ custom: true, msg: '您暂未分配绩效' })
      }
      // 计算总比例，拦截比例不为100%
      const performanceTotal = paramsResult.performanceRecords.reduce(
        (sumData: number, key: any) => {
          return sumData + key.allocationRatio
        },
        0,
      )
      console.log('handlePerformance111', performanceTotal)
      if (performanceTotal !== 100) {
        return reject({ custom: true, msg: '绩效分配比例合计需为100' })
      }
      // 重新赋值id，怕id会错乱
      paramsResult.performanceRecords.forEach((v: any) => {
        v.userId = v.userNo || v.userId
      })
    } else {
      delete (paramsResult as any).performanceContents
      delete (paramsResult as any).performanceRecords
    }
    delete (paramsResult as any).engineerIds
    delete (paramsResult as any).performanceIds
    console.log('paramsResult', paramsResult)
    resolve(paramsResult)
  })
}

// 暴露方法给父组件
defineExpose({
  initParams,
  handlePerformance,
})
</script>

<style lang="scss" scoped>
.performance {
  .contentCard {
    padding: 0;
    margin: 32rpx 32rpx 30rpx 32rpx;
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
</style>
