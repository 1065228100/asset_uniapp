<route lang="json5">
{
  style: {
    navigationBarTitleText: '流转单详情',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>
<!-- 备件流转单详情页 -->
<template>
  <view class="flow-order-detail">
    <!-- 页面头部 -->
    <view class="page-header">
      <!-- 订单号和状态标签 -->
      <OrderNoTag :orderDetail="orderDetail" :orderTypeName="orderTypeName" />

      <!-- 流转进度 -->
      <view class="progress-section">
        <uv-steps :current="progressActive" activeColor="#0366ff">
          <template v-if="showConfirmBtn || flowType == 'RETURN_REQUEST'">
            <uv-steps-item title="退回申请"></uv-steps-item>
            <uv-steps-item title="待确认"></uv-steps-item>
            <uv-steps-item title="完成"></uv-steps-item>
          </template>
          <template v-else>
            <uv-steps-item title="申请"></uv-steps-item>
            <uv-steps-item title="分配"></uv-steps-item>
            <uv-steps-item title="待领用"></uv-steps-item>
            <uv-steps-item title="完成"></uv-steps-item>
          </template>
        </uv-steps>
        <view class="company-info">
          <text>{{ orderDetail.providerName || '--' }}</text>
          <text>{{ orderDetail.customerName || '--' }}</text>
        </view>
      </view>
    </view>

    <!-- 页面内容区域 -->
    <view class="page-content">
      <!-- 加载中状态 -->
      <view class="loading-container" v-if="loading && !refreshing">
        <uv-loading-icon mode="circle" color="#1890ff" size="36"></uv-loading-icon>
        <text class="loading-text">加载中...</text>
      </view>

      <template v-else>
        <!-- 申请详情 -->
        <FlowOrderInfo :orderDetail="orderDetail" :isShowCustomerName="false" />

        <!-- 待分配状态 -->
        <template v-if="['READY_ALLOCATION', 'READY_ACCEPTANCE'].includes(orderDetail.status)">
          <!-- 备件清单 -->
          <view class="contentCard" style="border-radius: 16rpx">
            <detailCardTitle title="备件清单">
              <uv-button type="primary" size="mini" @click="handleOneClickAllocation">
                一键分配
              </uv-button>
            </detailCardTitle>
            <view class="desc">
              <view class="i-carbon-information" style="margin-right: 8rpx"></view>
              一键分配，按申请最大值进行分配（分配数≤库存）
            </view>
            <view class="empty-data" v-if="!equipmentContents.length">暂无备件</view>
          </view>

          <!-- 主体内容区域 -->
          <view class="content-wrapper">
            <view class="list-container">
              <view class="stat-desc">备件列表({{ equipmentContents.length }})</view>
              <view class="stock-items">
                <view v-for="item in equipmentContents" :key="item.equipmentId" class="stock-item">
                  <text class="name">{{ item.equipmentName }}</text>
                  <text class="model">{{ item.modelNumber || '--' }}</text>
                  <view class="item-brand">{{ item.brand || '--' }}</view>
                  <view class="item-stock">
                    <view class="stock-info">
                      <text class="label">库存</text>
                      <text class="in-stock">{{ item.canUsedQuantity || 0 }}台</text>
                    </view>
                    <view class="stock-info">
                      <text class="label">申请</text>
                      <text class="out-stock">{{ item.applyQuantity || 0 }}台</text>
                    </view>
                    <view class="stock-info">
                      <text class="label">分配</text>
                      <uv-number-box
                        v-model="item.assignQuantity"
                        :min="0"
                        :max="item.canUsedQuantity"
                        :step="1"
                        :input-width="100"
                        :button-size="30"
                      ></uv-number-box>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view class="other-info">
            <!-- 备注 -->
            <FormInput
              v-model="params.assignMemo"
              type="textarea"
              label="分配备注"
              labelPosition="top"
              textAlign="left"
              :maxlength="120"
            />
            <!-- 附件 -->
            <ImageUpload
              labelPosition="top"
              label="分配附件"
              v-model="params.allocationAttachmentFiles"
              :count="9"
            />
          </view>
        </template>

        <!-- 分配信息状态 -->
        <template v-if="showReceiveInfo">
          <view class="contentCard">
            <detailCardTitle :title="flowType === 'RETURN_REQUEST' ? '确认信息' : '分配信息'" />
            <view class="product-list">
              <view class="product" v-for="(item, index) in equipmentContents" :key="index">
                <view class="product-name">{{ item.equipmentName }}</view>
                <view class="product-brand">
                  {{ item.equipmentModel || item.modelNumber }}
                </view>
                <view class="product-type">
                  {{ item.equipmentBrand || item.brand }}
                </view>
                <view class="bottom-step">
                  <view class="inventory" v-if="flowType !== 'RETURN_REQUEST'">
                    申请： {{ item.applyQuantity || 0 }}
                  </view>
                  <view class="step">
                    {{ flowType === 'RETURN_REQUEST' ? '退回' : '分配' }}：{{
                      item.assignQuantity || 0
                    }}
                  </view>
                </view>
              </view>
            </view>

            <!-- 流转信息 -->
            <template v-if="flowType !== 'RETURN_REQUEST'">
              <ItemLine
                labelWidth="225rpx"
                label="分配备注"
                :content="orderDetail.assignMemo || '--'"
              />
              <ImageItemLine
                labelWidth="225rpx"
                label="分配附件"
                :imgs="orderDetail.allocationAttachmentFiles || []"
              ></ImageItemLine>
              <ItemLine
                labelWidth="225rpx"
                label="分配时间"
                :content="orderDetail.assignTime || '--'"
              />
              <ItemLine
                labelWidth="225rpx"
                label="分配人"
                :content="orderDetail.allocationUserName || '--'"
              />
            </template>
            <template v-else>
              <ItemLine
                labelWidth="225rpx"
                label="确认备注"
                :content="orderDetail.confirmMemo || '--'"
              />
              <ImageItemLine
                labelWidth="225rpx"
                label="确认附件"
                :imgs="orderDetail.confirmAttachmentFiles || []"
              ></ImageItemLine>
            </template>

            <uv-divider></uv-divider>

            <ItemLine
              labelWidth="225rpx"
              label="客户商"
              :content="orderDetail.customerTenantName || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="机构网点"
              :content="orderDetail.customerName || '--'"
            />
          </view>
        </template>

        <!-- 领用信息 -->
        <template v-if="showReceiveInfo && flowType !== 'RETURN_REQUEST'">
          <view class="contentCard">
            <detailCardTitle title="领用信息">
              <uv-button size="mini" type="primary" @click="showEquipmentList = true">
                列表视图
              </uv-button>
            </detailCardTitle>

            <!-- 领用信息 -->
            <ItemLine
              labelWidth="225rpx"
              label="领用备注"
              :content="orderDetail.receiveMemo || '--'"
            />
            <ImageItemLine
              labelWidth="225rpx"
              label="领用附件"
              :imgs="orderDetail.acceptanceAttachmentFiles || []"
            ></ImageItemLine>
            <ItemLine
              labelWidth="225rpx"
              label="领用时间"
              :content="orderDetail.receiveTime || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="领用人"
              :content="orderDetail.acceptanceUserName || '--'"
            />

            <uv-divider></uv-divider>

            <ItemLine
              labelWidth="225rpx"
              label="服务商"
              :content="orderDetail.tenantName || '--'"
            />
            <ItemLine
              labelWidth="225rpx"
              label="服务站点"
              :content="orderDetail.providerName || '--'"
            />
          </view>
        </template>

        <!-- 待确认状态 -->
        <template v-if="showConfirmBtn">
          <!-- 备件清单 -->
          <view class="contentCard" style="border-radius: 16rpx">
            <detailCardTitle title="备件清单" />
            <view class="empty-data" v-if="!equipmentContents.length">暂无备件</view>
          </view>

          <!-- 主体内容区域 -->
          <view class="content-wrapper">
            <view class="list-container">
              <view class="stat-desc">备件列表({{ equipmentContents.length }})</view>
              <view class="stock-items">
                <view v-for="item in equipmentContents" :key="item.equipmentId" class="stock-item">
                  <text class="name">{{ item.equipmentName }}</text>
                  <text class="model">{{ item.modelNumber || '--' }}</text>
                  <view class="item-brand">{{ item.brand || '--' }}</view>
                  <view class="item-stock">
                    <view class="stock-info">
                      <text class="label">退回</text>
                      <text class="out-stock">{{ item.applyQuantity || 0 }}台</text>
                    </view>
                    <view class="stock-info"></view>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view class="other-info">
            <!-- 备注 -->
            <FormInput
              v-model="params.confirmMemo"
              type="textarea"
              label="确认备注"
              labelPosition="top"
              textAlign="left"
              :maxlength="120"
            />
            <!-- 附件 -->
            <ImageUpload
              labelPosition="top"
              label="确认附件"
              v-model="params.confirmAttachmentFiles"
              :count="9"
            />
          </view>
        </template>

        <!-- 备件信息 -->
        <view class="contentCard">
          <detailCardTitle title="备件信息">
            <view class="spare-part-count-tag">
              共 {{ orderDetail.sparePartList?.length || 0 }} 种备件
            </view>
          </detailCardTitle>
          <view
            class="spare-part-list"
            v-if="orderDetail.sparePartList && orderDetail.sparePartList.length"
          >
            <view
              class="spare-part-item"
              v-for="(item, index) in orderDetail.sparePartList"
              :key="index"
            >
              <view class="spare-part-header fbc">
                <view class="spare-part-name">{{ item.productName || '--' }}</view>
                <view class="spare-part-count">× {{ item.applyQuantity || 0 }}</view>
              </view>
              <view class="spare-part-info">
                <ItemLine
                  labelWidth="225rpx"
                  label="备件编码"
                  :content="item.productCode || '--'"
                />
                <ItemLine
                  labelWidth="225rpx"
                  label="备件型号"
                  :content="item.productModel || '--'"
                />
                <ItemLine
                  labelWidth="225rpx"
                  label="备件规格"
                  :content="item.productSpec || '--'"
                />
                <ItemLine
                  labelWidth="225rpx"
                  label="备件品牌"
                  :content="item.productBrand || '--'"
                />
                <ItemLine
                  labelWidth="225rpx"
                  label="备件单位"
                  :content="item.productUnit || '--'"
                />
                <view class="spare-part-status" v-if="item.status">
                  <text class="status-label">状态：</text>
                  <text class="status-value" :style="getSparePartStatusStyle(item.status)">
                    {{ item.statusDesc || getSparePartStatusLabel(item.status) }}
                  </text>
                </view>
              </view>
            </view>
          </view>
          <view class="empty-data" v-else>暂无备件信息</view>
        </view>

        <!-- 流转记录 -->
        <view class="contentCard">
          <detailCardTitle title="流转记录" />
          <view
            class="flow-records"
            v-if="orderDetail.flowRecords && orderDetail.flowRecords.length"
          >
            <view
              class="flow-record-item"
              v-for="(record, index) in orderDetail.flowRecords"
              :key="index"
              :class="{ 'last-item': index === orderDetail.flowRecords.length - 1 }"
            >
              <view class="record-time">{{ record.createTime || '--' }}</view>
              <view class="record-content">
                <view class="record-title">{{ record.title || '--' }}</view>
                <view class="record-desc">{{ record.content || '--' }}</view>
                <ImageItemLine
                  v-if="record.images && record.images.length"
                  :imgs="record.images"
                  label="图片"
                  labelWidth="180rpx"
                />
              </view>
            </view>
          </view>
          <view class="empty-data" v-else>暂无流转记录</view>
        </view>

        <!-- 操作区域 -->
        <view class="contentCard" v-if="showOperationArea">
          <detailCardTitle title="操作" />
          <view class="operation-area">
            <FormInput
              v-model="operationRemark"
              label="操作备注"
              placeholder="请输入操作备注"
              :isRequired="true"
              labelPosition="top"
              :maxlength="200"
            />
            <ImageUpload
              v-model="operationImages"
              label="上传图片"
              :count="9"
              labelPosition="top"
              :disabled="submitting"
            />
          </view>
        </view>
      </template>
    </view>

    <!-- 底部按钮区域 -->
    <template v-if="showAllocationBtn">
      <BottomBtn
        :isShowBack="true"
        :label="bottomBtnConfig.label"
        :disabled="bottomBtnConfig.disabled || submitting"
        @click="handleBottomBtnClick"
      >
        <BottomBtn style="box-shadow: unset" label="退回" @click="handleReturn" />
      </BottomBtn>
    </template>

    <template v-else-if="showConfirmBtn">
      <BottomBtn
        :isShowBack="true"
        :label="bottomBtnConfig.label"
        :disabled="bottomBtnConfig.disabled || submitting"
        @click="handleBottomBtnClick"
      >
        <BottomBtn style="box-shadow: unset" label="退回" @click="handleReturn" />
      </BottomBtn>
    </template>

    <template v-else>
      <BottomBtn
        :label="bottomBtnConfig.label"
        :disabled="bottomBtnConfig.disabled || submitting"
        :isShowBack="showReallocationBtn"
        @click="handleBottomBtnClick"
      />
    </template>

    <!-- 操作成功提示弹窗 -->
    <uv-modal
      ref="successModal"
      :title="successModalTitle"
      :content="successModalContent"
      showCancelButton
      cancelText="返回列表"
      confirmText="查看详情"
      @confirm="handleSuccessConfirm"
      @cancel="handleSuccessCancel"
    ></uv-modal>

    <!-- 设备列表弹窗 -->
    <uv-popup v-model="showEquipmentList" mode="bottom" round>
      <view class="equipment-list">
        <view class="popup-header">
          <view class="title">领用列表</view>
          <view class="i-carbon-close" @click="showEquipmentList = false"></view>
        </view>
        <view class="equipment-content">
          <view class="equipment-table">
            <table>
              <thead>
                <tr>
                  <th style="width: 40%">名称</th>
                  <th style="width: 40%">型号</th>
                  <th style="width: 20%">领用数</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in equipmentContents" :key="index">
                  <td>{{ item.equipmentName }}</td>
                  <td>{{ item.modelNumber }}</td>
                  <td>{{ item.assignQuantity || 0 }}</td>
                </tr>
              </tbody>
            </table>
          </view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import OrderNoTag from './components/orderNoTag.vue'
import FlowOrderInfo from './components/FlowOrderInfo.vue'
import detailCardTitle from './components/detailCardTitle.vue'
import ItemLine from '@/components/itemLine/index.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import FormInput from '@/components/form/formInput.vue'
import ImageUpload from '@/components/form/imageUpload.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpGet, httpPost } from '@/utils/http'

// 页面参数
const orderDetail = ref({
  id: '', // 添加id字段
  orderNo: '',
  status: '',
  statusDesc: '',
  customerName: '',
  customerTenantName: '',
  sceneName: '',
  flowTypeDesc: '',
  groupCount: 0,
  applyQuantity: 0,
  memo: '',
  createTime: '',
  tenantName: '',
  providerName: '',
  creatorName: '',
  creatorPhone: '',
  isCreator: false,
  sparePartList: [],
  flowRecords: [],
  // 分配信息
  assignMemo: '',
  assignTime: '',
  allocationUserName: '',
  allocationAttachmentFiles: [],
  // 领用信息
  receiveMemo: '',
  receiveTime: '',
  acceptanceUserName: '',
  acceptanceAttachmentFiles: [],
  // 确认信息
  confirmMemo: '',
  confirmAttachmentFiles: [],
  // 备件内容
  equipmentContents: [],
})

const orderTypeName = ref('备件流转')
const operationRemark = ref('')
const operationImages = ref([])
const bottomBtnConfig = reactive({
  label: '确定',
  disabled: false,
})

// 加载状态
const loading = ref(false)
// 提交状态
const submitting = ref(false)
// 下拉刷新状态
const refreshing = ref(false)
// 表单验证状态
const formValid = ref(true)
// 成功弹窗
const successModal = ref(null)
const successModalTitle = ref('操作成功')
const successModalContent = ref('')
// 流转进度
const progressActive = ref(0)
// 参数
const params = reactive({
  assignMemo: '', // 分配备注
  allocationAttachmentFiles: [], // 分配附件
  confirmMemo: '', // 确认备注
  confirmAttachmentFiles: [], // 确认附件
})
// 设备列表弹窗
const showEquipmentList = ref(false)

// 备件状态枚举
const sparePartStatus = {
  PENDING: { label: '待处理', color: '#666666', background: '#F1F1F1' },
  ALLOCATED: { label: '已分配', color: '#52C41A', background: '#F6FFED' },
  IN_TRANSIT: { label: '运输中', color: '#1890FF', background: '#E6F7FF' },
  DELIVERED: { label: '已送达', color: '#52C41A', background: '#F6FFED' },
  RECEIVED: { label: '已接收', color: '#52C41A', background: '#F6FFED' },
  REJECTED: { label: '已拒绝', color: '#F5222D', background: '#FFF1F0' },
}

// 计算属性
// 流转类型
const flowType = computed(() => {
  return orderDetail.value?.flowType
})

// 是否显示确认按钮
const showConfirmBtn = computed(() => {
  return orderDetail.value?.status === 'READY_CONFIRM'
})

// 是否显示分配按钮
const showAllocationBtn = computed(() => {
  return orderDetail.value?.status === 'READY_ALLOCATION'
})

// 是否显示重新分配按钮
const showReallocationBtn = computed(() => {
  return orderDetail.value?.status === 'READY_ACCEPTANCE'
})

// 是否显示接收信息
const showReceiveInfo = computed(() => {
  return orderDetail.value?.status === 'FINISH'
})

// 获取备件列表
const equipmentContents = computed(() => {
  return orderDetail.value?.equipmentContents || []
})

// 获取页面参数
const getPageParams = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage?.options || {}
  return {
    orderId: options.id || '',
    orderNo: options.orderNo || '',
  }
}

// 下拉刷新
// const onRefresh = () => {
//   getOrderDetail().finally(() => {
//     setTimeout(() => {
//       refreshing.value = false
//     }, 1000)
//   })
// }

// 获取订单详情
const getOrderDetail = async () => {
  const params = getPageParams()
  if (!params.orderId && !params.orderNo) {
    uni.showToast({
      title: '参数错误',
      icon: 'none',
    })
    return Promise.reject(new Error('参数错误'))
  }

  try {
    if (!refreshing.value) {
      loading.value = true
    }

    const res = await httpGet('/api/sparePart/flow/detail', {
      id: params.orderId,
      orderNo: params.orderNo,
    })

    loading.value = false

    if (res.code === 0) {
      const data = res.data || {}

      // 设置数据
      orderDetail.value = data

      // 设置分配备注和附件
      params.assignMemo = data.assignMemo || ''
      params.allocationAttachmentFiles = data.allocationAttachmentFiles || []

      // 设置确认备注和附件
      params.confirmMemo = data.confirmMemo || ''
      params.confirmAttachmentFiles = data.confirmAttachmentFiles || []

      // 计算流程进度
      calculateProgress(data.status)

      // 更新底部按钮配置
      updateBottomBtnConfig()

      return Promise.resolve(data)
    } else {
      uni.showToast({
        title: res.msg || '获取详情失败',
        icon: 'none',
      })
      return Promise.reject(new Error(res.msg || '获取详情失败'))
    }
  } catch (error) {
    loading.value = false
    console.error('获取订单详情失败', error)
    uni.showToast({
      title: '网络异常，请稍后重试',
      icon: 'none',
    })
    return Promise.reject(error)
  }
}

// 计算流程进度
const calculateProgress = (status) => {
  // 根据状态设置流程进度
  // 0: 申请, 1: 分配, 2: 流转中, 3: 完成
  switch (status) {
    // 申请阶段 - 进度0
    case 'APPLYING': // 申请中
    case 'BACK': // 已退回
      progressActive.value = 0
      break

    // 分配阶段 - 进度1
    case 'READY_ALLOCATION': // 待分配
    case 'ASSIGNING': // 分配中
    case 'READY_CONFIRM': // 待确认
      progressActive.value = 1
      break

    // 流转阶段 - 进度2
    case 'READY_ACCEPTANCE': // 待领用
    case 'FLOWING': // 流转中
      progressActive.value = 2
      break

    // 完成阶段 - 进度3
    case 'FINISH': // 已完成
    case 'COMPLETED':
      progressActive.value = 3
      break

    default:
      console.warn('未知状态:', status)
      progressActive.value = 0
  }
}

// 更新底部按钮配置
const updateBottomBtnConfig = () => {
  // 根据订单状态设置底部按钮
  const status = orderDetail.value?.status

  switch (status) {
    case 'READY_ALLOCATION': // 待分配
      bottomBtnConfig.label = '分配提交'
      bottomBtnConfig.disabled = false
      break
    case 'READY_ACCEPTANCE': // 待领用
      bottomBtnConfig.label = '重新分配'
      bottomBtnConfig.disabled = false
      break
    case 'READY_CONFIRM': // 待确认
      bottomBtnConfig.label = '确认'
      bottomBtnConfig.disabled = false
      break
    case 'APPLYING': // 申请中
      bottomBtnConfig.label = '返回'
      bottomBtnConfig.disabled = false
      break
    default:
      bottomBtnConfig.label = '返回'
      bottomBtnConfig.disabled = false
  }
}

// 底部按钮点击事件
const handleBottomBtnClick = () => {
  if (submitting.value) return

  const status = orderDetail.value?.status

  switch (status) {
    case 'READY_ALLOCATION': // 待分配
      handleSubmitAllocation()
      break
    case 'READY_ACCEPTANCE': // 待领用
      handleReallocation()
      break
    case 'READY_CONFIRM': // 待确认
      handleConfirm()
      break
    default:
      goBack()
  }
}

// 构建请求数据
const buildRequestData = (operationType) => {
  return {
    orderNo: orderDetail.value.orderNo,
    warehouseId: orderDetail.value.warehouseId,
    flowType: orderDetail.value.flowType,
    operationType,
    memo: orderDetail.value.memo,
    assignMemo: params.assignMemo,
    attachmentFiles: orderDetail.value.attachmentFiles || [],
    allocationAttachmentFiles: params.allocationAttachmentFiles || [],
    equipmentContents: equipmentContents.value.map((item) => ({
      ...item,
    })),
    receiveMemo: params.confirmMemo,
    acceptanceAttachmentFiles: params.confirmAttachmentFiles || [],
  }
}

// 提交分配
const handleSubmitAllocation = async () => {
  if (!validateForm()) return

  uni.showModal({
    title: '提示',
    content: '确认提交分配？',
    success: async (res) => {
      if (res.confirm) {
        try {
          submitting.value = true
          // 使用uni.showLoading替代showLoading
          uni.showLoading({ title: '提交中...' })

          const requestData = buildRequestData('ALLOCATION')
          const res = await httpPost('/api/sparePart/flow/allocation', requestData)

          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false

          if (res.code === 0) {
            successModalTitle.value = '分配提交成功'
            successModalContent.value = '备件流转单已成功分配'
            successModal.value?.open()
            getOrderDetail()
          } else {
            uni.showToast({
              title: res.msg || '操作失败',
              icon: 'none',
            })
          }
        } catch (error) {
          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false
          console.error('分配提交失败', error)
          uni.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none',
          })
        }
      }
    },
  })
}

