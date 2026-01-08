<template>
  <view class="flex flex-col w-full">
    <phone-input @textChange="phoneChange" @verificationEvent="verificationPhone"></phone-input>
    <view class="flex flex-row w-full min-h-[100rpx] pt-[20rpx] box-border items-center">
      <uv-input
        class="flex-1 h-full text-[#333333] text-[32rpx]"
        v-model="inputValue"
        placeholder="请输入验证码"
        placeholder-class="text-[#999999] text-[28rpx]"
        :clearable="true"
        type="number"
        border="none"
        @change="textChange"
        @blur="blur"
        fontSize="32rpx"
      ></uv-input>
      <view class="flex items-center justify-center h-full active:opacity-70 border">
        <view
          class="rounded-[12px] border border-solid flex items-center justify-center p-[4rpx_0rpx_4rpx_0rpx] box-border text-[26rpx]"
          :class="[
            isGetCode ? 'text-[#999999]' : 'text-[#1770ff]',
            isGetCode ? 'border-[#CCCCCC]' : 'border-[#1770ff]',
            'w-176rpx',
          ]"
          @click.stop="getCode"
        >
          {{ codeBtn }}
        </view>
      </view>
    </view>
    <view class="w-full pb-[10rpx] text-[20rpx] text-[#ee0a24]">
      {{ isValid ? '' : '请输入验证码' }}
    </view>
    <view class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
    <view class="text-[28rpx] text-[#999999] mt-20rpx">未注册手机号验证后自动创建工程师账号</view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import PhoneInput from '@/components/input/phoneInput.vue'
import { httpPost } from '@/utils/http'

export default defineComponent({
  name: 'CodeLogin',
  components: { PhoneInput },

  emits: ['codeInfosChange'],
  setup(props, { emit }) {
    const state = reactive({
      inputValue: '',
      codeBtn: '获取验证码',
      isGetCode: false,
      isValid: true,
      codeInfos: { phone: '', phoneError: true, code: '', codeError: true },
    })

    const { inputValue, codeBtn, isGetCode, isValid, codeInfos } = toRefs(state)

    const countdown = ref(0)
    let timer: number

    function verificationPhone(val) {
      codeInfos.value.phoneError = val.err
    }
    function phoneChange(value) {
      codeInfos.value.phone = value
      emit('codeInfosChange', codeInfos.value)
    }

    function getCode() {
      const checkedAgreement = [uni.getStorageSync('checkedAgreement') ? 'true' : '']
      if (!checkedAgreement.includes('true')) {
        uni.showToast({ title: '请阅读并同意免责协议和个人信息保护声明', icon: 'none' })
        return
      }
      if (!codeInfos.value.phone) {
        console.log('请输入手机号：', codeInfos.value)
        uni.showToast({ title: '请输入手机号', icon: 'none' })
        return
      }
      if (codeInfos.value.phone.length > 0 && codeInfos.value.phoneError) {
        uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
        return
      }

      if (isGetCode.value) return

      uni.showLoading({
        title: '正在加载...',
        mask: true,
        complete: async () => {
          try {
            const reqData = { phone: codeInfos.value.phone, type: 'LOGIN' }
            const res = await httpPost('/drsp_operation/sms/send/verify_code', reqData)
            uni.hideLoading()
            if (res?.code === 0) {
              state.isGetCode = true
              countdown.value = 60
              timer = setInterval(() => {
                countdown.value--
                codeBtn.value = `${countdown.value}s后重发`
                if (countdown.value <= 0) {
                  clearInterval(timer)
                  state.isGetCode = false
                  codeBtn.value = '重新获取'
                }
              }, 1000)
              return
            }
            uni.showToast({ title: '获取成功', icon: 'none' })
          } catch (error) {
            state.isGetCode = false
            codeBtn.value = '重新获取'
          } finally {
            uni.hideLoading()
          }
        },
      })
    }

    function textChange(e: string) {
      // 过滤掉 emoji 等占位符
      const filtered = e.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g, '')
      const truncated = filtered.length > 30 ? filtered.slice(0, 30) : filtered
      inputValue.value = truncated
      isValid.value = true
      const notEmpty = truncated.trim().length > 0
      codeInfos.value.code = inputValue.value
      codeInfos.value.codeError = !notEmpty
      emit('codeInfosChange', codeInfos.value)
    }

    function blur() {
      // 失焦时如果是空，就显示错误
      isValid.value = inputValue.value.trim().length > 0
    }
    onUnmounted(() => {
      if (timer) clearInterval(timer)
    })

    onMounted(() => {})
    return {
      inputValue,
      codeBtn,
      isGetCode,
      isValid,
      verificationPhone,
      phoneChange,
      getCode,
      textChange,
      blur,
    }
  },
})
</script>

<style lang="scss" scoped></style>
