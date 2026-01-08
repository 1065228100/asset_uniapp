<!--
 * @Descripttion: 添加器材信息列表（希望能通用）
 * @Author: hehua
 * @LastEditors: hehua
-->
<template>
  <view class="equipmentList" v-if="hasEquipments || hasInformatization">
    <view class="contentCard">
      <!-- 信息化器材信息 -->
      <view class="collapse-item" v-if="hasInformatization">
        <view class="collapse-header" @click="toggleCollapse('informatization')">
          <view class="detail-title">信息化器材信息(信息化库存器材)</view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('1') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('1')">
          <view class="cell-item" @click="openAddProjectDialog">
            <text class="cell-title">选择项目编号</text>
            <view class="cell-value">
              <text>{{ params.projectName }}</text>
              <view class="i-carbon-chevron-right cell-arrow"></view>
            </view>
          </view>
          <view class="cell-item" @click="openAddInformation">
            <text class="cell-title">选择器材（多选）</text>
            <view class="cell-value">
              <view class="i-carbon-chevron-right cell-arrow"></view>
            </view>
          </view>
          <template v-if="params.equipmentContents && params.equipmentContents.length">
            <view
              v-for="(item, index) in params.equipmentContents"
              class="equipment-item"
              :key="item.name"
            >
              <view class="fbc">
                <view class="equipment-name row-2 flex-center">
                  <text>{{ item.name || item.equipmentName }}</text>
                  <image
                    @click="addMemo(item, index, 1)"
                    class="equipment-edit"
                    :src="`${IMG_BASE_URL}/order/edit.png`"
                    alt=""
                  />
                  <text class="notes">备注</text>
                </view>
                <view class="delete-icon" @click="deleteEquipment(item, index, 1)">
                  <view class="i-carbon-trash-can delete-icon-inner" />
                </view>
              </view>
              <view class="fb">
                <view>
                  <view class="equipment-brand row-2">
                    品牌：
                    <text>{{ item.brand }}</text>
                  </view>
                  <view class="equipment-brand row-2">
                    型号：
                    <text>{{ item.modelNumber }}</text>
                  </view>
                </view>
                <view class="stepperBox">
                  <uv-number-box
                    v-model="item.installQuantity"
                    :min="0"
                    :max="item.storeQuantity"
                    @change="(e) => equipmenCountChange(item, index, '', 1, e.value)"
                  />
                  <view v-if="item.storeQuantity" class="stock-info">
                    库存：{{ item.storeQuantity }}
                  </view>
                </view>
              </view>
              <view class="checkboxBox fbc">
                <text>是否结算</text>
                <uv-checkbox-group
                  v-model="item.settledGroup"
                  @change="(checkedList) => handleCheckboxChange(item, 'settled', checkedList)"
                >
                  <uv-checkbox name="settled" />
                </uv-checkbox-group>
                <text>利旧</text>
                <uv-checkbox-group
                  v-model="item.reusedGroup"
                  @change="(checkedList) => handleCheckboxChange(item, 'reused', checkedList)"
                >
                  <uv-checkbox name="reused" />
                </uv-checkbox-group>
              </view>
            </view>
          </template>
          <view v-else class="no-data">暂未信息化器材信息</view>
        </view>
      </view>

      <!-- 库存器材信息 -->
      <view class="collapse-item" v-if="hasEquipments">
        <view class="collapse-header" @click="toggleCollapse('equipment')">
          <view class="detail-title">库存器材信息(平台备件器材)</view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('2') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('2')">
          <view class="cell-item" @click="showMyInventoryFn(false)">
            <text class="cell-title">我的库存器材（多选）</text>
            <view class="cell-value">
              <view class="i-carbon-chevron-right cell-arrow"></view>
            </view>
          </view>
          <view class="cell-item" @click="showMyInventoryFn(true)">
            <text class="cell-title">协同库存器材（多选）</text>
            <view class="cell-value">
              <view class="i-carbon-chevron-right cell-arrow"></view>
            </view>
          </view>

          <!-- 自定义器材 -添加-->
          <view class="cell-item" @click="openAddOtherDialog">
            <text class="cell-title">自定义器材(其它)</text>
            <view class="cell-value">
              <view class="i-carbon-chevron-right cell-arrow"></view>
            </view>
          </view>

          <template v-if="params.auxiliaryEquipments && params.auxiliaryEquipments.length">
            <view
              v-for="(item, index) in params.auxiliaryEquipments"
              class="equipment-item-new"
              :key="item.equipmentTypeKey"
            >
              <!-- 器材标题和删除按钮 -->
              <view class="equipment-header">
                <view class="equipment-title">
                  <text class="equipment-name-text">{{ item.name || item.equipmentName }}</text>
                  <view class="equipment-actions">
                    <view class="delete-btn" @click="deleteEquipment(item, index, 2)">
                      <view class="i-carbon-close delete-icon" />
                    </view>
                  </view>
                </view>
              </view>

              <!-- 器材信息 -->
              <view class="equipment-info">
                <view class="info-left">
                  <view class="info-row">
                    <text class="info-label">品牌：</text>
                    <text class="info-value">{{ item.brand }}</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">型号：</text>
                    <text class="info-value">{{ item.modelNumber }}</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">来源：</text>
                    <text class="info-value">
                      {{ item.cooperateDataFlag ? '协同库存' : '我的库存' }}
                    </text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">库存：</text>
                    <text class="info-value">{{ item.canUsedQuantity }}</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">数量：</text>
                    <text class="info-value quantity-value">{{ item.installQuantity }}</text>
                  </view>
                </view>

                <!-- 数量控制区域 -->
                <view class="quantity-controls">
                  <view class="quantity-section">
                    <text class="quantity-label">出库</text>
                    <uv-number-box
                      v-model="item.outStoreQuantity"
                      :min="0"
                      :max="item.canUsedQuantity"
                      :disabled="item.reused && !item.cooperateDataFlag"
                      @change="(e) => updateOutStoreQuantity(item, e.value)"
                    />
                  </view>

                  <view class="quantity-section">
                    <text class="quantity-label">虚拟出库</text>
                    <uv-number-box
                      v-model="item.virtualOutStoreQuantity"
                      :min="0"
                      :max="10000"
                      :disabled="item.cooperateDataFlag"
                      @change="(e) => updateVirtualQuantity(item, e.value)"
                    />
                  </view>
                </view>
              </view>

              <!-- 复选框区域 -->
              <view class="checkbox-section">
                <view class="checkbox-item">
                  <text class="checkbox-label">是否甲供</text>
                  <uv-checkbox-group
                    v-model="item.reusedGroup"
                    @change="(checkedList) => handleCheckboxChange(item, 'reused', checkedList)"
                  >
                    <uv-checkbox name="reused" :disabled="item.cooperateDataFlag" />
                  </uv-checkbox-group>
                </view>
                <view class="checkbox-item">
                  <text class="checkbox-label">是否结算</text>
                  <uv-checkbox-group
                    v-model="item.settledGroup"
                    @change="(checkedList) => handleCheckboxChange(item, 'settled', checkedList)"
                  >
                    <uv-checkbox name="settled" />
                  </uv-checkbox-group>
                </view>
              </view>

              <!-- 备注按钮区域 -->
              <view class="memo-button-section">
                <view class="memo-button" @click="addMemo(item, index, 2)">
                  <image class="memo-icon" :src="`${IMG_BASE_URL}/order/edit.png`" alt="" />
                  <text class="memo-text">{{ item.memo ? '修改' : '添加' }}备注</text>
                </view>
              </view>

              <!-- 备注区域 -->
              <view class="memo-section" v-if="item.memo">
                <text class="memo-label">备注：</text>
                <text class="memo-content">{{ item.memo }}</text>
              </view>
            </view>
          </template>
          <!-- <view v-else class="no-data">暂无库存器材信息</view> -->

          <!-- 自定义器材列表 -->
          <template v-if="params.otherSettleEquipments && params.otherSettleEquipments.length">
            <view
              v-for="(item, index) in params.otherSettleEquipments"
              class="equipment-item-new"
              :key="item.name"
            >
              <!-- 器材标题和删除按钮 -->
              <view class="equipment-header">
                <view class="equipment-title">
                  <text class="equipment-name-text">{{ item.name || item.equipmentName }}</text>
                  <view class="equipment-actions">
                    <view class="delete-btn" @click="deleteEquipment(item, index, 3)">
                      <view class="i-carbon-close delete-icon" />
                    </view>
                  </view>
                </view>
              </view>

              <!-- 器材信息 -->
              <view class="equipment-info">
                <view class="info-left">
                  <view class="info-row">
                    <text class="info-label">品牌：</text>
                    <text class="info-value">{{ item.brand }}</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">型号：</text>
                    <text class="info-value">{{ item.modelNumber }}</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">来源：</text>
                    <text class="info-value">自定义器材</text>
                  </view>
                  <view class="info-row">
                    <text class="info-label">数量：</text>
                    <text class="info-value quantity-value">{{ item.installQuantity }}</text>
                  </view>
                </view>

                <!-- 数量控制区域 -->
                <view class="quantity-controls">
                  <view class="quantity-section">
                    <text class="quantity-label">出库</text>
                    <uv-number-box
                      v-model="item.outStoreQuantity"
                      :min="0"
                      :max="0"
                      :disabled="true"
                    />
                  </view>

                  <view class="quantity-section">
                    <text class="quantity-label">虚拟出库</text>
                    <uv-number-box
                      v-model="item.virtualOutStoreQuantity"
                      :min="0"
                      :max="10000"
                      @change="(e) => updateVirtualQuantity(item, e.value)"
                    />
                  </view>
                </view>
              </view>

              <!-- 复选框区域 -->
              <view class="checkbox-section">
                <view class="checkbox-item">
                  <text class="checkbox-label">是否甲供</text>
                  <uv-checkbox-group
                    v-model="item.reusedGroup"
                    @change="(checkedList) => handleCheckboxChange(item, 'reused', checkedList)"
                  >
                    <uv-checkbox name="reused" />
                  </uv-checkbox-group>
                </view>
                <view class="checkbox-item">
                  <text class="checkbox-label">是否结算</text>
                  <uv-checkbox-group
                    v-model="item.settledGroup"
                    @change="(checkedList) => handleCheckboxChange(item, 'settled', checkedList)"
                  >
                    <uv-checkbox name="settled" />
                  </uv-checkbox-group>
                </view>
              </view>

              <!-- 备注按钮区域 -->
              <view class="memo-button-section">
                <view class="memo-button" @click="addMemo(item, index, 3)">
                  <image class="memo-icon" :src="`${IMG_BASE_URL}/order/edit.png`" alt="" />
                  <text class="memo-text">添加备注</text>
                </view>
              </view>

              <!-- 备注区域 -->
              <view class="memo-section" v-if="item.memo">
                <text class="memo-label">添加备注：</text>
                <text class="memo-content">{{ item.memo }}</text>
              </view>
            </view>
          </template>
          <!-- <view v-else class="no-data">暂无其他结算器材信息</view> -->
        </view>
      </view>

      <!-- 自定义器材信息 -->
      <!-- <view class="collapse-item" v-if="hasEquipments || hasInformatization">
        <view class="collapse-header" @click="toggleCollapse('custom')">
          <view class="detail-title">自定义器材信息(其它)</view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('3') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('3')">
          <view class="cell-item" @click="openAddOtherDialog">
            <text class="cell-title">请添加其他结算器材</text>
            <view class="cell-value">
              <view class="i-carbon-add cell-arrow"></view>
            </view>
          </view>
          <template v-if="params.otherSettleEquipments && params.otherSettleEquipments.length">
            <view
              v-for="(item, index) in params.otherSettleEquipments"
              class="equipment-item"
              :key="item.name"
            >
              <view class="equipment-name row-2 flex-center">
                <text>{{ item.name || item.equipmentName }}</text>
                <image
                  @click="addMemo(item, index, 3)"
                  class="equipment-edit"
                  :src="`${IMG_BASE_URL}/order/edit.png`"
                  alt=""
                />
                <text class="notes">备注</text>
              </view>
              <view class="fb">
                <view>
                  <view class="equipment-brand row-2">
                    品牌：
                    <text>{{ item.brand }}</text>
                  </view>
                  <view class="equipment-brand row-2">
                    型号：
                    <text>{{ item.modelNumber }}</text>
                  </view>
                </view>
                <view class="stepperBox">
                  <view class="delete-icon" @click="deleteEquipment(item, index, 3)">
                    <view class="i-carbon-trash-can delete-icon-inner" />
                  </view>
                  <uv-number-box
                    v-model="item.outStoreQuantity"
                    :min="0"
                    :max="100000"
                    @change="(e) => equipmenCountChange(item, index, '', 3, e.value)"
                  />
                </view>
              </view>
              <view class="checkboxBox fbc">
                <text>是否结算</text>
                <uv-checkbox-group
                  v-model="item.settledGroup"
                  @change="(checkedList) => handleCheckboxChange(item, 'settled', checkedList)"
                >
                  <uv-checkbox name="settled" :disabled="true" />
                </uv-checkbox-group>
                <text>利旧</text>
                <uv-checkbox-group
                  v-model="item.reusedGroup"
                  @change="(checkedList) => handleCheckboxChange(item, 'reused', checkedList)"
                >
                  <uv-checkbox name="reused" :disabled="true" />
                </uv-checkbox-group>
              </view>
            </view>
          </template>
          <view v-else class="no-data">暂无其他结算器材信息</view>
        </view>
      </view> -->

      <!-- 结算收费 -->
      <view class="collapse-item">
        <view class="collapse-header" @click="toggleCollapse('settlement')">
          <view class="detail-title">结算收费</view>
          <view
            class="collapse-arrow"
            :class="{ 'collapse-arrow-active': activeNames.includes('4') }"
          >
            <view class="i-carbon-chevron-down"></view>
          </view>
        </view>
        <view class="collapse-content" v-show="activeNames.includes('4')">
          <view class="settledNeedCont">
            <view class="title">请选择该工单是否收取客户费用</view>
            <uv-radio-group v-model="params.settledNeed" placement="row">
              <uv-radio name="需要结算" label="收费" />
              <uv-radio :customStyle="{ marginLeft: '20rpx' }" name="不需要结算" label="免费" />
            </uv-radio-group>
          </view>
        </view>
      </view>
    </view>

    <!-- 选择信息化项目弹窗 -->
    <AddProjectDialog
      ref="addProjectDialogRef"
      :list="projectList"
      v-model="params.projectCode"
      @change="projectCodeChange"
    />

    <!-- 添加信息化器材弹窗 -->
    <AddEquipmentDialog
      v-model="params.equipmentIds"
      title="信息化器材"
      :list="inventoryEquipmentList"
      ref="addInformationRef"
      @resultChange="inventorysEquipmentIdsChange"
    />

    <!-- 添加库存器材弹窗 -->
    <AddTabsEquipmentDialog
      :orderNo="orderDetail?.orderNo"
      @resultChange="equipmentIdsChange"
      :showPop="showPop"
      :warehouseId="orderDetail.warehouseId"
      :selectedProducts="params.auxiliaryEquipments"
      :cooperateDataFlag="cooperateDataFlag"
      :tenantId="orderDetail.customerTenantId"
      @update:showPop="showPop = $event"
      @update:cooperateDataFlag="cooperateDataFlag = $event"
    />

    <!-- 添加其他器材弹窗 -->
    <AddOtherDialog ref="addOtherDialogRef" @submit="addOtherEquipment" />

    <!-- 添加器材备注弹窗 -->
    <uv-modal ref="memoModalRef" title="添加备注" :showCancelButton="true" @confirm="confirmMemo">
      <uv-textarea
        v-model="equipmentsMemo"
        :maxlength="100"
        placeholder="请输入备注"
        :showWordLimit="true"
        :autoHeight="true"
      />
    </uv-modal>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, getCurrentInstance, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
