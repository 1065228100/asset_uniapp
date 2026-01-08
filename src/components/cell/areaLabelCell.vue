<template>
  <view class="flex flex-col w-full">
    <view
      :class="[
        'flex flex-row w-full  min-h-[94rpx] pt-[20rpx] pb-[20rpx] box-border items-center active:opacity-70',
      ]"
      @click="onClick"
    >
      <text v-if="required" class="text-[30rpx] shrink-0 text-[#FF4419]">*</text>
      <text class="text-[#333333] text-[30rpx] font-500 shrink-0 mr-[16rpx]">
        {{ $props.title }}
      </text>
      <text v-if="!showPlaceholder" class="flex-1 text-right text-[#333333] text-[30rpx]">
        {{ address }}
      </text>
      <text v-if="showPlaceholder" class="flex-1 text-right text-[#999999] text-[28rpx]">
        请选择省市区
      </text>
      <view class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999]" />
    </view>
    <view v-if="showLine" class="flex w-full h-[2rpx] box-border bg-[#EFEFEF]"></view>
    <uv-picker
      ref="picker"
      :columns="addressList"
      keyName="areaName"
      @confirm="pickerConfirm"
      @change="pickerChange"
    ></uv-picker>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, ref, reactive, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
const LabelCell = defineComponent({
  name: 'AreaLabelCell',
  props: {
    title: { type: String, default: '' },
    showLine: { type: Boolean, default: true },
    required: { type: Boolean, default: false },
    preventPopup: { type: Boolean, default: false },
    preventMsg: { type: String, default: '' },
    defaultValue: {
      type: Array,
      default: () => {
        return [6, 69, 610]
      },
    },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const picker = ref(null)

    const address = ref('')

    const provinces = ref([]) // 省
    const cities = ref([]) // 市
    const areas = ref([]) // 区

    let pickerValue = reactive([0, 0, 0])
    const areaList = computed(() => props.defaultValue || [6, 69, 610])

    watch(
      props.defaultValue,
      (val) => {
        handlePickValueDefault(false)
      },
      { deep: true },
    )

    const addressList = computed(() => [provinces.value, cities.value, areas.value])

    const showPlaceholder = computed(() => {
      if (address.value === '') {
        return true
      }
      return false
    })
    // 点击事件
    function onClick() {
      if (props.preventPopup) {
        uni.showToast({ title: props.preventMsg || '请完善信息', icon: 'none' })
        return
      }
      picker.value?.open?.()
    }

    function pickerChange(e) {
      const { columnIndex, index, value } = e
      if (columnIndex === 0) {
        // 选择省份
        cities.value = provinces.value[index].children || []
        areas.value = cities.value[0]?.children || []
        pickerValue = [index, 0, 0]
      } else if (columnIndex === 1) {
        // 选择城市
        areas.value = cities.value[index].children || []
        pickerValue = [pickerValue[0], index, 0]
      } else if (columnIndex === 2) {
        // 选择区域
        pickerValue = [pickerValue[0], pickerValue[1], index]
      }
    }
    function pickerConfirm() {
      const province = provinces.value[pickerValue[0]]
      const city = cities.value[pickerValue[1]]
      const area = areas.value[pickerValue[2]]
      address.value = `${province.areaName}-${city.areaName}-${area.areaName}`
      emit('dataChange', {
        province: Number(province.areaId),
        city: Number(city.areaId),
        area: Number(area.areaId),
        branchAddress: `${province.areaName}${city.areaName}${area.areaName}`,
      })
    }

    function handlePickValueDefault(networking) {
      pickerValue[0] = provinces.value.findIndex(
        (item) => Number(item.areaId) === areaList.value[0],
      )
      const provincesItem = provinces.value[pickerValue[0]] || {}
      cities.value = provincesItem.children || []
      pickerValue[1] = cities.value.findIndex((item) => Number(item.areaId) === areaList.value[1])
      const citiesItem = cities.value[pickerValue[1]] || {}
      areas.value = citiesItem.children || []
      pickerValue[2] = areas.value.findIndex((item) => Number(item.areaId) === areaList.value[2])
      const areasItem = areas.value[pickerValue[2]] || {}
      if (!networking) {
        address.value = `${provincesItem.areaName}-${citiesItem.areaName}-${areasItem.areaName}`
        emit('dataChange', {
          province: areaList.value[0],
          city: areaList.value[1],
          area: areaList.value[2],
          branchAddress: `${provincesItem.areaName}${citiesItem.areaName}${areasItem.areaName}`,
        })
      }
      picker.value.setIndexs([pickerValue[0], pickerValue[1], pickerValue[2]], true)
    }

    onMounted(async () => {
      try {
        const res = await httpGet('/drsp_operation/area/tree')
        if (res?.code !== 0) {
          return
        }
        const list = (res?.data as any).result || []
        const provinceList = list.sort((left, right) => Number(left.areaId) - Number(right.areaId))
        provinces.value = provinceList || []
        cities.value = provinces.value[0].children || []
        areas.value = cities.value[0].children || []
        handlePickValueDefault(true)
      } catch (e) {
        uni.showToast({ title: '网络异常', icon: 'none' })
      }
    })

    return { picker, showPlaceholder, addressList, address, onClick, pickerChange, pickerConfirm }
  },
})

export default LabelCell
</script>

<style></style>
