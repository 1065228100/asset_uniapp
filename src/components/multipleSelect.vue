<!--
 * @Descripttion: 多选popup弹窗
 * @Author: hehua
 * @Date: 2024-04-03 14:16:41
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-29 14:07:27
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
      <uv-checkbox-group v-model="result" v-if="list.length">
        <view class="checkbox-list">
          <view
            v-for="(item, index) in list"
            :key="item.key"
            class="checkbox-item fbc"
            @click="toggle(index, item.disabled)"
          >
            <view class="item-label">{{ item.label }}</view>
            <uv-checkbox
              :disabled="item.disabled"
              :name="item.key"
              :customStyle="{ marginRight: '0' }"
            />
          </view>
        </view>
      </uv-checkbox-group>
      <uv-empty v-else :text="`暂无${title}`" />
    </view>
    <BottomBtn :label="btnLabel" @click="submit()"></BottomBtn>
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, defineProps, defineEmits, defineExpose } from 'vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'multipleSelect',
})

// 定义props
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  title: {
    type: String,
    default: '',
  },
  btnLabel: {
    type: String,
    default: '确定',
  },
  list: {
    type: Array,
    default: () => [
      // { label: '设备安装', key: '1' }
    ],
  },
})

// 定义emits
const emit = defineEmits(['update:modelValue', 'change'])

// 响应式数据
const popup = ref()
const result = ref([])

// 注意：uv-checkbox组件没有toggle方法，我们通过直接操作v-model数组来实现选中/取消选中

// 方法
const init = (list?: any[]) => {
  console.log('init', list)
  // 如果传入了list参数，使用传入的值；否则使用props.modelValue
  result.value = list !== undefined ? list || [] : props.modelValue || []
  popup.value?.open()
}

const toggle = (index: number, disabled: boolean) => {
  if (disabled) return

  const item = props.list[index] as any
  if (item) {
    const currentIndex = result.value.indexOf(item.key)
    if (currentIndex > -1) {
      // 如果已选中，则取消选中
      result.value.splice(currentIndex, 1)
    } else {
      // 如果未选中，则选中
      result.value.push(item.key)
    }
  }
}

const submit = () => {
  // 支持v-model，发出update:modelValue事件
  emit('update:modelValue', result.value)
  // 保持原有的change事件，向后兼容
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
/* 弹窗样式 */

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

.checkbox-list {
  width: 100%;
  .checkbox-item {
    padding: 24rpx;
    border-bottom: 1rpx solid #ebedf0;

    &:last-child {
      border-bottom: none;
    }

    .item-label {
      font-size: 24rpx;
      color: #333;
      flex: 1;
    }
  }
}

/* 工具类样式 */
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
