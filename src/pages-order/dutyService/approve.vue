<route lang="json5">
{
  style: {
    navigationBarTitleText: '审核',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="approve-page">
    <uv-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit">
      <view class="content-wrapper">
        <!-- 绩效信息 -->
        <view class="content-card">
          <view class="card-title">绩效信息</view>
          <view class="row">
            <FormSelect
              v-model="form.performanceValue"
              label="绩效值"
              placeholder="请选择绩效值"
              :isRequired="true"
              prop="performanceValue"
              labelPosition="left"
              :border="'none'"
              :borderBottom="true"
              labelWidth="120"
              :options="performanceTypeOptions"
              keyName="typeName"
              valKey="id"
              :useObjectValue="false"
              @change="onPerformanceValueChange"
            />
          </view>
          <view class="row current-performance" v-if="currentPerformance !== null">
            <text class="label">当前绩效：</text>
            <text class="value">¥{{ currentPerformance.toFixed(2) }}</text>
          </view>
        </view>

        <!-- 奖惩信息 -->
        <view class="content-card">
          <view class="card-title">奖惩信息</view>
          <view class="reward-header">
            <text class="tips">可根据情况对工程师进行奖励或惩罚</text>
            <uv-button
              type="primary"
              size="small"
              :customStyle="{
                height: '60rpx',
                lineHeight: '60rpx',
                borderRadius: '8rpx',
                padding: '0 24rpx',
              }"
              @click="openRewardPopup"
            >
              +添加奖惩
            </uv-button>
          </view>

          <view v-if="form.rewards.length" class="reward-list">
            <view v-for="(item, index) in form.rewards" :key="index" class="reward-item">
              <view class="reward-info">
                <text class="name">{{ item.name }}</text>
                <text
                  class="amount"
                  :class="{
                    'amount-plus': item.amount > 0,
                    'amount-minus': item.amount < 0,
                  }"
                >
                  {{ item.amount > 0 ? `+¥${item.amount}` : `-¥${Math.abs(item.amount)}` }}
                </text>
              </view>
              <view class="reward-remark" v-if="item.remark">备注：{{ item.remark }}</view>
              <view class="reward-actions">
                <text class="action-text" @click="editReward(index)">编辑</text>
                <text class="divider">|</text>
                <text class="action-text danger" @click="removeReward(index)">删除</text>
              </view>
            </view>
          </view>
          <view v-else class="reward-empty">暂未添加奖惩信息</view>
        </view>

        <!-- 最终绩效值 -->
        <view
          class="content-card"
          v-if="finalPerformance !== null && finalPerformance !== undefined"
        >
          <view class="final-performance">
            <text class="final-performance-label">最终绩效：</text>
            <text class="final-performance-value">¥{{ finalPerformance.toFixed(2) }}</text>
          </view>
        </view>

        <!-- 审核说明 -->
        <view class="content-card">
          <view class="card-title">审核说明</view>
          <FormTextarea
            v-model="form.memo"
            label=""
            placeholder="请输入审核说明..."
            :maxlength="200"
            :isRequired="false"
            prop="memo"
            labelPosition="top"
            :border="'none'"
            :borderBottom="false"
            :autoHeight="true"
            :count="true"
            yPadding="0rpx"
          />
        </view>

        <!-- 审核图片 -->
        <view class="content-card">
          <view class="card-title">审核图片</view>
          <FormBatchUploadFile
            v-model="form.approveFileUrls"
            label="审核图片"
            :maxCount="5"
            accept="image"
            labelPosition="top"
            :borderBottom="false"
            yPadding="20rpx"
          />
          <view class="upload-tips">最多上传5张图片，支持 jpg、png 格式</view>
        </view>
      </view>

      <!-- 底部按钮 -->
      <BottomBtn label="审核通过" color="#1770ff" @click="submit" />
    </uv-form>

    <!-- 奖惩弹层 -->
    <uv-popup ref="rewardPopupRef" mode="bottom" round="20rpx" :safeAreaInsetBottom="true">
      <view class="reward-popup">
        <view class="popup-header">
          <text class="title">{{ editingIndex === -1 ? '添加奖惩' : '编辑奖惩' }}</text>
          <view class="close-icon i-carbon-close" @click="closeRewardPopup" />
        </view>

        <view class="popup-body">
          <view class="field">
            <view class="field-label">奖惩类型</view>
            <uv-radio-group v-model="rewardForm.type" shape="circle" @change="onRewardTypeChange">
              <uv-radio name="REWARD" label="奖励" />
              <uv-radio name="PENALTY" label="惩罚" />
            </uv-radio-group>
          </view>

          <view class="field">
            <view class="field-label">奖惩项</view>
            <view class="select-field" @click="openRewardPicker">
              <text class="select-text" :class="{ 'select-placeholder': !rewardForm.name }">
                {{ rewardForm.name || '请选择奖惩项' }}
              </text>
              <view class="i-carbon-chevron-right select-arrow" />
            </view>
            <uv-picker
              ref="rewardPickerRef"
              :columns="[filteredRewardOptions]"
              keyName="name"
              @confirm="onRewardPickerConfirm"
            />
          </view>

          <view class="field">
            <view class="field-label">金额（元）</view>
            <uv-input
              disabled
              v-model="rewardForm.amount"
              type="number"
              placeholder="请输入金额"
              border="surround"
            />
          </view>
        </view>

        <view class="popup-footer">
          <uv-button
            type="primary"
            color="#1770ff"
            :customStyle="{
              borderRadius: '50rpx',
            }"
            @click="confirmReward"
          >
            确认
          </uv-button>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