// @ts-ignore
import AddProjectDialog from './addProjectDialog.vue'
// @ts-ignore
import AddEquipmentDialog from './addEquipmentDialog.vue'
// @ts-ignore
import AddOtherDialog from './addOtherDialog.vue'
// @ts-ignore
import AddTabsEquipmentDialog from './AddTabsEquipmentDialog.vue'

// 定义组件名称
defineOptions({
  name: 'EquipmentList',
})

// 定义props
interface Props {
  orderDetail?: any
  moduleConfig?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  moduleConfig: () => [],
})

// 定义emits
const emit = defineEmits<{
  equipmentsChange: [value: any[]]
}>()

// 获取当前实例
const instance = getCurrentInstance()

// 响应式数据
const showPop = ref(false)
const cooperateDataFlag = ref(false)
const inventoryEquipmentList = ref<any[]>([]) // 信息化器材列表
const equipmentList = ref<any[]>([]) // 库存器材列表
const params = ref({
  equipmentContents: [], // 信息化器材列表
  auxiliaryEquipments: [], // 库存器材列表
  otherSettleEquipments: [], // 结算器材列表
  settledNeed: '',
  // 记录id使用，无关提交
  equipmentIds: [], // 信息化器材id列表
  auxiliaryIds: [], // 库存器材id列表
  projectCode: '', // 当前选择的项目code
  projectName: '', // 项目名称
})
const settledNeedProjectList = ref<any[]>([]) // 信息化项目列表
const remoteLoading = ref(false)
const projectList = ref<any[]>([]) // 项目列表
// 备注弹窗
const memoModalRef = ref() // modal 引用
const equipmentsMemo = ref('') // 库存器材添加备注
const equipmentsMemoIndex = ref(0)
const equipmentsType = ref('') // 判断库存器材合适信息化器材的type
const oldProjectCode = ref('') // 老的项目code，用做对比
const projectParams = ref({
  projectName: '',
  pageNo: 1,
  pageSize: 100,
})
const isProjectLoad = ref(false) // 是否是页面首次加载，如果是的话，需要根据详情项目code获取项目列表
const activeNames = ref(['1', '2', '3', '4'])

