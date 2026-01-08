<!--
 * @Descripttion: 绩效工作内容弹窗
 * @Author: hehua
 * @Date: 2024-07-20 12:56:08
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-22 14:20:28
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
      <template v-if="orderType !== 4 && baseList.length">
        <view class="popup-labelBox fc">
          <image class="popup-icon" :src="`${IMG_BASE_URL}/order/groupIcon.png`" />
          <text class="popup-label">基础指标</text>
        </view>
        <uv-checkbox-group v-model="baseResult">
          <view class="checkbox-list">
            <view
              v-for="(item, index) in baseList"
              :key="item.key"
              class="checkbox-item fbc"
              @click="toggleBase(index)"
            >
              <text class="checkbox-title">{{ item.label }}</text>
              <uv-checkbox :name="item.key" />
            </view>
          </view>
        </uv-checkbox-group>
      </template>
      <template v-if="settingList.length">
        <view class="popup-labelBox fc">
          <image class="popup-icon" :src="`${IMG_BASE_URL}/order/typeIcon.png`" />
          <text class="popup-label">设定指标</text>
        </view>
        <uv-checkbox-group v-model="settingResult">
          <view class="checkbox-list">
            <view
              v-for="(item, index) in settingList"
              :key="item.key"
              class="checkbox-item fbc"
              @click="toggleSetting(index)"
            >
              <text class="checkbox-title">{{ item.label }}</text>
              <uv-checkbox :name="item.key" />
            </view>
          </view>
        </uv-checkbox-group>
      </template>
      <uv-empty v-if="baseList.length === 0 && settingList.length === 0" :text="`暂无${title}`" />
    </view>
    <BottomBtn :label="btnLabel" @click="submit" />
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
import { IMG_BASE_URL } from '@/utils/constants'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 定义组件名称
defineOptions({
  name: 'ContentDialog',
})

// 定义props
interface Props {
  modelValue?: string[]
  title?: string
  btnLabel?: string
  list?: Array<{
    key: string
    label: string
    type: number
  }>
  orderType?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  title: '',
  btnLabel: '确定',
  list: () => [],
  orderType: 1,
})

// 定义emits
const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  change: [value: string[]]
}>()

// 响应式数据
const popup = ref()
const baseResult = ref<string[]>([])
const settingResult = ref<string[]>([])
const baseList = ref<Array<{ key: string; label: string; type: number }>>([])
const settingList = ref<Array<{ key: string; label: string; type: number }>>([])

// 注意：uv-checkbox组件没有toggle方法，我们通过直接操作v-model数组来实现选中/取消选中

// 监听props变化
watch(
  () => props.modelValue,
  (val) => {
    const baseResultTemp: string[] = []
    baseList.value.forEach((v) => {
      if (val.includes(v.key)) baseResultTemp.push(v.key)
    })
    const settingResultTemp: string[] = []
    settingList.value.forEach((v) => {
      if (val.includes(v.key)) settingResultTemp.push(v.key)
    })
    baseResult.value = baseResultTemp
    settingResult.value = settingResultTemp
  },
)

watch(
  () => props.list,
  () => {
    baseList.value = props.list.filter((v) => v.type === 1)
    settingList.value = props.list.filter((v) => v.type === 0)
  },
  { immediate: true, deep: true },
)

// 方法
const init = (checks?: string[]) => {
  if (checks && checks.length) {
    const baseResultTemp: string[] = []
    baseList.value.forEach((v) => {
      if (checks.includes(v.key)) baseResultTemp.push(v.key)
    })
    const settingResultTemp: string[] = []
    settingList.value.forEach((v) => {
      if (checks.includes(v.key)) settingResultTemp.push(v.key)
    })
    baseResult.value = baseResultTemp
    settingResult.value = settingResultTemp
  }
  popup.value?.open()
}

const toggleBase = (index: number) => {
  const item = baseList.value[index]
  if (item) {
    const currentIndex = baseResult.value.indexOf(item.key)
    if (currentIndex > -1) {
      // 如果已选中，则取消选中
      baseResult.value.splice(currentIndex, 1)
    } else {
      // 如果未选中，则选中
      baseResult.value.push(item.key)
    }
  }
}

const toggleSetting = (index: number) => {
  const item = settingList.value[index]
  if (item) {
    const currentIndex = settingResult.value.indexOf(item.key)
    if (currentIndex > -1) {
      // 如果已选中，则取消选中
      settingResult.value.splice(currentIndex, 1)
    } else {
      // 如果未选中，则选中
      settingResult.value.push(item.key)
    }
  }
}

const submit = () => {
  const result = [...baseResult.value, ...settingResult.value]
  emit('update:modelValue', result)
  emit('change', result)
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

.popup-labelBox {
  padding: 20rpx 40rpx;

  .popup-icon {
    width: 40rpx;
    height: 40rpx;
  }

  .popup-label {
    font-family: PingFangSC-Bold;
    font-size: 32rpx;
    margin-left: 20rpx;
    margin-top: 8rpx;
  }
}

.checkbox-list {
  width: 100%;
  .checkbox-item {
    padding: 24rpx 40rpx;
    border-bottom: 1rpx solid #ebedf0;

    .checkbox-title {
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
