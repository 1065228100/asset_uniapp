<template>
  <view>
    <uv-popup
      ref="popup"
      mode="bottom"
      :round="20"
      @close="handleClose"
      @maskClick="handleClose"
      :overlay="true"
    >
      <view class="popup-container" style="height: 90vh; max-height: 90vh">
        <view class="popup-titleBox fbc">
          <view class="popup-title">{{ title }}选择</view>
          <view class="icon-crossBox fcc" @click="handleClose">
            <view class="i-carbon-close icon-cross" />
          </view>
        </view>

        <view class="popup-content">
          <view class="popup-container-filter">
            <view class="filter-group">
              <view class="filter-item">
                <view class="fec">
                  <text class="input-label">器材名称</text>
                  <uv-input
                    v-model="equipmentParams.equipmentName"
                    :maxlength="100"
                    placeholder="请输入或选择器材名称"
                    :customStyle="{ flex: '1' }"
                    border="none"
                  />
                  <view class="arrow-icon" @click="openEquipmentNameSelect">
                    <view class="i-carbon-chevron-right" />
                  </view>
                </view>
              </view>

              <view class="filter-item">
                <view class="fec">
                  <text class="input-label">品牌</text>
                  <uv-input
                    v-model="equipmentParams.brand"
                    :maxlength="100"
                    placeholder="请输入或选择品牌"
                    :customStyle="{ flex: '1' }"
                    border="none"
                  />
                  <view class="arrow-icon" @click="openBrandSelect">
                    <view class="i-carbon-chevron-right" />
                  </view>
                </view>
              </view>

              <view class="filter-item">
                <view class="fec">
                  <text class="input-label">型号</text>
                  <uv-input
                    v-model="equipmentParams.modelNumber"
                    :maxlength="100"
                    placeholder="请输入或选择型号"
                    :customStyle="{ flex: '1' }"
                    border="none"
                  />
                  <view class="arrow-icon" @click="openModelNumberSelect">
                    <view class="i-carbon-chevron-right" />
                  </view>
                </view>
              </view>

              <view class="filter-item">
                <view class="fec">
                  <text class="input-label">器材类别</text>
                  <uv-input
                    v-model="equipmentParams.equipmentCategory"
                    :maxlength="100"
                    placeholder="请输入或选择器材类别"
                    :customStyle="{ flex: '1' }"
                    border="none"
                  />
                  <view class="arrow-icon" @click="openEquipmentCategorySelect">
                    <view class="i-carbon-chevron-right" />
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view class="popup-line"></view>

          <view class="scrollable-content">
            <view v-if="filterList.length" class="equipment-list">
              <view
                v-for="(item, index) in filterList"
                :key="item.key + index"
                class="equipment-item"
                @click="toggle(item)"
              >
                <view class="equipment-content">
                  <view class="custom-title">{{ item.label }}</view>
                  <view class="custom-container">
                    <text class="custom-container-label">品牌：</text>
                    <text class="custom-container-desc">{{ item.brand }}</text>
                  </view>
                  <view class="custom-container">
                    <text class="custom-container-label">型号：</text>
                    <text class="custom-container-desc">{{ item.modelNumber }}</text>
                  </view>
                  <view class="custom-container" v-if="item.storeQuantity">
                    <text class="custom-container-label">库存：</text>
                    <text class="custom-container-desc">{{ item.storeQuantity }}</text>
                  </view>
                  <view class="custom-container" v-if="item.equipmentCategory">
                    <text class="custom-container-label">器材类别：</text>
                    <text class="custom-container-desc">{{ item.equipmentCategory }}</text>
                  </view>
                </view>
                <view class="equipment-checkbox">
                  <uv-checkbox-group
                    v-model="item.checkedGroup"
                    @change="(checkedList) => handleCheckboxChange(item, checkedList)"
                  >
                    <uv-checkbox name="checked" @click.stop />
                  </uv-checkbox-group>
                </view>
              </view>
            </view>
            <uv-empty v-else :text="`暂无${title}`" />
          </view>
        </view>

        <view class="btnList fbc">
          <uv-button
            :customStyle="{ width: '350rpx', borderRadius: '50rpx', marginRight: '20rpx' }"
            @click="reset"
          >
            重置
          </uv-button>
          <uv-button
            type="primary"
            :customStyle="{ width: '350rpx', borderRadius: '50rpx', marginLeft: '20rpx' }"
            @click="submit"
          >
            确定
          </uv-button>
        </view>
      </view>
    </uv-popup>

    <!-- RadioSelect 组件 -->
    <RadioSelect
      :canCancel="true"
      v-model="equipmentParams.equipmentName"
      title="器材名称"
      :list="equipmentNameList"
      ref="equipmentNameSelectRef"
      key="equipmentNameSelect"
    />
    <RadioSelect
      :canCancel="true"
      v-model="equipmentParams.brand"
      title="品牌"
      :list="brandList"
      ref="brandSelectRef"
      key="brandSelect"
    />
    <RadioSelect
      :canCancel="true"
      v-model="equipmentParams.modelNumber"
      title="型号"
      :list="modelNumberList"
      ref="modelNumberSelectRef"
      key="modelNumberSelect"
    />
    <RadioSelect
      :canCancel="true"
      v-model="equipmentParams.equipmentCategory"
      title="器材类别"
      :list="equipmentCategoryList"
      ref="equipmentCategorySelectRef"
      key="equipmentCategorySelect"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import RadioSelect from '@/components/radioSelect.vue'