// 重新分配
const handleReallocation = async () => {
  uni.showModal({
    title: '提示',
    content: '确认重新分配？',
    success: async (res) => {
      if (res.confirm) {
        try {
          submitting.value = true
          // 使用uni.showLoading替代showLoading
          uni.showLoading({ title: '提交中...' })

          const requestData = buildRequestData('REALLOCATION')
          const res = await httpPost('/api/sparePart/flow/reallocation', requestData)

          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false

          if (res.code === 0) {
            successModalTitle.value = '重新分配成功'
            successModalContent.value = '备件流转单已重新分配'
            successModal.value?.open()
            getOrderDetail()
          } else {
            uni.showToast({
              title: res.msg || '操作失败',
              icon: 'none',
            })
          }
        } catch (error) {
          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false
          console.error('重新分配失败', error)
          uni.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none',
          })
        }
      }
    },
  })
}

// 确认
const handleConfirm = async () => {
  if (!validateForm()) return

  uni.showModal({
    title: '提示',
    content: '确认提交？',
    success: async (res) => {
      if (res.confirm) {
        try {
          submitting.value = true
          // 使用uni.showLoading替代showLoading
          uni.showLoading({ title: '提交中...' })

          const requestData = buildRequestData('CONFIRM')
          const res = await httpPost('/api/sparePart/flow/confirm', requestData)

          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false

          if (res.code === 0) {
            successModalTitle.value = '确认成功'
            successModalContent.value = '备件流转单已确认完成'
            successModal.value?.open()
            getOrderDetail()
          } else {
            uni.showToast({
              title: res.msg || '操作失败',
              icon: 'none',
            })
          }
        } catch (error) {
          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false
          console.error('确认失败', error)
          uni.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none',
          })
        }
      }
    },
  })
}