// @ts-ignore 组件类型由 *.vue shim 提供
import FormSelect from '@/components/form/select.vue'
// @ts-ignore 组件类型由 *.vue shim 提供
import FormTextarea from '@/components/form/formTextarea.vue'
// @ts-ignore 组件类型由 *.vue shim 提供
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
// @ts-ignore 组件类型由 *.vue shim 提供
import BottomBtn from '@/components/button/bottomBtn.vue'

interface RewardItem {
  type: 'REWARD' | 'PENALTY'
  itemKey: string
  name: string
  amount: number
  remark?: string
}

interface FormModel {
  performanceValue: string | number
  performanceContents: any[]
  rewards: RewardItem[]
  memo: string
  approveFileUrls: any[]
}

const formRef = ref()
const orderNo = ref('')
const currentPerformance = ref<number | null>(null)
const performanceTypeOptions = ref<any[]>([])
const orderDetailData = ref<any>(null)

// 计算最终绩效值
const finalPerformance = computed(() => {
  // 优先使用用户选择的绩效值，如果没有则使用当前绩效值
  let base = 0
  if (
    form.performanceContents &&
    form.performanceContents.length > 0 &&
    form.performanceContents[0].score
  ) {
    // 使用选中的绩效内容的分数
    base = Number(form.performanceContents[0].score) || 0
  } else if (currentPerformance.value !== null && currentPerformance.value !== undefined) {
    // 如果没有选择新的绩效值，使用当前绩效值
    base = Number(currentPerformance.value) || 0
  }
  // 加上所有奖惩金额
  const rewardsTotal = form.rewards.reduce((sum, reward) => sum + (Number(reward.amount) || 0), 0)
  const final = base + rewardsTotal
  return Number.isNaN(final) ? 0 : final
})

const form = reactive<FormModel>({
  performanceValue: '',
  performanceContents: [],
  rewards: [],
  memo: '',
  approveFileUrls: [],
})

// 校验规则
const rules = {
  performanceValue: [
    {
      required: true,
      message: '请选择绩效值',
      trigger: ['blur', 'change'],
    },
  ],
}

// 奖惩弹窗相关
const rewardPopupRef = ref()
const rewardPickerRef = ref()
const editingIndex = ref(-1)

const rewardOptions = ref<
  Array<{ key: string; name: string; defaultAmount?: number; policyType?: string }>
>([])

// 根据奖惩类型筛选选项
const filteredRewardOptions = computed(() => {
  if (!rewardForm.type) return []
  // REWARD 对应 policyType === 'REWARD'
  // PENALTY 对应 policyType === 'PUNISH'
  const targetPolicyType = rewardForm.type === 'REWARD' ? 'REWARD' : 'PUNISH'
  return rewardOptions.value.filter((item) => item.policyType === targetPolicyType)
})

const rewardForm = reactive({
  type: 'REWARD',
  itemKey: '',
  name: '',
  amount: '' as unknown as number | string,
  remark: '',
})

const openRewardPopup = async () => {
  editingIndex.value = -1
  resetRewardForm()
  // 获取奖惩选项列表
  await fetchRewardOptions()
  rewardPopupRef.value?.open()
}