// 定义组件名称
defineOptions({
  name: 'EquipmentDialog',
})

// 定义props
interface Props {
  modelValue?: (number | string)[]
  title?: string
  btnLabel?: string
  list?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  title: '',
  btnLabel: '确定',
  list: () => [],
})

// 定义emits
const emit = defineEmits<{
  'update:modelValue': [value: (number | string)[]]
  change: [value: (number | string)[]]
  resultChange: [result: any[]]
}>()

// 响应式数据
const filterList = ref<any[]>([])
const equipmentParams = ref({
  equipmentName: '',
  brand: '',
  modelNumber: '',
  equipmentCategory: '',
})

// refs
const popup = ref()
const equipmentNameSelectRef = ref()
const brandSelectRef = ref()
const modelNumberSelectRef = ref()
const equipmentCategorySelectRef = ref()

// 计算属性
const equipmentNameList = computed(() => {
  return [...new Set(props.list.map((v) => v.label))]
})

const brandList = computed(() => {
  return [...new Set(props.list.map((v) => v.brand))]
})

const modelNumberList = computed(() => {
  return [...new Set(props.list.map((v) => v.modelNumber))]
})

const equipmentCategoryList = computed(() => {
  return [
    ...new Set(
      props.list
        .map((v) => v.equipmentCategory)
        .filter((item) => item !== undefined && item !== null),
    ),
  ]
})

// 监听器
watch(
  () => props.modelValue,
  (newVal) => {
    // 当选中的ID列表发生变化时，更新所有器材的选中状态
    if (filterList.value.length > 0) {
      filterList.value.forEach((v) => {
        v.checked = newVal.includes(v.id)
        v.checkedGroup = v.checked ? ['checked'] : []
      })
    }
    // 同时更新原始列表的状态
    if (props.list.length > 0) {
      props.list.forEach((v) => {
        v.checked = newVal.includes(v.id)
        v.checkedGroup = v.checked ? ['checked'] : []
      })
    }
  },
  { immediate: true, deep: true },
)

watch(
  () => equipmentParams.value.equipmentName,
  () => {
    getFilterList()
  },
)

watch(
  () => equipmentParams.value.brand,
  () => {
    getFilterList()
  },
)

watch(
  () => equipmentParams.value.modelNumber,
  () => {
    getFilterList()
  },
)

watch(
  () => equipmentParams.value.equipmentCategory,
  () => {
    getFilterList()
  },
)

// 方法
const init = (list?: any[]) => {
  // 使用 Set 提高查找效率，同时处理类型转换，过滤掉 null/undefined
  const selectedIds = new Set(
    props.modelValue.filter((id) => id != null).map((id) => String(id)),
  )
  // 先同步更新 props.list 中的选中状态（因为 submit 时用的是 props.list）
  // props.modelValue 包含已选中器材的 ID 列表，需要根据这个列表恢复选中状态
  // 同时匹配 id 和 equipmentId（详情数据可能使用 equipmentId）
  props.list.forEach((v) => {
    const idStr = String(v.id)
    const equipmentIdStr = v.equipmentId ? String(v.equipmentId) : null
    const identityStr = v.identity ? String(v.identity) : null
    // 使用 id、equipmentId 或 identity 来匹配
    const isSelected = selectedIds.has(idStr) ||
                       (equipmentIdStr && selectedIds.has(equipmentIdStr)) ||
                       (identityStr && selectedIds.has(identityStr))
    v.checked = isSelected
    v.checkedGroup = isSelected ? ['checked'] : []
  })
  // 直接使用 props.list 的引用，这样修改 filterList 中的项也会同步到 props.list
  filterList.value = props.list
  // 重置筛选条件
  reset()
  if (popup.value) {
    popup.value.open()
  }
}

