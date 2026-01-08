<template>
  <view class="selectEngineer contentCard">
    <view class="detail-title">派单信息</view>
    <!-- Tab切换 -->
    <view class="tab-container">
      <uv-tabs v-model="activeTab" :list="tabList" lineWidth="40" @change="onTabChange"></uv-tabs>
    </view>

    <!-- 选择工程师标签页 -->
    <view v-show="activeTab === 0">
      <view>
        <!-- 事项单需要选择服务站 -->
        <view class="selectEngineer-titleBox fbc" @click="openPopup">
          <view class="selectEngineer-title">{{ orgInfo.name }}</view>
          <view class="i-carbon-chevron-right selectEngineer-titleIcon" />
        </view>
        <view class="engineerList" v-if="!loading">
          <template v-if="engineerList.length">
            <view class="engineerList-item fbc" v-for="item in engineerList" :key="item.userNo">
              <view class="fc">
                <view class="engineer-checkbox fcc" @click="checkItem(item)">
                  <view
                    class="i-carbon-checkmark-filled"
                    :style="{
                      color: engineerUserNos.includes(item.userNo) ? '#1989fa' : '#cccccc',
                      fontSize: '40rpx',
                    }"
                  />
                </view>
                <image
                  class="engineer-avatar"
                  :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
                  alt=""
                />
                <view>
                  <text class="engineer-name">{{ item.name }}</text>
                  <text class="engineer-phone">{{ item.phone }}</text>
                </view>
              </view>
              <text
                class="cancelOwner"
                v-if="ownerUserNo === item.userNo"
                @click="setOwner(item, false)"
              >
                取消设置
              </text>
              <text class="ownerUserNo" v-else @click="setOwner(item, true)">设置为负责人</text>
            </view>
          </template>
          <uv-empty v-else mode="search" text="请到管理站添加工程师" />
        </view>
        <view v-else class="fcc" style="width: 100%; height: 200rpx">
          <uv-loading-page loading />
        </view>
      </view>
    </view>

    <!-- 选择车辆标签页 -->
    <view v-if="showCarTab" v-show="activeTab === 1">
      <view class="carList" v-if="!carLoading">
        <template v-if="carList.length">
          <view class="carList-item fbc" v-for="item in carList" :key="item.carId">
            <view class="fc">
              <view class="car-checkbox fcc" @click="checkCar(item)">
                <view
                  class="i-carbon-checkmark-filled"
                  :style="{
                    color: selectedCarIds.includes(item.carId) ? '#1989fa' : '#cccccc',
                    fontSize: '40rpx',
                  }"
                />
              </view>
              <view class="car-info">
                <text class="car-name">
                  {{ item.licensePlateNum || '--' }}
                </text>
                <text class="car-desc" v-if="item.statusName">
                  {{ item.statusName }}
                </text>
              </view>
            </view>
          </view>
        </template>
        <uv-empty v-else mode="search" text="暂无车辆信息" />
      </view>
      <view v-else class="fcc" style="width: 100%; height: 200rpx">
        <uv-loading-page loading />
      </view>
    </view>

    <OrgPopup
      :show="isShowPopup"
      :orgId="selectOrgId"
      position="bottom"
      defaultTitle="选择服务站"
      @onConfirm="changeOrg"
      @alertClose="handleAlertClose"
      :dataList="treeData"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import { findNodeByField } from '@/utils/index'
import OrgPopup from '@/components/form/orgPicker/components/orgPopup.vue'

// 定义组件名称
defineOptions({
  name: 'selectEngineer',
})

// 定义props
interface OrderDetail {
  orderNo: string
  providerId?: string
  [key: string]: any
}

interface OrgItem {
  id: string
  name: string
  [key: string]: any
}

interface EngineerItem {
  userNo: string
  name: string
  phone: string
  [key: string]: any
}

interface Props {
  orderDetail: OrderDetail
  orgTree: OrgItem[]
  showCarTab?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showCarTab: true,
})

// 定义emits
const emit = defineEmits<{
  change: [data: { engineerUserList: EngineerItem[]; ownerUserNo: string }]
  setInfo: [org: OrgItem]
  carChange: [data: { selectedCars: CarItem[] }]
  tabChange: [activeTab: number]
}>()

// 响应式数据
const ownerUserNo = ref('')
const checked = ref(false)
const currentOrg = ref<OrgItem>({} as OrgItem)
const engineerList = ref<EngineerItem[]>([])
const loading = ref(false)
const engineerUserList = ref<EngineerItem[]>([])
const engineerUserNos = ref<string[]>([])
const orgName = ref('')
const isShowPopup = ref(false)
const treeData = ref<OrgItem[]>([]) // 树数据
const selectOrgId = ref('') // 选中的组织id