// refs
const addProjectDialogRef = ref()
const addInformationRef = ref()
const addOtherDialogRef = ref()

// 计算属性
// 是否同步信息化的禁用状态
const settledNeedDisabled = computed(() => {
  const hasContents = !!params.value.equipmentContents.length
  return hasContents
})

// 监听信息化器材变化，自动设置结算需求
watch(
  () => params.value.equipmentContents.length,
  (newLength) => {
    if (newLength > 0) {
      params.value.settledNeed = '需要结算'
    }
  },
)

// 是否拥有器材模块权限
const hasEquipments = computed(() => {
  return props.moduleConfig && props.moduleConfig.includes('EQUIPMENT')
})

// 是否拥有信息化器材模块权限
const hasInformatization = computed(() => {
  return props.moduleConfig && props.moduleConfig.includes('INFORMATIZATION')
})

// 信息化器材+库存器材+结算器材 的器材列表 （量化）
const equipmentsList = computed(() => {
  const { equipmentContents, auxiliaryEquipments, otherSettleEquipments } = params.value

  equipmentContents.forEach((v: any, i: number) => {
    v.type = 1
    v.index = i
    v.name = v.equipmentName || null
  })

  auxiliaryEquipments.forEach((v: any, i: number) => {
    v.type = 2
    v.index = i
  })

  otherSettleEquipments.forEach((v: any, i: number) => {
    v.type = 3
    v.index = i
  })

  return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
})