// 退回
const handleReturn = async () => {
  uni.showModal({
    title: '提示',
    content: '确认退回该流转单？',
    success: async (res) => {
      if (res.confirm) {
        try {
          submitting.value = true
          // 使用uni.showLoading替代showLoading
          uni.showLoading({ title: '提交中...' })

          const requestData = buildRequestData('BACK')
          const res = await httpPost('/api/sparePart/flow/back', requestData)

          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false

          if (res.code === 0) {
            uni.showToast({
              title: '退回成功',
              icon: 'success',
            })

            // 返回上一页
            setTimeout(() => {
              goBack()
            }, 1500)
          } else {
            uni.showToast({
              title: res.msg || '操作失败',
              icon: 'none',
            })
          }
        } catch (error) {
          // 使用uni.hideLoading替代hideLoading
          uni.hideLoading()
          submitting.value = false
          console.error('退回失败', error)
          uni.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none',
          })
        }
      }
    },
  })
}

// 验证表单
const validateForm = () => {
  if (!operationRemark.value.trim()) {
    uni.showToast({
      title: '请输入操作备注',
      icon: 'none',
    })
    return false
  }

  if (operationRemark.value.length > 200) {
    uni.showToast({
      title: '备注不能超过200字',
      icon: 'none',
    })
    return false
  }

  return true
}