// Tab相关数据
const activeTab = ref(0) // 默认显示选择工程师
const showCarTab = computed(() => props.showCarTab !== false)
const tabList = computed(() => {
  if (showCarTab.value) {
    return [{ name: '选择工程师' }, { name: '选择车辆' }]
  }
  return [{ name: '选择工程师' }]
})

// 车辆相关数据
const carList = ref<CarItem[]>([])
const carLoading = ref(false)
const selectedCarIds = ref<string[]>([])
const selectedCars = ref<CarItem[]>([])

// 车辆项接口定义
interface CarItem {
  carId: string
  licensePlateNum?: string
  status?: string
  statusName?: string
  [key: string]: any
}

// 计算属性
const orgInfo = computed(() => {
  if (currentOrg.value?.name) {
    return currentOrg.value
  } else {
    return treeData.value[0] || { id: '', name: '' }
  }
})

// 监听器
watch(
  () => engineerUserList.value,
  () => {
    emit('change', {
      engineerUserList: engineerUserList.value,
      ownerUserNo: ownerUserNo.value,
    })
  },
)

watch(
  () => ownerUserNo.value,
  () => {
    emit('change', {
      engineerUserList: engineerUserList.value,
      ownerUserNo: ownerUserNo.value,
    })
  },
)

// 方法
const getEngineerrecommend = async () => {
  loading.value = true
  try {
    const { data } = await httpGet('/drsp_elf/engineer/recommend', {
      providerId: props.orderDetail.providerId,
      orderNo: props.orderDetail.orderNo,
    })
    const dataObj = data as any
    engineerList.value = dataObj?.result || []
  } catch (error) {
    console.error('获取工程师推荐失败:', error)
    engineerList.value = []
  } finally {
    loading.value = false
  }
}

const checkItem = (item: EngineerItem) => {
  const index = engineerUserNos.value.indexOf(item.userNo)
  if (index !== -1) {
    engineerUserNos.value.splice(index, 1)
    engineerUserList.value.splice(index, 1)
  } else {
    // 选择工程师时，清空已选车辆
    selectedCarIds.value = []
    selectedCars.value = []
    emit('carChange', {
      selectedCars: [],
    })

    engineerUserNos.value.push(item.userNo)
    engineerUserList.value.push(item)
  }
  if (item.userNo === ownerUserNo.value) {
    ownerUserNo.value = ''
  }
}

// 设置负责人
const setOwner = (item: EngineerItem, isSet: boolean) => {
  if (isSet) {
    // 设置负责人时，清空已选车辆
    selectedCarIds.value = []
    selectedCars.value = []
    emit('carChange', {
      selectedCars: [],
    })

    const index = engineerUserNos.value.indexOf(item.userNo)
    if (index === -1) {
      engineerUserNos.value.push(item.userNo)
      engineerUserList.value.push(item)
    }
  }
  ownerUserNo.value = isSet ? item.userNo : ''
}

const changeOrg = (e: OrgItem) => {
  console.log('changeOrg', e)
  // 切换机构清空已选人员列表
  engineerUserNos.value = []
  engineerUserList.value = []
  ownerUserNo.value = ''
  emit('change', {
    engineerUserList: engineerUserList.value,
    ownerUserNo: ownerUserNo.value,
  })
  // 切换机构更换机构信息
  emit('setInfo', e)
  currentOrg.value = e
  getEngineerrecommend()
}

/**
 * 获取选择树的数据
 */
const getTreeData = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/provider/child_tree')
    const resObj = (data as any) || {}
    treeData.value = resObj.result || []
    currentOrg.value = findNodeByField(treeData.value, 'id', props.orderDetail.providerId) || {}
    selectOrgId.value = currentOrg.value?.id || ''
    // 获取组织树数据后，再获取工程师推荐
    getEngineerrecommend()
  } catch (e) {
    console.log(e)
  }
}

// 打开弹窗
const openPopup = () => {
  isShowPopup.value = true
}

// 处理弹窗关闭事件
const handleAlertClose = (value: boolean) => {
  isShowPopup.value = value
}

watch(
  () => showCarTab.value,
  (val) => {
    if (!val && activeTab.value === 1) {
      activeTab.value = 0
      emit('tabChange', 0)
    }
  },
)

// Tab切换事件
const onTabChange = (item: any) => {
  const index = typeof item === 'object' && item !== null ? item.index : item
  activeTab.value = index

  // 触发tab切换事件，通知父组件
  emit('tabChange', index)

  // 切换到选择车辆标签时，获取车辆列表
  if (index === 1 && carList.value.length === 0 && showCarTab.value) {
    getCarList()
  }
}

