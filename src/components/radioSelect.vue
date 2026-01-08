<!--
 * @Descripttion: 单选popup弹窗
 * @Author: hehua
 * @Date: 2024-04-03 14:16:41
 * @LastEditors: hehua
 * @LastEditTime: 2024-08-08 14:44:53
-->
<template>
  <uv-popup
    ref="popup"
    mode="bottom"
    :customStyle="{ height: '750rpx' }"
    :round="20"
    @close="handlePopupClose"
    @maskClick="handlePopupClose"
    :overlay="true"
  >
    <view class="popup-titleBox fbc">
      <view class="popup-title">{{ title }}选择</view>
      <view class="icon-crossBox fcc" @click="handlePopupClose">
        <view class="i-carbon-close icon-cross" />
      </view>
    </view>
    <view class="popup-container">
      <uv-radio-group v-model="result" v-if="list.length">
        <view class="radio-list">
          <view
            v-for="(item, index) in list"
            :key="index"
            class="radio-item fbc"
            @click.stop="changeRadio(item)"
          >
            <text class="radio-title">{{ item }}</text>
            <uv-radio :name="item" :disabled="true" />
          </view>
        </view>
      </uv-radio-group>
      <uv-empty v-else :text="`暂无${title}`" />
    </view>
    <BottomBtn :label="btnLabel" @click="submit" />
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'RadioSelect',
})

// 定义props
interface Props {
  modelValue?: string
  title?: string
  btnLabel?: string
  list?: string[]
  canCancel?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  title: '',
  btnLabel: '确定',
  list: () => [],
  canCancel: false,
})

// 定义emits
const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

// 响应式数据
const popup = ref()
const result = ref('')

// 方法
const init = (resultValue?: string) => {
  result.value = resultValue || ''
  popup.value?.open()
}

const changeRadio = (item: string) => {
  // 如果当前可以取消勾选，那将result置空
  const isCancel = result.value === item && props.canCancel
  result.value = isCancel ? '' : item
}

const submit = () => {
  emit('update:modelValue', result.value)
  emit('change', result.value)
  popup.value?.close()
}

const handlePopupClose = () => {
  popup.value?.close()
}

// 暴露方法给父组件
defineExpose({
  init,
})
</script>

<style lang="scss" scoped>
.popup-titleBox {
  padding-top: 30rpx;
  padding-bottom: 15rpx;
  border-bottom: 1rpx solid #ebedf0;

  .popup-title {
    padding-left: 24rpx;
    height: 51rpx;
    line-height: 51rpx;
    font-size: 27rpx;
    font-family: PingFangSC-Bold;
    background-color: #fff;
  }

  .icon-crossBox {
    width: 75rpx;
    height: 51rpx;

    &:active {
      .icon-cross {
        color: #999;
      }
    }

    .icon-cross {
      font-size: 24rpx;
    }
  }
}

.popup-container {
  padding-top: 9rpx;
  height: 532rpx;
  overflow-y: auto;
  box-sizing: border-box;
}

.radio-list {
  width: 100%;
  .radio-item {
    padding: 24rpx 40rpx;
    border-bottom: 1rpx solid #ebedf0;

    .radio-title {
      font-size: 28rpx;
      color: #333;
    }
  }
}

/* 样式类名对应的样式 */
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
</style>