// 获取奖惩选项列表
const fetchRewardOptions = async () => {
  try {
    const res = await httpPost<any>('/drsp_elf/performance/type/list', {
      orderType: '7',
      type: 0,
    })
    const data = (res as any)?.data.result
    console.log(111, data)
    if (Array.isArray(data)) {
      rewardOptions.value = data.map((item: any) => ({
        key: item.id || item.typeId || '',
        name: item.name || item.typeName || '',
        defaultAmount: item.score || item.originalScore || undefined,
        policyType: item.policyType || '',
      }))
    }
  } catch (error) {
    console.error('获取奖惩选项失败:', error)
    uni.showToast({
      title: '获取奖惩选项失败',
      icon: 'none',
    })
  }
}

const closeRewardPopup = () => {
  rewardPopupRef.value?.close()
}

const resetRewardForm = () => {
  rewardForm.type = 'REWARD'
  rewardForm.itemKey = ''
  rewardForm.name = ''
  rewardForm.amount = '' as unknown as number | string
}

// 奖惩类型改变时，清空已选择的奖惩项
const onRewardTypeChange = () => {
  rewardForm.itemKey = ''
  rewardForm.name = ''
  rewardForm.amount = '' as unknown as number | string
}

const openRewardPicker = () => {
  rewardPickerRef.value?.open()
}

const onRewardPickerConfirm = (value: any) => {
  const selected = value?.value?.[0]
  if (!selected) {
    rewardPickerRef.value?.close()
    return
  }
  rewardForm.itemKey = selected.key
  rewardForm.name = selected.name
  rewardForm.amount = selected.defaultAmount
  rewardPickerRef.value?.close()
}

const editReward = (index: number) => {
  const item = form.rewards[index]
  if (!item) return
  editingIndex.value = index
  rewardForm.type = item.type
  rewardForm.itemKey = item.itemKey
  rewardForm.name = item.name
  // 编辑时，惩罚在列表里是负数，这里弹窗内统一使用正数展示
  rewardForm.amount = item.type === 'PENALTY' ? Math.abs(item.amount) : item.amount
  rewardPopupRef.value?.open()
}

const removeReward = (index: number) => {
  form.rewards.splice(index, 1)
}

const confirmReward = () => {
  const amountNum = Number(rewardForm.amount)
  if (!rewardForm.itemKey || !rewardForm.name) {
    return uni.showToast({ title: '请选择奖惩项', icon: 'none' })
  }
  if (!amountNum || Number.isNaN(amountNum)) {
    return uni.showToast({ title: '请输入正确的金额', icon: 'none' })
  }

  // 奖励为正数，惩罚统一存为负数，便于后续总值直接相加计算
  const finalAmount = rewardForm.type === 'PENALTY' ? -Math.abs(amountNum) : Math.abs(amountNum)

  const item: RewardItem = {
    type: rewardForm.type as 'REWARD' | 'PENALTY',
    itemKey: rewardForm.itemKey,
    name: rewardForm.name,
    amount: finalAmount,
  }

  if (editingIndex.value === -1) {
    form.rewards.push(item)
  } else {
    form.rewards.splice(editingIndex.value, 1, item)
  }

  closeRewardPopup()
}

// 获取绩效类型列表
const fetchPerformanceTypeList = async () => {
  try {
    const res = await httpPost<any>('/drsp_elf/performance/type/list', {
      orderType: '6',
      type: 0,
    })
    const data = (res as any)?.data?.result
    if (Array.isArray(data)) {
      performanceTypeOptions.value = data.map((item: any) => ({
        id: item.id || item.typeId || '',
        typeName: item.name || item.typeName || '',
        ...item,
      }))
    }
  } catch (error) {
    console.error('获取绩效类型列表失败:', error)
    uni.showToast({
      title: '获取绩效类型列表失败',
      icon: 'none',
    })
  }
}

