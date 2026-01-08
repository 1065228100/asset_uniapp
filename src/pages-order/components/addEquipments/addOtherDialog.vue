<template>
  <view>
    <uv-popup ref="popupRef" mode="bottom" round="20rpx">
      <view class="popup-container" style="height: 900rpx">
        <view class="popup-titleBox fbc">
          <view class="popup-title">添加其他结算器材</view>
          <view class="icon-crossBox fcc" @click="closeDialog">
            <view class="i-carbon-close icon-cross"></view>
          </view>
        </view>

        <uv-form ref="formRef" :model="params" :rules="rules" labelPosition="left">
          <view class="popup-container">
            <FormInput
              v-model="params.name"
              label="器材名称"
              prop="name"
              :maxlength="64"
              :isRequired="true"
              placeholder="请输入器材名称"
              labelPosition="left"
              labelWidth="90"
              :border="'none'"
            />
            <FormInput
              v-model="params.brand"
              label="品牌"
              prop="brand"
              :maxlength="64"
              :isRequired="true"
              placeholder="请输入品牌"
              labelPosition="left"
              labelWidth="90"
              :border="'none'"
            />
            <FormInput
              v-model="params.modelNumber"
              label="型号"
              prop="modelNumber"
              :maxlength="64"
              :isRequired="true"
              placeholder="请输入型号"
              labelPosition="left"
              labelWidth="90"
              :border="'none'"
            />
            <FormInput
              v-model="params.unit"
              label="单位"
              prop="unit"
              :maxlength="4"
              :isRequired="true"
              placeholder="请输入单位"
              labelPosition="left"
              labelWidth="90"
              :border="'none'"
            />
          </view>

          <view class="btnList fbc">
            <uv-button
              :customStyle="{ width: '350rpx', borderRadius: '50rpx', margin: 0 }"
              @click="reset"
            >
              重置
            </uv-button>
            <uv-button
              type="primary"
              :customStyle="{ width: '350rpx', borderRadius: '50rpx', margin: 0 }"
              @click="onSubmit"
            >
              确定
            </uv-button>
          </view>
        </uv-form>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import FormInput from '@/components/form/formInput.vue'

defineOptions({
  name: 'AddOtherDialog',
})

const emit = defineEmits<{
  submit: [params: any]
}>()

// 响应式数据
const popupRef = ref()
const formRef = ref()

const params = reactive({
  name: '',
  brand: '',
  modelNumber: '',
  unit: '',
})

const rules = reactive({
  name: [{ required: true, message: '请输入器材名称' }],
  brand: [{ required: true, message: '请输入品牌' }],
  modelNumber: [{ required: true, message: '请输入型号' }],
  unit: [{ required: true, message: '请输入单位' }],
})

// 方法
const init = () => {
  if (popupRef.value) {
    popupRef.value.open()
  }
}

const closeDialog = () => {
  if (popupRef.value) {
    popupRef.value.close()
  }
}

const onSubmit = async () => {
  console.log('onSubmit', params)
  try {
    await formRef.value.validate()
    const submitParams = {
      ...params,
      settled: true,
    }
    emit('submit', submitParams)
    closeDialog()
    reset()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const reset = () => {
  params.name = ''
  params.brand = ''
  params.modelNumber = ''
  params.unit = ''

  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 暴露方法给父组件调用
defineExpose({
  init,
})
</script>

<style lang="scss" scoped>
// uv-popup样式
:deep(.uv-popup__content) {
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  display: flex;
  flex-direction: column;
}

.popup-titleBox {
  padding-top: 40rpx;
  padding-bottom: 20rpx;
  border-bottom: 1px solid #ebedf0;

  .popup-title {
    padding-left: 32rpx;
    height: 68rpx;
    line-height: 68rpx;
    font-size: 36rpx;
    font-family: PingFangSC-Bold;
    background-color: #fff;
  }

  .icon-crossBox {
    width: 100rpx;
    height: 68rpx;

    &:active {
      .icon-cross {
        color: #999;
      }
    }

    .icon-cross {
      font-size: 32rpx;
    }
  }
}

.popup-container {
  padding: 12rpx 24rpx;
  flex: 1;
  overflow-y: auto;
  box-sizing: border-box;
}

.btnList {
  width: 100%;
  background-color: #fff;
  height: 158rpx;
  box-sizing: border-box;
  // padding: 0 32rpx;
  border-top: 1px solid #ebedf0;
  align-items: center;
}

// 全局样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
