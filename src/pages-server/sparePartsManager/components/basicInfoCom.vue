<!-- 申领信息组件 -->
<template>
  <view class="form-container">
    <view class="form-content">
      <DetailCardTitle title="申领信息" />
    <uv-form
      labelPosition="top"
      ref="formRef"
      :model="formData"
      :rules="rules"
      :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
    >
      <!-- 申领对象（申领仓库） -->
      <FormSelect
        labelWidth="100"
        :border="border"
        labelPosition="left"
        prop="warehouseId"
        v-model="formData.warehouseId"
        :isRequired="true"
        :options="warehouseOptions"
        label="申领对象"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 申领类型 -->
      <FormSelect
        labelWidth="100"
        :border="border"
        labelPosition="left"
        prop="flowType"
        v-model="formData.flowType"
        :isRequired="true"
        :options="applyTypeOptions"
        label="申领类型"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 期望到货日期 -->
      <DatePicker
        labelWidth="100"
        :border="border"
        labelPosition="left"
        prop="expectedDate"
        :isRequired="true"
        v-model="formData.expectedDate"
        mode="datetime"
        format="yyyy-MM-dd hh:mm"
        label="期望到货日期"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 收货人 -->
      <FormInput
        labelWidth="100"
        :border="border"
        labelPosition="left"
        prop="receiver"
        v-model="formData.receiver"
        :isRequired="true"
        label="收货人"
        placeholder="请输入收货人姓名"
        :maxlength="20"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 收货人电话 -->
      <FormInput
        v-model="formData.receiverPhone"
        label="收货人电话"
        prop="receiverPhone"
        :isRequired="true"
        :maxlength="20"
        placeholder="请输入收货人电话"
        labelPosition="left"
        labelWidth="100"
        :border="border"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 收货地址 -->
      <FormInput
        labelWidth="100"
        :border="border"
        v-model="formData.address"
        type="textarea"
        label="收货地址"
        labelPosition="left"
        inputAlign="left"
        :maxlength="120"
        :borderBottom="true"
        :disabled="!editable"
      />

      <!-- 领用备注 -->
      <FormInput
        labelWidth="100"
        :border="border"
        v-model="formData.memo"
        type="textarea"
        label="领用备注"
        labelPosition="left"
        inputAlign="left"
        :maxlength="120"
        :borderBottom="true"
        :disabled="!editable"
      />
    </uv-form>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import FormSelect from '@/components/form/select.vue'
import FormInput from '@/components/form/formInput.vue'
import DatePicker from '@/components/form/datePicker.vue'
import { httpPost } from '@/utils/http'

// 定义props
interface Props {
  orderDetail?: any
  orderNo?: string
  editable?: boolean // 是否可编辑
}

const props = withDefaults(defineProps<Props>(), {
  orderDetail: () => ({}),
  orderNo: '',
  editable: false,
})

// 定义emits
const emit = defineEmits<{
  update: [data: any]
  openProgress: []
}>()

// 页面状态
const border = ref('none')
const formRef = ref(null)

// 表单数据 - 使用与 createGoodsApplication.vue 相同的字段名
const formData = reactive({
  warehouseId: '', // 申领对象
  flowType: '', // 申领类型
  expectedDate: '', // 期望到货日期
  receiver: '', // 收货人
  receiverPhone: '', // 收货人电话
  address: '', // 收货地址
  memo: '', // 领用备注
})

// 表单验证规则
const rules = ref({
  warehouseId: [
    { required: true, message: '请选择申领对象', trigger: 'change' }
  ],
  flowType: [
    { required: true, message: '请选择申领类型', trigger: 'change' }
  ],
  expectedDate: [
    { required: true, message: '请选择期望到货日期', trigger: 'change' }
  ],
  receiver: [
    { required: true, message: '请输入收货人', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入收货人电话', trigger: 'blur' }
  ]
})

// 选项数据
const warehouseOptions = ref<Array<{ label: string; value: string }>>([])

// 申领类型配置 - 与 createGoodsApplication.vue 保持一致
const applyTypeOptions = computed(() => {
  return [
    { label: '维修申领', value: 'REPAIR_APPLY' },
    { label: '工程申领', value: 'ENGINEERING_APPLY' },
    { label: '备货申领', value: 'STOCK_APPLY' },
    
  ]
})

// 初始化
onMounted(() => {
  fetchWarehouseList()
})

// 获取仓库列表
const fetchWarehouseList = async () => {
  try {
    const res = await httpPost('/drsp_elf/warehouse/list', {
      orgId: '',
      includeChildAll: true,
    })

    if (res.code === 0) {
      warehouseOptions.value = (res.data.result || []).map((item: any) => ({
        label: item.warehouseName,
        value: item.warehouseId,
      }))
      console.log('获取仓库列表', warehouseOptions.value)
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  }
}

// 监听 orderDetail 变化，初始化表单数据
watch(() => props.orderDetail, (newVal) => {
  if (newVal) {
    Object.assign(formData, {
      warehouseId: newVal.warehouseId || '',
      flowType: newVal.flowType || '',
      expectedDate: newVal.expectedDate || new Date().getTime(),
      receiver: newVal.receiver || '',
      receiverPhone: newVal.receiverPhone || '',
      address: newVal.address || '',
      memo: newVal.memo || '',
    })
    console.log('初始化表单数据:', formData)
  }
}, { immediate: true })

// 监听表单数据变化，向父组件发送更新事件
watch(formData, (newVal) => {
  emit('update', newVal)
}, { deep: true })

// 由于使用了 v-model 双向绑定，不再需要手动的 @change 事件处理函数
</script>
<style lang="scss" scoped>
.form-container {
  margin: 20rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
}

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

  .check-btn {
    width: 180rpx;
    height: 60rpx;
  }
}

.picker-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  color: #333;
  font-size: 28rpx;
  line-height: 40rpx;
  min-height: 40rpx;

  &:empty::before {
    content: '请选择';
    color: #ccc;
  }
}

.line {
  width: 100%;
  height: 1px;
  background-color: #f1f1f1;
  margin: 10rpx 0;
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.cont {
  width: 100%;
  flex: 1;
}

// 输入框样式
:deep(.uv-input__content) {
  padding: 20rpx 0 !important;
}

:deep(.uv-textarea__content) {
  padding: 20rpx 0 !important;
}

:deep(.uv-input__content__field-wrapper__field) {
  font-size: 28rpx !important;
  line-height: 40rpx !important;
}

:deep(.uv-textarea__content__field) {
  font-size: 28rpx !important;
  line-height: 40rpx !important;
}
</style>