// 绩效值选择变化时的处理
const onPerformanceValueChange = (e: any) => {
  const selectedTypeId = e.value || form.performanceValue
  if (!selectedTypeId) return

  const selectedOption = performanceTypeOptions.value.find(
    (item: any) => item.id === selectedTypeId || item.typeId === selectedTypeId,
  )

  if (selectedOption) {
    // 更新或创建 performanceContents
    if (form.performanceContents.length > 0) {
      // 更新第一个绩效内容
      form.performanceContents[0] = {
        ...form.performanceContents[0],
        typeId: selectedOption.id || selectedOption.typeId || '',
        typeName: selectedOption.typeName || selectedOption.name || '',
        score: selectedOption.score || form.performanceContents[0].score || 0,
        calcScore: selectedOption.score || form.performanceContents[0].calcScore || 0,
        providerScore: selectedOption.score || form.performanceContents[0].providerScore || 0,
        originalCalcScore:
          selectedOption.score || form.performanceContents[0].originalCalcScore || 0,
      }
    } else {
      // 创建新的绩效内容
      form.performanceContents = [
        {
          calcFactor: 100,
          calcScore: selectedOption.score || 0,
          calcType: 2,
          dataType: 0,
          id: '',
          originalCalcScore: selectedOption.score || 0,
          performanceType: 0,
          providerScore: selectedOption.score || 0,
          scale: 1,
          score: selectedOption.score || 0,
          standard: '',
          typeCount: 1,
          typeId: selectedOption.id || selectedOption.typeId || '',
          typeName: selectedOption.typeName || selectedOption.name || '',
        },
      ]
    }
  }
}

// 页面加载
onLoad(async (params: any) => {
  orderNo.value = params.orderNo || ''
  // 先获取绩效类型列表
  await fetchPerformanceTypeList()
  // status=READY_APPROVE 会从详情页带过来，这里主要使用 orderNo 拉取当前绩效数据
  if (orderNo.value) {
    await fetchOrderDetail()
  }
})

// 获取值守工单详情，主要为了拿当前绩效值和绩效内容
const fetchOrderDetail = async () => {
  try {
    const { data } = await httpGet<any>('/drsp_elf/duty/order/detail', {
      orderNo: orderNo.value,
    })
    if (data) {
      orderDetailData.value = data
      // 获取当前绩效值
      const value = (data as any).performanceValue
      if (value !== null && value !== undefined) {
        const num = Number(value)
        currentPerformance.value = Number.isNaN(num) ? null : num
      }
      // 根据工单详情的 performance.performanceContents 进行回显
      if (
        data?.performance?.performanceContents &&
        Array.isArray(data.performance.performanceContents) &&
        data.performance.performanceContents.length > 0
      ) {
        // 设置绩效内容
        form.performanceContents = data.performance.performanceContents.map((item: any) => ({
          calcFactor: item.calcFactor || 100,
          calcScore: item.calcScore || 0,
          calcType: item.calcType || 2,
          dataType: item.dataType || 0,
          id: item.id || '',
          originalCalcScore: item.originalCalcScore || 0,
          performanceType: item.performanceType || 0,
          providerScore: item.providerScore || 0,
          scale: item.scale || 1,
          score: item.score || 0,
          standard: item.standard || '',
          typeCount: item.typeCount || 1,
          typeId: item.typeId || '',
          typeName: item.typeName || '',
        }))
        // 回显选中的绩效值（取第一个绩效内容的 typeId）
        if (form.performanceContents.length > 0) {
          form.performanceValue = form.performanceContents[0].typeId || ''
        }
      }
    }
  } catch (error) {
    console.error('获取工单详情失败:', error)
  }
}

// 处理图片参数
const processImageUrls = (imageList: any[]) => {
  if (!imageList || !Array.isArray(imageList)) return []
  return imageList.map((item) => {
    if (typeof item === 'string') {
      return item
    } else if (item && item.url) {
      return item.url
    }
    return item
  })
}

const submit = () => {
  ;(formRef.value as any)?.validate?.().then(() => {
    handleSubmit()
  })
}