// 监听器
watch(
  equipmentsList,
  (newVal) => {
    console.log(newVal)
    emitEquipmentChange()
  },
  { deep: true },
)

// 方法
const emitEquipmentChange = () => {
  emit('equipmentsChange', equipmentsList.value)
}

// 切换折叠面板
const toggleCollapse = (type: string) => {
  if (type === 'informatization') {
    const index = activeNames.value.indexOf('1')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('1')
    }
  } else if (type === 'equipment') {
    const index = activeNames.value.indexOf('2')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('2')
    }
  } else if (type === 'custom') {
    const index = activeNames.value.indexOf('3')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('3')
    }
  } else if (type === 'settlement') {
    const index = activeNames.value.indexOf('4')
    if (index > -1) {
      activeNames.value.splice(index, 1)
    } else {
      activeNames.value.push('4')
    }
  }
}

// 打开添加项目弹窗
const openAddProjectDialog = () => {
  if (addProjectDialogRef.value) {
    addProjectDialogRef.value.init()
  }
}

// 打开添加信息化器材弹窗
const openAddInformation = () => {
  if (addInformationRef.value) {
    addInformationRef.value.init()
  }
}

// 打开添加其他器材弹窗
const openAddOtherDialog = () => {
  if (addOtherDialogRef.value) {
    addOtherDialogRef.value.init()
  }
}

// 显示库存器材选择弹窗
const showMyInventoryFn = (cooperateFlag: boolean) => {
  showPop.value = true
  cooperateDataFlag.value = cooperateFlag
}