const getFilterList = () => {
  // 直接使用 props.list 的引用，这样修改 filterList 中的项也会同步到 props.list
  let list = props.list
  if (equipmentParams.value.equipmentName) {
    list = list.filter((v) => v.label.includes(equipmentParams.value.equipmentName))
  }
  if (equipmentParams.value.brand) {
    list = list.filter((v) => v.brand.includes(equipmentParams.value.brand))
  }
  if (equipmentParams.value.modelNumber) {
    list = list.filter((v) => v.modelNumber.includes(equipmentParams.value.modelNumber))
  }
  if (equipmentParams.value.equipmentCategory) {
    list = list.filter((v) => v.equipmentCategory.includes(equipmentParams.value.equipmentCategory))
  }
  filterList.value = list
}

const toggle = (item: any) => {
  item.checked = !item.checked
  // 同步更新 checkbox group 数据
  item.checkedGroup = item.checked ? ['checked'] : []
}

// 处理 checkbox 变化
const handleCheckboxChange = (item: any, checkedList: string[]) => {
  // 根据 checkbox 的选中状态更新对应的字段
  item.checked = checkedList.includes('checked')
}

const submit = () => {
  const result = props.list.filter((v) => v.checked)
  const ids = result.map((v) => v.id)
  emit('update:modelValue', ids)
  emit('change', ids)
  emit('resultChange', result)
  reset()
  if (popup.value) {
    popup.value.close()
  }
}

const reset = () => {
  equipmentParams.value.equipmentName = ''
  equipmentParams.value.brand = ''
  equipmentParams.value.modelNumber = ''
  equipmentParams.value.equipmentCategory = ''
}

const handleClose = () => {
  if (popup.value) {
    popup.value.close()
  }
}

// 打开选择器的方法
const openEquipmentNameSelect = () => {
  if (equipmentNameSelectRef.value) {
    equipmentNameSelectRef.value.init(equipmentParams.value.equipmentName)
  }
}

const openBrandSelect = () => {
  if (brandSelectRef.value) {
    brandSelectRef.value.init(equipmentParams.value.brand)
  }
}

const openModelNumberSelect = () => {
  if (modelNumberSelectRef.value) {
    modelNumberSelectRef.value.init(equipmentParams.value.modelNumber)
  }
}

const openEquipmentCategorySelect = () => {
  if (equipmentCategorySelectRef.value) {
    equipmentCategorySelectRef.value.init(equipmentParams.value.equipmentCategory)
  }
}

// 暴露方法给父组件
defineExpose({
  init,
})
</script>

<style lang="scss" scoped>
.popup-titleBox {
  padding-top: 30rpx;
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
  display: flex;
  flex-direction: column;
  height: 950rpx;
  overflow: hidden;
  box-sizing: border-box;
}

.popup-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-top: 12rpx;
}

.scrollable-content {
  flex: 1;
  overflow-y: auto;
}

.popup-container-filter {
  .filter-group {
    background-color: #fff;
  }

  .filter-item {
    padding: 0rpx 32rpx 0rpx 20rpx;
    // border-bottom: 1px solid #ebedf0;

    .fec {
      align-items: center;
    }

    .input-label {
      font-size: 28rpx;
      color: #333;
      margin-right: 20rpx;
      min-width: 120rpx;
    }

    .arrow-icon {
      padding: 20rpx;
      font-size: 32rpx;
      color: #ccc;
    }
  }
}

.popup-line {
  width: 690rpx;
  margin: 0 auto;
  height: 2rpx;
  background: #e4e4e4;
  margin-bottom: 24rpx;
}

.equipment-list {
  padding: 0 32rpx;
}

.equipment-item {
  width: 690rpx;
  margin: 0 0 16rpx;
  background: #f8f9ff;
  border-radius: 10rpx;
  padding: 20rpx;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  .equipment-content {
    flex: 1;
  }

  .custom-title {
    font-family: PingFangSC-Medium;
    font-size: 24rpx;
    color: #333333;
    line-height: 34rpx;
    margin-bottom: 16rpx;
  }

  .custom-container {
    display: flex;
    flex-wrap: wrap;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    padding-top: 16rpx;
    line-height: 34rpx;

    .custom-container-label {
      width: 150rpx;
      white-space: nowrap;
    }

    .custom-container-desc {
      flex: 1;
    }
  }

  .equipment-checkbox {
    margin-left: 20rpx;
    padding-top: 10rpx;
  }
}

.btnList {
  width: 100%;
  background-color: #fff;
  height: 158rpx;
  box-sizing: border-box;
  padding: 0 32rpx;
  border-top: 1px solid #ebedf0;
  align-items: center;
  flex-shrink: 0;
}

// 通用样式类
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