// 获取车辆列表
const getCarList = async () => {
  carLoading.value = true
  try {
    const params: any = {
      orderNo: props.orderDetail.orderNo,
    }

    // 如果orderDetail中有repairCarId和repairCarNumber，添加到参数中
    if (props.orderDetail.repairCarId) {
      params.repairCarId = props.orderDetail.repairCarId
    }
    if (props.orderDetail.repairCarNumber) {
      params.repairCarNumber = props.orderDetail.repairCarNumber
    }

    const { data } = await httpPost('/drsp_asset/car/list', { ...params, status: 'IN_USE' })

    // 处理返回数据，兼容不同的数据结构
    if (data) {
      if (Array.isArray(data)) {
        carList.value = data
      } else {
        const dataObj = data as any
        if (Array.isArray(dataObj.result)) {
          carList.value = dataObj.result
        } else if (Array.isArray(dataObj.records)) {
          carList.value = dataObj.records
        } else if (Array.isArray(dataObj.list)) {
          carList.value = dataObj.list
        } else {
          carList.value = []
        }
      }
    } else {
      carList.value = []
    }
  } catch (error) {
    console.error('获取车辆列表失败:', error)
    carList.value = []
  } finally {
    carLoading.value = false
  }
}

// 选择车辆（单选模式：只能选择一辆车）
const checkCar = (item: CarItem) => {
  const carId = item.carId || ''
  if (!carId) return

  const index = selectedCarIds.value.indexOf(carId)
  if (index !== -1) {
    // 取消选择（如果点击已选中的车辆，则取消选择）
    selectedCarIds.value = []
    selectedCars.value = []
  } else {
    // 选择车辆时，清空已选择的工程师和负责人
    engineerUserNos.value = []
    engineerUserList.value = []
    ownerUserNo.value = ''

    // 触发工程师选择变化事件（清空）
    emit('change', {
      engineerUserList: [],
      ownerUserNo: '',
    })

    // 选择车辆（单选：先清空之前的选择，再选择当前车辆）
    selectedCarIds.value = [carId]
    selectedCars.value = [item]
  }

  // 触发车辆选择变化事件
  emit('carChange', {
    selectedCars: selectedCars.value,
  })
}

// 生命周期
onMounted(() => {
  getTreeData()
})
</script>

<style lang="scss" scoped>
.selectEngineer {
  padding-top: 40rpx;
  margin-top: 20rpx;
  color: #333;

  .selectEngineer-titleBox {
    .selectEngineer-title {
      font-size: 36rpx;
      color: #333;
      font-family: PingFangSC-Bold;
    }

    .selectEngineer-titleIcon {
      font-size: 32rpx;
    }
  }

  .engineerList {
    padding-top: 40rpx;

    .engineerList-item {
      padding: 40rpx 32rpx 32rpx;
      background-color: #f8f9ff;
      margin-bottom: 20rpx;

      .engineer-checkbox {
        width: 80rpx;
        height: 100rpx;
      }

      .engineer-avatar {
        width: 100rpx;
        height: 100rpx;
      }

      .engineer-name {
        display: block;
        font-size: 34rpx;
        font-family: PingFangSC-Bold;
      }

      .engineer-phone {
        font-size: 24rpx;
        padding: 8rpx;
      }
    }
  }

  .ownerUserNo {
    min-width: 180rpx;
    font-size: 24rpx;
    color: #007bff;
    text-align: right;
    font-weight: 700;
    text-decoration: underline;
  }

  .cancelOwner {
    min-width: 180rpx;
    font-size: 24rpx;
    text-align: right;
    font-weight: 700;
    color: #666;
    text-decoration: underline;
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    padding-bottom: 32rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #1770ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }

  .tab-container {
    margin-bottom: 32rpx;
  }

  .carList {
    padding-top: 40rpx;

    .carList-item {
      padding: 40rpx 32rpx 32rpx;
      background-color: #f8f9ff;
      margin-bottom: 20rpx;

      .car-checkbox {
        width: 80rpx;
        height: 100rpx;
      }

      .car-info {
        margin-left: 20rpx;

        .car-name {
          display: block;
          font-size: 34rpx;
          font-family: PingFangSC-Bold;
          color: #333;
        }

        .car-desc {
          display: block;
          font-size: 24rpx;
          color: #666;
          padding: 8rpx 0;
        }
      }
    }
  }
}

/* 通用flex布局类 */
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

.contentCard {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 16rpx;
}
</style>
