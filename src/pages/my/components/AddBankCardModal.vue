<template>
  <uv-modal
    ref="modalRef"
    title="添加银行卡"
    :showConfirmButton="false"
    :showCancelButton="false"
    :closeOnClickOverlay="false"
  >
    <view class="flex flex-col w-full p-[20rpx_0]">
      <uv-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        labelPosition="top"
        :labelStyle="{ fontSize: '28rpx', color: '#333', padding: 0 }"
      >
        <AutoCompleteInput
          label="银行名称"
          v-model="formData.bankName"
          :options="bankOptions"
          :loading="bankLoading"
          placeholder="请输入银行名称搜索"
          prop="bankName"
          keyName="bankName"
          valKey="bankName"
          isRequired
          :debounceDelay="300"
          @search="onBankSearch"
          @select="onBankSelect"
        ></AutoCompleteInput>

        <FormInput
          v-model="formData.bankCardNo"
          label="银行卡号"
          placeholder="输入本人的银行卡号"
          prop="bankCardNo"
          :maxlength="23"
          isRequired
        ></FormInput>

        <AutoCompleteInput
          label="开户行"
          v-model="formData.branchName"
          :options="branchBankOptions"
          :loading="branchLoading"
          placeholder="请输入开户行名称搜索"
          prop="branchName"
          keyName="branchName"
          valKey="branchName"
          isRequired
          :debounceDelay="300"
          @search="onBranchSearch"
          @select="onBranchSelect"
        ></AutoCompleteInput>

        <FormInput
          v-model="formData.accountName"
          label="开户人姓名"
          placeholder="请输入开户人姓名"
          prop="accountName"
          isRequired
        ></FormInput>
      </uv-form>

      <!-- 底部按钮 -->
      <view class="flex flex-row justify-end mt-[32rpx]">
        <view
          class="h-[72rpx] px-[40rpx] flex items-center justify-center rounded-[12rpx] text-[28rpx] text-[#666] mr-[24rpx] active:opacity-70"
          @click="closeModal"
        >
          取消
        </view>
        <view
          class="h-[72rpx] px-[40rpx] flex items-center justify-center rounded-[12rpx] text-[28rpx] text-[#fff] bg-[#1770FF] active:opacity-70"
          @click="onSubmit"
        >
          保存
        </view>
      </view>
    </view>
  </uv-modal>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import FormInput from '@/components/form/formInput.vue'
import AutoCompleteInput from '@/components/form/autoCompleteInput.vue'
import { useUserStore } from '@/store/user'
import {
  getBankList,
  getBankBranchList,
  bindBankCard,
} from '@/service/app/bankCard'
import type {
  BankResponse,
  BankBranchResponse,
} from '@/service/types/bankCard'

// 事件
const emit = defineEmits(['success'])

// 用户store
const userStore = useUserStore()

// 引用
const modalRef = ref<any>(null)
const formRef = ref<any>(null)

// 当前选中的银行信息（用于获取 branchLevel）
const selectedBank = ref<BankResponse | null>(null)
// 当前选中的开户行信息（用于获取 branchCode）
const selectedBranch = ref<BankBranchResponse | null>(null)

// 表单数据
const formData = reactive({
  bankName: '',
  bankCardNo: '',
  branchName: '',
  accountName: '',
})

// 银行卡号格式校验（16-19位纯数字）
function validateBankCardNo(_rule: any, value: string, callback: (error?: Error) => void) {
  if (!value) {
    callback(new Error('请输入银行卡号'))
    return
  }
  const cleaned = value.replace(/\s/g, '')
  if (!/^\d+$/.test(cleaned)) {
    callback(new Error('银行卡号只能包含数字'))
    return
  }
  if (cleaned.length < 16 || cleaned.length > 19) {
    callback(new Error('银行卡号应为16-19位数字'))
    return
  }
  callback()
}

// 银行名称校验（必须选择正确的银行）
function validateBankName(_rule: any, value: string, callback: (error?: Error) => void) {
  if (!value) {
    callback(new Error('请输入银行名称'))
    return
  }
  if (!selectedBank.value) {
    callback(new Error('请输入正确的银行名称'))
    return
  }
  callback()
}

// 开户行校验（必须选择正确的开户行）
function validateBranchName(_rule: any, value: string, callback: (error?: Error) => void) {
  if (!value) {
    callback(new Error('请输入开户行'))
    return
  }
  if (!selectedBranch.value) {
    callback(new Error('请输入正确的开户行'))
    return
  }
  callback()
}

// 表单验证规则
const formRules = reactive({
  bankName: [
    { required: true, message: '请输入银行名称', trigger: ['blur', 'change'] },
    { validator: validateBankName, trigger: ['blur'] },
  ],
  bankCardNo: [
    { required: true, message: '请输入银行卡号', trigger: ['blur', 'change'] },
    { validator: validateBankCardNo, trigger: ['blur', 'change'] },
  ],
  branchName: [
    { required: true, message: '请输入开户行', trigger: ['blur', 'change'] },
    { validator: validateBranchName, trigger: ['blur'] },
  ],
  accountName: [{ required: true, message: '请输入开户人姓名', trigger: ['blur', 'change'] }],
})