// 获取信息化器材列表
const getInventoryEquipmentList = async () => {
  if (!params.value.projectCode) return

  try {
    uni.showLoading({
      title: '加载中...',
    })

    const { data } = await httpGet<{ result: any[] }>('/drsp_elf/informatization/equipment/list', {
      projectCode: params.value.projectCode,
    })

    inventoryEquipmentList.value = data.result || []
  } catch (error) {
    console.error('获取信息化器材列表失败:', error)
    uni.showToast({
      title: '获取信息化器材列表失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 信息化器材选择变化
const inventorysEquipmentIdsChange = (result: any[]) => {
  // 使用 Map 保存原有器材的完整数据
  const existingDataMap = new Map<string, any>()
  params.value.equipmentContents.forEach((item: any) => {
    existingDataMap.set(String(item.id), { ...item })
  })

  // 构建新的器材列表
  params.value.equipmentContents = result.map((item: any) => {
    const existing = existingDataMap.get(String(item.id))
    if (existing) {
      // 已存在的器材，保留原有状态
      return existing
    }
    // 新增器材，设置默认值
    return {
      ...item,
      installQuantity: 1,
      virtualOutStoreQuantity: 0,
      memo: item.memo ?? '',
      settled: item.settled ?? false,
      reused: item.reused ?? false,
      settledGroup: item.settled ? ['settled'] : [],
      reusedGroup: item.reused ? ['reused'] : [],
    }
  })

  // 更新选中的器材ID列表
  params.value.equipmentIds = params.value.equipmentContents.map((item: any) => item.id)
}

// 库存器材选择变化
const equipmentIdsChange = (result: any[]) => {
  result = JSON.parse(JSON.stringify(result))
  const numArr: any = {}
  const memoArr: any = {}
  const settledArr: any = {}

  params.value.auxiliaryEquipments.forEach((item: any) => {
    numArr[item.id] = item.outStoreQuantity
    memoArr[item.id] = item.memo
    settledArr[item.id] = item.settled
  })

  // 筛选出新增的器材列表
  const resIds = result.map((v: any) => v.auxiliaryEquipmentId)
  const equIds = params.value.auxiliaryEquipments.map((v: any) => v.auxiliaryEquipmentId)

  if (resIds.length > equIds.length) {
    const _result = result.filter((v: any) => !equIds.includes(v.auxiliaryEquipmentId))
    params.value.auxiliaryEquipments = [...params.value.auxiliaryEquipments, ..._result]
  } else if (resIds.length === equIds.length) {
    params.value.auxiliaryEquipments = [...result]
  } else {
    params.value.auxiliaryEquipments = params.value.auxiliaryEquipments.filter((v: any) =>
      resIds.includes(v.auxiliaryEquipmentId),
    )
  }

  // 给器材列表补数据
  params.value.auxiliaryEquipments.forEach((item: any) => {
    item.outStoreQuantity = numArr[item.id] || item.outStoreQuantity || 0
    item.virtualOutStoreQuantity = item.virtualOutStoreQuantity || 0
    item.memo = memoArr[item.id] || item.memo
    item.settled = typeof settledArr[item.id] === 'boolean' ? settledArr[item.id] : item.settled

    // 协同库存：甲供设备默认勾选且不可编辑
    if (item.cooperateDataFlag) {
      item.reused = true
      item.reusedGroup = ['reused']
      // 协同库存：虚拟出库被禁用，数量设置为0
      item.virtualOutStoreQuantity = 0
    } else {
      item.reused = item.reused || false
      item.reusedGroup = item.reused ? ['reused'] : []
    }

    // 初始化 checkbox group 数据
    item.settledGroup = item.settled ? ['settled'] : []

    // 计算总数量
    item.installQuantity = (item.outStoreQuantity || 0) + (item.virtualOutStoreQuantity || 0)
  })

  // 更新选中的器材ID列表
  params.value.auxiliaryIds = params.value.auxiliaryEquipments.map(
    (item: any) => item.auxiliaryEquipmentId,
  )

  // 排序：item.cooperateDataFlag=true 的在后面，item.cooperateDataFlag=false的在前面
  params.value.auxiliaryEquipments.sort((a: any, b: any) => {
    if (a.cooperateDataFlag === b.cooperateDataFlag) return 0
    return a.cooperateDataFlag ? 1 : -1
  })
}

// 添加其他器材
const addOtherEquipment = (equipment: any) => {
  console.log('addOtherEquipment', equipment)
  const newEquipment = {
    ...equipment,
    settled: true,
    reused: true, // 自定义器材：甲供默认勾选
    outStoreQuantity: 0, // 自定义器材：出库不可编辑，设为0
    virtualOutStoreQuantity: equipment.virtualOutStoreQuantity || 0,
    installQuantity: equipment.virtualOutStoreQuantity || 0, // 总数量等于虚拟出库数量
    // 初始化 checkbox group 数据
    settledGroup: ['settled'], // 默认选中结算
    reusedGroup: ['reused'], // 默认选中甲供且不可切换
  }
  params.value.otherSettleEquipments.push(newEquipment)
}

// 信息化器材数量变化
const equipmenCountChange = async (
  item: any,
  index: number,
  key: string,
  type: number,
  value: number,
) => {
  console.log('equipmenCountChange', item, index, key, type, value)

  try {
    // 如果数量减少到0或以下，弹出删除确认对话框
    if (value <= 0) {
      await new Promise((resolve, reject) => {
        uni.showModal({
          title: '提示',
          content: '您将移除该器材，是否继续？',
          success: (res) => {
            if (res.confirm) {
              // 信息化器材
              params.value.equipmentContents.splice(index, 1)
              params.value.equipmentIds = params.value.equipmentIds.filter(
                (v: string) => v !== item.id,
              )
              // 更新选择状态
              inventoryEquipmentList.value.forEach((v: any) => {
                if (v.id === item.id) {
                  v.checked = false
                  v.checkedGroup = []
                }
              })
              resolve(true)
            } else {
              // 用户取消，恢复数量为1
              item.installQuantity = 1
              reject(new Error('用户取消'))
            }
          },
          fail: () => {
            // 弹窗失败，恢复数量为1
            item.installQuantity = 1
            reject(new Error('弹窗失败'))
          },
        })
      })
    } else {
      // 正常数量变化
      item.installQuantity = value
    }
  } catch (error) {
    // 发生错误时，恢复数量为1
    item.installQuantity = 1
  }
}

// 删除器材
const deleteEquipment = (item: any, index: number, type: number) => {
  uni.showModal({
    title: '提示',
    content: '确定删除该器材吗？',
    success: (res) => {
      if (res.confirm) {
        if (type === 1) {
          // 信息化器材
          params.value.equipmentContents.splice(index, 1)
          // 同步更新信息化器材列表中的选中状态
          inventoryEquipmentList.value.forEach((v: any) => {
            if (v.id === item.id) {
              v.checked = false
              v.checkedGroup = []
              v.checksettledNeeded = true
            }
          })
          // 更新选中的器材ID列表
          params.value.equipmentIds = params.value.equipmentIds.filter(
            (id: string) => id !== item.id,
          )
        } else if (type === 2) {
          // 库存器材
          params.value.auxiliaryEquipments.splice(index, 1)
          // 创建新的数组引用以确保响应式更新
          params.value.auxiliaryEquipments = [...params.value.auxiliaryEquipments]
          // 同步更新库存器材列表中的选中状态
          equipmentList.value.forEach((v: any) => {
            if (v.id === item.id || v.auxiliaryEquipmentId === item.auxiliaryEquipmentId) {
              v.checked = false
              v.checkedGroup = []
              v.checksettledNeeded = true
            }
          })
          // 更新选中的器材ID列表
          params.value.auxiliaryIds = params.value.auxiliaryIds.filter(
            (id: string) => id !== item.auxiliaryEquipmentId,
          )
        } else if (type === 3) {
          // 自定义器材
          params.value.otherSettleEquipments.splice(index, 1)
        }
      }
    },
  })
}

// 添加备注
const addMemo = (item: any, index: number, type: number) => {
  equipmentsMemo.value = item.memo || ''
  equipmentsMemoIndex.value = index
  equipmentsType.value = type.toString()
  if (memoModalRef.value) {
    memoModalRef.value.open()
  }
}

// 确认备注
const confirmMemo = () => {
  const type = parseInt(equipmentsType.value)
  const index = equipmentsMemoIndex.value

  if (type === 1) {
    params.value.equipmentContents[index].memo = equipmentsMemo.value
  } else if (type === 2) {
    params.value.auxiliaryEquipments[index].memo = equipmentsMemo.value
  } else if (type === 3) {
    params.value.otherSettleEquipments[index].memo = equipmentsMemo.value
  }
  console.log('confirmMemo', type, params.value)
  if (memoModalRef.value) {
    memoModalRef.value.close()
  }
  equipmentsMemo.value = ''
}

// 处理 checkbox 变化
const handleCheckboxChange = (item: any, field: string, checkedList: string[]) => {
  // 根据 checkbox 的选中状态更新对应的字段
  if (field === 'settled') {
    item.settled = checkedList.includes('settled')
  } else if (field === 'reused') {
    item.reused = checkedList.includes('reused')

    // 甲供逻辑：勾选甲供时，出库数量设为0，只能操作虚拟出库
    if (item.reused) {
      item.outStoreQuantity = 0
      item.installQuantity = item.virtualOutStoreQuantity || 0
    } else {
      // 取消甲供时，恢复出库数量
      item.installQuantity = (item.outStoreQuantity || 0) + (item.virtualOutStoreQuantity || 0)
    }
  }
}

// 更新虚拟出库数量
const updateVirtualQuantity = (item: any, value: number) => {
  // 协同库存的虚拟出库被禁用，不允许修改
  if (item.cooperateDataFlag) {
    return
  }
  item.virtualOutStoreQuantity = Math.max(0, value)
  // 更新总数量
  item.installQuantity = (item.outStoreQuantity || 0) + (item.virtualOutStoreQuantity || 0)
}

// 更新出库数量
const updateOutStoreQuantity = (item: any, value: number) => {
  // 甲供时，出库数量被禁用（但协同库存设备除外）
  if (item.reused && !item.cooperateDataFlag) {
    return
  }
  item.outStoreQuantity = Math.max(0, value)
  // 更新总数量
  item.installQuantity = (item.outStoreQuantity || 0) + (item.virtualOutStoreQuantity || 0)
}

// 获取项目列表
const getProjectPage = async () => {
  try {
    const { data } = await httpPost<{ result: any[]; total: number }>(
      '/drsp_elf/informatization/project/page',
      projectParams.value,
    )
    projectList.value = [...projectList.value, ...data.result]
    if (projectList.value.length < data.total) {
      projectParams.value.pageNo++
      getProjectPage()
    }
    if (
      projectList.value.length >= data.total &&
      !isProjectLoad.value &&
      props.orderDetail.projectCode
    ) {
      projectCodeChange(props.orderDetail.projectCode, true)
      isProjectLoad.value = true
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
  }
}

// 获取库存器材列表
const getEquipmentList = async () => {
  try {
    const { data } = await httpGet<{ result: any[] }>('/drsp_elf/equipment/list')
    data.result.forEach((item: any) => {
      item.label = item.name
      item.key = item.id
      item.checked = false
      item.settled = true
      item.outStoreQuantity = 1
      item.memo = ''
    })

    // 库存器材需要优化
    const { auxiliaryEquipments } = props.orderDetail
    if (auxiliaryEquipments && auxiliaryEquipments.length) {
      const ids = auxiliaryEquipments.map((i: any) => i.auxiliaryEquipmentId)
      data.result.forEach((v: any) => {
        if (ids.includes(v.id)) v.checked = true
      })
    }
    data.result.forEach((v: any) => (v.memo = v.memo || ''))
    equipmentList.value = data.result
  } catch (error) {
    console.error('获取库存器材列表失败:', error)
  }
}

// 项目编号更改事件
const projectCodeChange = async (projectCode: string, isFirst?: boolean) => {
  if (oldProjectCode.value === projectCode) return false
  oldProjectCode.value = projectCode

  const projectItem = projectList.value.find((v: any) => v.projectCode === projectCode)
  if (!projectItem) return

  params.value.projectCode = projectItem.projectCode
  params.value.projectName = projectItem.projectName

  if (!isFirst) {
    params.value.equipmentContents = []
    params.value.equipmentIds = []
  }

  try {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = (currentPage as any)?.options || {}
    const orderNo = options.orderNo || ''

    const { data } = await httpPost<{ result: any[] }>('/drsp_elf/informatization/equipment/list', {
      pageNo: 1,
      pageSize: 99999,
      projectCode,
      equipmentName: '',
      brand: '',
      modelNumber: '',
      storeFilter: true,
      orderNo,
    })

    // 使用 Set 提高查找效率
    const selectedIdSet = new Set(params.value.equipmentIds.map((id: any) => String(id)))

    data.result.forEach((item: any) => {
      item.label = item.equipmentName
      item.name = item.equipmentName
      item.id = item.id || item.identity
      item.key = item.id || item.identity
      // 根据 equipmentIds 设置选中状态，同时匹配 id 和 identity
      const idStr = String(item.id)
      const identityStr = item.identity ? String(item.identity) : null
      item.checked = selectedIdSet.has(idStr) || (identityStr && selectedIdSet.has(identityStr))
      item.checkedGroup = item.checked ? ['checked'] : []
      item.settled = true
      item.installQuantity = 1
      item.memo = ''
    })

    inventoryEquipmentList.value = data.result
  } catch (error) {
    console.error('获取信息化器材列表失败:', error)
  }
}

// 初始化参数（从父组件调用）
const initParams = (orderDetail: any) => {
  const {
    equipmentContents,
    auxiliaryEquipments,
    otherSettleEquipments,
    moduleConfig,
    projectCode,
    projectName,
    yidaProjectCode,
    yidaProjectName,
    settledNeed,
  } = orderDetail

  // 设置是否收取客户费用
  params.value.settledNeed = settledNeed || ''

  // 若存在信息化器材列表，需要带入
  if (moduleConfig && moduleConfig.includes('INFORMATIZATION')) {
    getProjectPage()
    if (orderDetail.hasOwnProperty('yidaProjectCode')) {
      params.value.projectCode = yidaProjectCode
      params.value.projectName = yidaProjectName
    } else {
      params.value.projectCode = projectCode
      params.value.projectName = projectName
    }
  }

  // 根据信息化器材列表，若有则填充
  if (equipmentContents && equipmentContents.length) {
    equipmentContents.forEach((v: any) => {
      // 保存原始的 equipmentId 用于后续匹配
      v.originalEquipmentId = v.equipmentId
      // 优先使用 equipmentId，其次使用 id，最后使用 identity
      v.id = v.equipmentId || v.id || v.identity
      v.unit = v.measureUnit
      v.memo = v.memo || ''
      // 初始化 checkbox group 数据
      v.settledGroup = v.settled ? ['settled'] : []
      v.reusedGroup = v.reused ? ['reused'] : []
    })
    // 收集所有可能的 ID（包括 equipmentId、id 和 identity），过滤掉无效值
    const allIds = equipmentContents
      .flatMap((i: any) => [i.equipmentId, i.id, i.identity])
      .filter((id: any) => id != null)
    params.value.equipmentIds = [...new Set(allIds)] // 去重
    params.value.equipmentContents = equipmentContents
  }

  // 根据库存器材列表，若有则填充
  if (auxiliaryEquipments && auxiliaryEquipments.length) {
    auxiliaryEquipments.forEach((v: any) => {
      v.id = v.auxiliaryEquipmentId
      v.memo = v.memo || ''
      // 初始化 checkbox group 数据
      v.settledGroup = v.settled ? ['settled'] : []
      v.reusedGroup = v.reused ? ['reused'] : []
    })
    params.value.auxiliaryIds = auxiliaryEquipments.map((i: any) => i.auxiliaryEquipmentId)
    params.value.auxiliaryEquipments = auxiliaryEquipments
  }

  // 根据结算器材列表，若有则填充
  if (otherSettleEquipments && otherSettleEquipments.length) {
    otherSettleEquipments.forEach((v: any) => {
      v.memo = v.memo || ''
      // 初始化 checkbox group 数据
      v.settledGroup = v.settled ? ['settled'] : []
      v.reusedGroup = v.reused ? ['reused'] : []
    })
    params.value.otherSettleEquipments = otherSettleEquipments
  }

  getEquipmentList()
}

// 处理器材信息（外层调用）
const handleEquipments = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    const submitParams: any = {}

    // 如果没有器材模块权限或者信息化器材列表为空，则不补充器材信息列表
    if (!hasEquipments.value && !hasInformatization.value) {
      return resolve(submitParams)
    }

    // 如果存在器材模块权限，则补充库存器材列表
    if (hasEquipments.value) {
      submitParams.auxiliaryEquipments = params.value.auxiliaryEquipments
    }

    // 如果存在信息化模块权限,则补充信息化器材+结算器材列表+是否同步信息化
    submitParams.settledNeed = params.value.settledNeed // 是否收取客户费用
    if (hasInformatization.value) {
      submitParams.equipmentContents = params.value.equipmentContents
      submitParams.projectCode = params.value.projectCode
      submitParams.projectName = params.value.projectName
    }

    // 如果存在器材模块权限或者信息化模块权限，则补充其他器材信息列表
    if (hasEquipments.value || hasInformatization.value) {
      submitParams.otherSettleEquipments = params.value.otherSettleEquipments
    }

    if (!submitParams.settledNeed) {
      reject({
        custom: true,
        msg: '请选择是否收取客户费用',
      })
    }

    // 如果存在信息化模块权限,并且选择需要结算 校验项目code 必选
    if (hasInformatization.value) {
      if (submitParams.settledNeed === '需要结算' && !submitParams.projectCode) {
        reject({
          custom: true,
          msg: '请选择信息化项目',
        })
      }
    }

    resolve(submitParams)
  })
}

// 初始化
const init = () => {
  if (hasInformatization.value) {
    getProjectPage()
  }
  if (hasEquipments.value) {
    getEquipmentList()
  }
}

// 暴露方法给父组件
defineExpose({
  init,
  initParams,
  handleEquipments,
  params,
})

// 组件挂载时初始化
onMounted(() => {
  init()
})
</script>

<style lang="scss" scoped>
.equipmentList {
  .contentCard {
    margin: 24rpx 32rpx;
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
    padding: 0 40rpx;

    .cell-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx 0rpx;
      border-bottom: 1px solid #f0f0f0;
      background: #fff;

      &:active {
        background: #f8f9fa;
      }

      .cell-title {
        font-size: 28rpx;
        color: #333;
      }

      .cell-value {
        display: flex;
        align-items: center;
        color: #666;
        font-size: 28rpx;

        .cell-arrow {
          margin-left: 8rpx;
          font-size: 32rpx;
          color: #ccc;
        }
      }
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

    .settledNeedCont {
      padding: 20rpx 32rpx; /* 0.2667rem * 75 = 20rpx, 0.4267rem * 75 = 32rpx */

      .title {
        width: 100%;
        padding-bottom: 20rpx; /* 0.2667rem * 75 = 20rpx */
        overflow: hidden;
        color: #323233;
        font-size: 28rpx; /* 0.373333rem * 75 = 28rpx */
        line-height: 48rpx; /* 0.64rem * 75 = 48rpx */

        // 添加必填星号
        &::before {
          content: '*';
          color: #ff4d4f;
          margin-right: 4rpx; /* 0.0533rem * 75 = 4rpx */
        }
      }
    }
  }
}

.row-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.flex-center {
  display: flex;
  align-items: center;
}

// 通用样式类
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
  align-items: flex-end;
  justify-content: space-between;
}

// 自定义标签样式
.custom-tag {
  display: inline-block;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
  color: #fff;
  background-color: #366dfd;
  border-radius: 8rpx;
  margin-left: 130rpx;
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
  // margin: 0 32rpx;
  flex: 1;
  border-bottom: 1rpx solid #e5e5e5;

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

// 新的器材item样式
.equipment-item-new {
  background: #f8f9fa;
  border-radius: 12rpx;
  margin: 16rpx 0;
  padding: 24rpx;
  border: 1rpx solid #e5e5e5;

  .equipment-header {
    margin-bottom: 20rpx;

    .equipment-title {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .equipment-name-text {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
        flex: 1;
        margin-right: 16rpx;
      }

      .equipment-actions {
        display: flex;
        align-items: center;
        gap: 16rpx;

        .memo-icon {
          width: 32rpx;
          height: 32rpx;
        }

        .memo-text {
          font-size: 24rpx;
          color: #666;
        }

        .delete-btn {
          width: 48rpx;
          height: 48rpx;
          background: #ff4757;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;

          .delete-icon {
            font-size: 24rpx;
            color: #fff;
          }
        }
      }
    }
  }

  .equipment-info {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20rpx;

    .info-left {
      flex: 1;
      margin-right: 24rpx;

      .info-row {
        display: flex;
        align-items: center;
        margin-bottom: 8rpx;

        .info-label {
          font-size: 24rpx;
          color: #666;
          min-width: 80rpx;
        }

        .info-value {
          font-size: 24rpx;
          color: #333;
          font-weight: 500;
        }

        .quantity-value {
          color: #ff6b35 !important;
          font-weight: 600;
        }
      }
    }

    .quantity-controls {
      display: flex;
      flex-direction: column;
      gap: 16rpx;

      .quantity-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8rpx;

        .quantity-label {
          font-size: 20rpx;
          color: #666;
        }
      }
    }
  }

  .checkbox-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 8rpx;

      .checkbox-label {
        font-size: 24rpx;
        color: #666;
      }
    }
  }

  .memo-button-section {
    margin-bottom: 16rpx;

    .memo-button {
      display: flex;
      align-items: center;
      gap: 8rpx;
      padding: 12rpx 16rpx;
      background: #f8f9fa;
      border-radius: 8rpx;
      border: 1rpx solid #e5e5e5;
      cursor: pointer;
      transition: all 0.3s ease;

      &:active {
        background: #e9ecef;
      }

      .memo-icon {
        width: 24rpx;
        height: 24rpx;
      }

      .memo-text {
        font-size: 24rpx;
        color: #666;
      }
    }
  }

  .memo-section {
    background: #fff;
    border-radius: 8rpx;
    padding: 16rpx;
    border: 1rpx solid #e5e5e5;

    .memo-label {
      font-size: 24rpx;
      color: #666;
      margin-bottom: 8rpx;
      display: block;
    }

    .memo-content {
      font-size: 24rpx;
      color: #333;
      line-height: 1.5;
    }
  }
}
</style>