const handleSubmit = async () => {
  try {
    uni.showLoading({ title: '审核中...' })

    // 确保 performanceContents 已更新（如果用户选择了绩效值但还没有更新）
    if (form.performanceValue && form.performanceContents.length === 0) {
      onPerformanceValueChange({ value: form.performanceValue })
    }

    // 将奖惩信息转换为 performanceContents 格式并合并到 performanceContents 中
    const rewardPerformanceContents = form.rewards.map((reward) => ({
      calcFactor: 100,
      calcScore: reward.amount, // 奖惩金额作为计算值
      calcType: 2,
      dataType: 0,
      id: '',
      originalCalcScore: reward.amount,
      performanceType: 2, // 2:其他绩效（奖惩）
      providerScore: reward.amount,
      scale: 1,
      score: reward.amount,
      standard: reward.remark || '', // 备注作为标准
      typeCount: 1,
      typeId: reward.itemKey, // 奖惩项的 id
      typeName: reward.name, // 奖惩项的名称
    }))

    // 合并绩效值和奖惩信息到 performanceContents
    const allPerformanceContents = [...form.performanceContents, ...rewardPerformanceContents]

    const submitParams: any = {
      orderNo: orderNo.value,
      memo: form.memo || '',
      performanceContents: allPerformanceContents,
    }

    if (form.approveFileUrls?.length) {
      submitParams.approveFileUrls = processImageUrls(form.approveFileUrls)
    }

    const res = await httpPost('/drsp_elf/order/approve', submitParams)

    const success = (res as any)?.success ?? (res as any)?.code === 0
    if (success) {
      uni.showToast({
        title: '审核成功',
        icon: 'success',
        duration: 1000,
      })
      setTimeout(() => {
        uni.reLaunch({
          url: '/pages-order/dutyService/home',
        })
      }, 1000)
    } else {
      uni.showToast({
        title: (res as any)?.msg || '审核失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('审核失败:', error)
    uni.showToast({
      title: '审核失败',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.approve-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f7f7;
}

.content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 24rpx;
  box-sizing: border-box;
  margin-bottom: 144rpx; /* 为底部按钮留出空间 */
}

.content-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #000000;
  margin-bottom: 24rpx;
  position: relative;
  padding-left: 16rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 8rpx;
    width: 8rpx;
    height: 32rpx;
    border-radius: 4rpx;
    background-color: #1770ff;
  }
}

.row {
  margin-bottom: 12rpx;
}

.current-performance {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #666;

  .label {
    margin-right: 8rpx;
  }

  .value {
    font-weight: 600;
    color: #1770ff;
  }
}

.reward-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;

  .tips {
    font-size: 24rpx;
    color: #999999;
  }
}

.reward-list {
  .reward-item {
    padding: 16rpx 0;
    border-top-width: 1rpx;
    border-top-style: solid;
    border-top-color: #f0f0f0;

    &:first-child {
      border-top-width: 0;
    }
  }

  .reward-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8rpx;

    .name {
      font-size: 28rpx;
      color: #333333;
    }

    .amount {
      font-size: 28rpx;
      font-weight: 600;
    }

    .amount-plus {
      color: #16a34a;
    }

    .amount-minus {
      color: #ef4444;
    }
  }

  .reward-remark {
    font-size: 24rpx;
    color: #666666;
    margin-bottom: 8rpx;
  }

  .reward-actions {
    font-size: 24rpx;
    color: #1770ff;

    .action-text {
      padding: 0 8rpx;
    }

    .danger {
      color: #ef4444;
    }

    .divider {
      color: #cccccc;
    }
  }
}

.reward-empty {
  font-size: 24rpx;
  color: #999999;
}

.final-performance {
  display: flex;
  align-items: center;
  // justify-content: center;
  // padding: 24rpx 0;
  font-size: 28rpx;

  .final-performance-label {
    color: #666666;
    margin-right: 8rpx;
  }

  .final-performance-value {
    font-weight: 600;
    color: #1770ff;
    font-size: 32rpx;
  }
}

.upload-tips {
  font-size: 22rpx;
  color: #999999;
  margin-top: 8rpx;
}

.reward-popup {
  background-color: #ffffff;
  border-radius: 20rpx 20rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .title {
    font-size: 32rpx;
    font-weight: 600;
  }

  .close-icon {
    font-size: 32rpx;
    color: #666666;
  }
}

.popup-body {
  padding: 24rpx 32rpx 16rpx;
}

.field {
  margin-bottom: 24rpx;

  .field-label {
    font-size: 26rpx;
    color: #333333;
    margin-bottom: 12rpx;
  }
}

.select-field {
  height: 80rpx;
  border-radius: 12rpx;
  border: 1rpx solid #e5e5e5;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f9fafb;
}

.select-text {
  font-size: 26rpx;
  color: #111827;
}

.select-placeholder {
  color: #9ca3af;
}

.select-arrow {
  font-size: 28rpx;
  color: #9ca3af;
}

.popup-footer {
  padding: 8rpx 32rpx 32rpx;
}
</style>