// 银行名称选项
const bankOptions = ref<BankResponse[]>([])

// 银行名称加载状态
const bankLoading = ref(false)

// 开户行选项
const branchBankOptions = ref<BankBranchResponse[]>([])

// 开户行加载状态
const branchLoading = ref(false)

// 获取银行列表（支持关键字搜索）
async function loadBankList(key: string) {
  bankLoading.value = true
  try {
    const res = await getBankList({
      params: { key },
    })
    if (res.code === 0 && res.data) {
      bankOptions.value = res.data
      // 自动匹配：检查输入值是否与列表中的某一项完全一致
      autoMatchBank(key, res.data)
    }
  } catch (error) {
    console.error('获取银行列表失败', error)
  } finally {
    bankLoading.value = false
  }
}

// 获取开户行列表（支持关键字搜索）
async function loadBranchList(key: string) {
  if (!selectedBank.value || selectedBank.value.branchLevel === undefined) {
    uni.showToast({
      title: '请先选择正确的银行名称',
      icon: 'none',
    })
    return
  }

  branchLoading.value = true
  try {
    const res = await getBankBranchList({
      data: {
        branchLevel: selectedBank.value.branchLevel,
        bankName: formData.bankName,
        key: key,
      },
    })
    if (res.code === 0 && res.data) {
      branchBankOptions.value = res.data
      // 自动匹配：检查输入值是否与列表中的某一项完全一致
      autoMatchBranch(key, res.data)
    }
  } catch (error) {
    console.error('获取开户行列表失败', error)
  } finally {
    branchLoading.value = false
  }
}

// 自动匹配银行名称
function autoMatchBank(inputValue: string, list: BankResponse[]) {
  if (!inputValue || list.length === 0) return
  // 查找完全匹配的项
  const matched = list.find((item) => item.bankName === inputValue)
  if (matched) {
    selectedBank.value = matched
    // 清空开户行选择（因为银行变了）
    formData.branchName = ''
    selectedBranch.value = null
    branchBankOptions.value = []
  }
}

// 自动匹配开户行
function autoMatchBranch(inputValue: string, list: BankBranchResponse[]) {
  if (!inputValue || list.length === 0) return
  // 查找完全匹配的项
  const matched = list.find((item) => item.branchName === inputValue)
  if (matched) {
    selectedBranch.value = matched
  }
}

// 银行名称搜索
function onBankSearch(keyword: string) {
  // 输入变化时，清空之前的选择
  selectedBank.value = null
  loadBankList(keyword)
}

// 银行名称选择
function onBankSelect(e: { value: string; label: string; selectedObj: BankResponse }) {
  selectedBank.value = e.selectedObj
  // 清空开户行选择
  formData.branchName = ''
  selectedBranch.value = null
  branchBankOptions.value = []
}

// 开户行搜索
function onBranchSearch(keyword: string) {
  // 输入变化时，清空之前的选择
  selectedBranch.value = null
  loadBranchList(keyword)
}

// 开户行选择
function onBranchSelect(e: { value: string; label: string; selectedObj: BankBranchResponse }) {
  selectedBranch.value = e.selectedObj
}

// 打开弹窗
function open() {
  // 重置表单
  formData.bankName = ''
  formData.bankCardNo = ''
  formData.branchName = ''
  selectedBank.value = null
  selectedBranch.value = null
  branchBankOptions.value = []
  // 获取用户实名姓名
  formData.accountName = userStore.userInfo?.realName || ''
  // 打开弹窗
  if (modalRef.value) {
    modalRef.value.open()
  }
}

// 关闭弹窗
function closeModal() {
  if (modalRef.value) {
    modalRef.value.close()
  }
}

// 提交表单
async function onSubmit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    // 校验通过
    uni.showLoading({ title: '保存中...', mask: true })

    try {
      const res = await bindBankCard({
        data: {
          bankCardNo: formData.bankCardNo,
          bankName: formData.bankName,
          branchCode: selectedBranch.value?.branchCode || '',
          branchName: formData.branchName,
        },
      })

      uni.hideLoading()

      if (res.code === 0) {
        uni.showToast({
          title: '添加成功',
          icon: 'success',
        })
        closeModal()
        // 通知父组件刷新列表
        emit('success')
      } else {
        uni.showToast({ title: res.msg || '保存失败', icon: 'none' })
      }
    } catch (error) {
      uni.hideLoading()
      uni.showToast({ title: '保存失败', icon: 'error' })
    }
  } catch (errors) {
    console.error('表单校验失败', errors)
    uni.showToast({ title: '请完善表单信息', icon: 'none' })
  }
}

// 暴露给父组件的方法
defineExpose({
  open,
  close: closeModal,
})
</script>

<style lang="scss" scoped></style>