// 一键分配
const handleOneClickAllocation = () => {
  equipmentContents.value.forEach((item) => {
    item.assignQuantity = item.applyQuantity || 0
  })
  uni.showToast({
    title: '一键分配完成',
    icon: 'none',
  })
}

// 返回上一页
const goBack = () => {
  uni.navigateBack()
}

// 获取备件状态标签
const getSparePartStatusLabel = (status) => {
  return sparePartStatus[status]?.label || status || '--'
}

// 获取备件状态样式
const getSparePartStatusStyle = (status) => {
  const statusConfig = sparePartStatus[status] || {
    color: '#666666',
    background: '#F1F1F1',
  }
  return {
    color: statusConfig.color,
    backgroundColor: statusConfig.background,
  }
}

// 是否显示操作区域
const showOperationArea = computed(() => {
  // 根据订单状态判断是否需要显示操作区域
  const status = orderDetail.value?.status
  return ['READY_CONFIRM', 'READY_ACCEPTANCE'].includes(status)
})

// 成功弹窗确认按钮
const handleSuccessConfirm = () => {
  successModal.value?.close()
  // 刷新页面
  getOrderDetail()
}

// 成功弹窗取消按钮
const handleSuccessCancel = () => {
  successModal.value?.close()
  // 返回列表页
  goBack()
}

