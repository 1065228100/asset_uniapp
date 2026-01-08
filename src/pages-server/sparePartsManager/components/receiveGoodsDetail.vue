<!-- 接收货品详情组件 -->
<template>
  <view
    class="contentCard"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
  >
    <view class="title fbc">
      <text class="detail-title">接收货品详情</text>
      <view class="status-tag" :class="getStatusClass(status)" v-if="status">
        {{ getStatusText(status) }}
      </view>
    </view>

    <!-- 根据状态显示不同内容 -->
    <view class="info-section">

      <!-- 已完成状态 -->
      <template v-if="['FINISH', 'BACK'].includes(status)">
        <ItemLine
          label="接收备注"
          labelWidth="172rpx"
          :content="orderDetail?.confirmMemo || '-'"
          isSlot
          :labelPosition="orderDetail?.confirmMemo?.length > 20 ? 'top' : 'left'"
        >
          <view class="memo-content">
            {{ orderDetail?.confirmMemo || '-' }}
          </view>
        </ItemLine>

        <!-- 接收照片 -->
        <ImageItemLine
          label="接收照片"
          labelWidth="172rpx"
          :imgs="orderDetail?.confirmFileUrls || []"
          :isUrls="true"
        />

        <PhoneItemLine
          label="接收人"
          labelWidth="172rpx"
          :content="orderDetail?.confirmUserName"
          :phone="orderDetail?.confirmUserContactTel"
        />

        <ItemLine
          label="服务站机构"
          labelWidth="172rpx"
          :content="orderDetail?.confirmUserProviderName"
        />

        <ItemLine
          label="时间"
          labelWidth="172rpx"
          :content="orderDetail?.confirmTime || '-'"
        />
      </template>

      <!-- 其他状态显示状态文本 -->
      <!-- <template v-else>
        <view class="empty-state">
          <text class="empty-text">{{ getStatusText(status) }}</text>
        </view>
      </template> -->

      <!-- 待确认状态的编辑表单 -->
      <template v-if="status === 'READY_CONFIRM' && editable">
        <view class="form-section">
          <!-- 接收备注 -->
          <FormTextarea
            v-model="formData.receiveNote"
            label="接收备注"
            labelPosition="top"
            :maxlength="200"
            placeholder="请输入接收备注"
            :border="'none'"
            :borderBottom="true"
            inputAlign="left"
            :autoHeight="true"
            :count="true"
            yPadding="20rpx"
          />

          <!-- 接收照片 -->
          <FormBatchUploadFile
            labelPosition="top"
            v-model="formData.receiveImages"
            label="接收照片"
            :maxCount="9"
            yPadding="20rpx"
            :borderBottom="true"
          />
        </view>
      </template>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { reactive, watch } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import PhoneItemLine from '@/components/itemLine/phoneItemLine.vue'
import ImageItemLine from '@/components/itemLine/imageItemLine.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import { TransferStatusEnum } from '@/pages-server/sparePartsManager/formDes.js'

// 定义props
interface Props {
  orderDetail?: any
  status?: string
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  status: 'NOT_TRANSFERRED',
  editable: false,
})

// 定义emits
const emit = defineEmits<{
  update: [data: any]
}>()

// 表单数据
const formData = reactive({
  receiveNote: '',
  receiveImages: [] as string[]
})

// 方法
const getStatusText = (status: string) => {
  // 使用项目中定义的枚举
  return TransferStatusEnum[status]?.label || status || '未知状态'
}

const getStatusClass = (status: string) => {
  // 根据状态返回对应的CSS类名
  switch (status) {
    case 'READY_CONFIRM':
      return 'pending-receive'
    case 'FINISH':
      return 'completed'
    case 'CLOSE':
      return 'cancelled'
    default:
      return 'unknown'
  }
}

// 获取移交对象（接收人）
const getTransferTarget = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserName || '-'
  } else if (item?.flowType === 'WAREHOUSE_ACCEPT') {
    return item.warehouseName || '-'
  }
  return item?.receiver || '-'
}

// 获取服务站机构
const getServiceStation = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.userProviderName || '-'
  } else if (item?.flowType === 'WAREHOUSE_ACCEPT') {
    return item.providerName || '-'
  }
  return item?.providerName || '-'
}

// 是否显示联系链接
const showContactLink = (item: any) => {
  return item?.flowType === 'PERSONAL_ACCEPT' && item.receiveUserContactTel
}

// 获取联系电话
const getContactPhone = (item: any) => {
  if (item?.flowType === 'PERSONAL_ACCEPT') {
    return item.receiveUserContactTel || ''
  }
  return item?.receiveUserContactTel || ''
}



// 监听表单数据变化
watch(formData, (newVal) => {
  if (props.editable) {
    emit('update', newVal)
  }
}, { deep: true })

// 监听orderDetail变化，初始化表单数据
watch(() => props.orderDetail, (newVal) => {
  if (newVal) {
    // 使用接口字段初始化表单数据
    formData.receiveNote = newVal.acceptedMemo || ''
    formData.receiveImages = newVal.confirmFileUrls || []
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
.title {
  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    line-height: 60rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10rpx;
      background-color: #007bff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 2px;
    }
  }
}

.info-section {
  margin: 20rpx 0;
}

.status-tag {
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 500;

  &.not-transferred {
    background-color: #f0f0f0;
    color: #999;
  }

  &.transferred {
    background-color: #e6f7ff;
    color: #1890ff;
  }

  &.completed {
    background-color: #f6ffed;
    color: #52c41a;
  }

  &.pending-receive {
    background-color: #fff2e8;
    color: #fa8c16;
  }

  &.unknown {
    background-color: #f0f0f0;
    color: #999;
  }
}

.empty-state {
  padding: 60rpx 0;
  text-align: center;

  .empty-text {
    color: #999;
    font-size: 28rpx;
  }
}

.memo-content {
  color: #333;
  font-size: 28rpx;
  line-height: 40rpx;
  word-break: break-all;
}

.form-section {
  margin-top: 20rpx;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
