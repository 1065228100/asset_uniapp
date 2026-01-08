<template>
  <view class="flex flex-col w-full h-full p-[30rpx] box-border text-[#666666] text-[28rpx]">
    <text class="[text-indent:56rpx] whitespace-normal break-words">
      本应用运营方为确保用户身份真实性，向您提供 更好的安全保障，您可以通过提交身份证等身份信息
      或面部特征等生物识别信息（均属于个人敏感信息）
      来完成具体产品服务所需或必要的实人认证。上述信息将仅用于验证用户身份的真实性。
    </text>
    <text class="mt-[12rpx] [text-indent:56rpx] whitespace-normal break-words">
      我们会采用行业领先的技术来保护您提供的个人信息，并使用加密、限权等方式避免其被用于其它用途。
    </text>
    <text class="mt-[12rpx] [text-indent:56rpx] whitespace-normal break-words">
      点击“同意”则表示本人同意我们根据以上方式和 目的收集、使用及存储您提供的本人身份材料、面部
      特征等信息用于实人认证。
    </text>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
export default defineComponent({
  name: 'SecondStep',
  props: {
    title: { type: String, default: '' },
    dataObj: { type: Object, default: () => ({}) },
    dataList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    onMounted(() => {})
    return {}
  },
})
</script>

<style lang="scss" scoped></style>