// 页面加载时获取数据
onMounted(() => {
  getOrderDetail()
})
</script>

<style lang="scss" scoped>
.flow-order-detail {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 144rpx;

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60rpx 0;

    .loading-text {
      margin-top: 20rpx;
      font-size: 28rpx;
      color: #999;
    }
  }

  .page-header {
    padding: 20rpx 0;
  }

  .page-content {
    padding: 0 0 30rpx;
  }

  .contentCard {
    margin: 20rpx 32rpx;
    padding: 30rpx;
    background-color: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  }

  .empty-data {
    padding: 30rpx 0;
    text-align: center;
    color: #999;
    font-size: 28rpx;
  }

  .spare-part-count-tag {
    font-size: 24rpx;
    color: #999;
    background-color: #f5f5f5;
    padding: 4rpx 12rpx;
    border-radius: 20rpx;
  }

  .progress-section {
    margin: 20rpx 32rpx;
    border-radius: 16rpx;
    background-color: #fff;
    padding: 30rpx 20rpx;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);

    .company-info {
      display: flex;
      justify-content: space-between;
      padding: 20rpx 30rpx 0;
      font-size: 24rpx;
      color: #666;
    }
  }

  .spare-part-list {
    .spare-part-item {
      margin-bottom: 30rpx;
      padding-bottom: 30rpx;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }

      .spare-part-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20rpx;

        .spare-part-name {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }

        .spare-part-count {
          font-size: 28rpx;
          color: #666;
        }
      }

      .spare-part-status {
        margin-top: 20rpx;
        display: flex;
        align-items: center;

        .status-label {
          font-size: 28rpx;
          color: #999;
          margin-right: 10rpx;
        }

        .status-value {
          font-size: 28rpx;
          padding: 4rpx 12rpx;
          border-radius: 6rpx;
        }
      }
    }
  }

  .flow-records {
    .flow-record-item {
      position: relative;
      padding-left: 30rpx;
      margin-bottom: 30rpx;

      &::before {
        content: '';
        position: absolute;
        left: 10rpx;
        top: 30rpx;
        width: 10rpx;
        height: 10rpx;
        background-color: #1890ff;
        border-radius: 50%;
        z-index: 1;
      }

      &::after {
        content: '';
        position: absolute;
        left: 14rpx;
        top: 40rpx;
        width: 2rpx;
        height: calc(100% + 30rpx);
        background-color: #e8e8e8;
      }

      &.last-item::after {
        display: none;
      }

      .record-time {
        font-size: 24rpx;
        color: #999;
        margin-bottom: 10rpx;
      }

      .record-content {
        background-color: #f8f8f8;
        padding: 20rpx;
        border-radius: 8rpx;

        .record-title {
          font-size: 28rpx;
          font-weight: bold;
          color: #333;
          margin-bottom: 10rpx;
        }

        .record-desc {
          font-size: 28rpx;
          color: #666;
          line-height: 1.5;
        }
      }
    }
  }

  .operation-area {
    padding: 20rpx 0;
  }

  .desc {
    font-size: 28rpx;
    margin-top: 10rpx;
    color: #999;
    display: flex;
    align-items: center;
  }

  .content-wrapper {
    margin: 20rpx 32rpx 0;
    background-color: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);

    .list-container {
      flex: 1;
      background: #fff;
      padding: 20rpx;

      .stat-desc {
        font-size: 28rpx;
        margin: 10rpx 0;
        font-weight: bold;
        color: #333;
      }

      .stock-items {
        .stock-item {
          display: flex;
          flex-direction: column;
          padding: 24rpx 32rpx;
          border-bottom: 1rpx solid #f0f0f0;
          background: #f6faff;
          margin-bottom: 12rpx;
          border-radius: 8rpx;

          .name {
            font-size: 32rpx;
            font-weight: 500;
            color: #333;
          }

          .model {
            font-size: 28rpx;
            color: #666;
            margin-top: 16rpx;
            margin-bottom: 16rpx;
          }

          .item-brand {
            font-size: 28rpx;
            color: #666;
            margin-bottom: 16rpx;
          }

          .item-stock {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .stock-info {
              font-size: 28rpx;
              display: flex;
              align-items: center;

              .label {
                color: #666;
                margin-right: 8rpx;
              }

              .in-stock {
                color: #07c160;
              }
              .out-stock {
                color: #ff976a;
              }
              .total-stock {
                color: #207df5;
              }
            }
          }
        }
      }
    }
  }

  .other-info {
    margin: 20rpx 32rpx;
    background-color: #fff;
    border-radius: 16rpx;
    padding: 30rpx;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  }

  .product-list {
    .product {
      box-sizing: border-box;
      padding: 20rpx 40rpx;
      margin-top: 20rpx;
      background-color: #e2f0fe;
      font-size: 24rpx;
      color: #999;
      position: relative;
      border-radius: 8rpx;

      .product-name {
        font-size: 28rpx;
        font-weight: 600;
        margin-bottom: 10rpx;
        color: #000;
      }

      .product-brand {
        margin-bottom: 10rpx;
      }

      .product-type {
        margin-bottom: 10rpx;
      }

      .bottom-step {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .inventory {
          margin-left: 300rpx;
          color: #ff9500;
        }

        .step {
          display: flex;
          align-items: center;
          color: #1890ff;
        }
      }
    }
  }

  .equipment-list {
    max-height: 90vh;
    min-height: 60vh;

    .popup-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 32rpx;
      border-bottom: 1rpx solid #eee;

      .title {
        font-size: 32rpx;
        font-weight: 500;
        color: #333;
      }
    }

    .equipment-content {
      padding: 0;
      height: calc(60vh - 88rpx);
      max-height: calc(90vh - 88rpx);
      overflow-y: auto;

      .equipment-table {
        width: 100%;

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: center;

          th,
          td {
            padding: 24rpx 16rpx;
            font-size: 28rpx;
            border-bottom: 1rpx solid #eee;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          th {
            background: #f5f5f5;
            color: #666;
            font-weight: normal;
            text-align: left;
            padding-left: 32rpx;
          }

          td {
            color: #333;
            background: #fff;
            text-align: left;
            padding-left: 32rpx;
          }

          th:last-child,
          td:last-child {
            text-align: right;
            padding-right: 32rpx;
          }
        }
      }
    }
  }
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
