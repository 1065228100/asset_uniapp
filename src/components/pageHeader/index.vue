<template>
  <view class="flex flex-col w-full bg-[#ffffff] shrink-0">
    <view class="flex flex-col w-full pl-[30rpx] pr-[30rpx] box-border">
      <SearchBar
        v-model:content="searchText"
        :placeholder="$props.placeholder"
        @search="onSearch"
      ></SearchBar>
    </view>
    <view class="w-full h-[2rpx] bg-[#f4f5f6] shrink-0"></view>
    <view class="flex flex-col w-full pl-[30rpx] pr-[30rpx] box-border">
      <OrgSelect
        class="w-full"
        :includeChildAll="includeChildAll"
        @initCallBackOrgInfo="initCallBackOrgInfo"
        @dataChange="orgChange"
      ></OrgSelect>
      <OrderStatusTimeLevel
        v-if="showStatusTime"
        :showLine="false"
        :statusList="$props.statusList"
        :defaultValue="orderStatus"
        :defaultLevel="$props.defaultLevel"
        :levelList="levelList"
        @orderStatusChange="orderStatusChange"
        @dateChange="dateChange"
        @levelChange="levelChange"
      ></OrderStatusTimeLevel>
    </view>
    <view class="flex w-full h-[2rpx] bg-[#EFEFEF] shrink-0"></view>
    <view
      v-if="showOnlyTime"
      class="flex flex-row w-full h-[88rpx] bg-[#f4f5f6] shrink-0 items-center"
    >
      <text class="text-[#333333] text-[28rpx] ml-[30rpx] font-medium shrink-0">工单列表</text>
      <uv-checkbox-group
        v-model="checkboxStatus"
        shape="circle"
        labelColor="#666666"
        :customStyle="{ justifyContent: 'flex-end', marginRight: '30rpx' }"
        @change="checkboxChange"
      >
        <uv-checkbox name="1" label="仅超时"></uv-checkbox>
      </uv-checkbox-group>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted, toRefs } from 'vue'
import SearchBar from '@/components/search/index.vue'
import OrgSelect from '@/components/orgSelect/orgSelect.vue'
import OrderStatusTimeLevel from '@/components/orderStatusTimeLevel/index.vue'

import dayjs from 'dayjs'

export default defineComponent({
  name: 'PageHeader',
  components: { SearchBar, OrgSelect, OrderStatusTimeLevel },
  props: {
    headerInfos: {
      type: Object,
      default: () => ({}),
    },
    defaultStatus: { type: String, default: '' },
    statusList: {
      type: Array,
      default: () => {
        return []
      },
    },
    defaultLevel: { type: String, default: '' },
    levelList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    placeholder: { type: String, default: '请输入搜索内容' },
    showOnlyTime: { type: Boolean, default: true },
    showStatusTime: { type: Boolean, default: true },
  },
  emits: ['dataChange'],
  setup(props, { emit }) {
    const state = reactive({
      searchText: '',
      includeChildAll: true,
      orderStatus: '',
      beginTime: '',
      endTime: '',
      checkboxStatus: [],
      init: true,
      priorityLevel: '',
    })

    const {
      searchText,
      includeChildAll,
      orderStatus,
      beginTime,
      endTime,
      checkboxStatus,
      init,
      priorityLevel,
    } = toRefs(state)

    const selectOrgId = ref<string>('') // 选中的组织id

    const orderStatusList = computed(() => {
      return props.statusList || []
    })

    function initCallBackOrgInfo(obj) {
      selectOrgId.value = obj?.orgId || ''
    }
    function onSearch() {
      dataChange()
    }
    function orgChange(obj, isConfirm) {
      //  不是点击确定按钮不调用
      if (!isConfirm) {
        selectOrgId.value = obj.orgId || ''
        return
      }
      selectOrgId.value = obj.orgId || ''
      includeChildAll.value = obj.includeChildAll
      dataChange()
    }

    function orderStatusChange(obj) {
      orderStatus.value = obj.key
      dataChange()
    }
    function dateChange(obj) {
      beginTime.value = obj.beginTime
      endTime.value = obj.endTime
      dataChange()
    }
    function levelChange(obj) {
      priorityLevel.value = obj.key
      dataChange()
    }
    function checkboxChange() {
      dataChange()
    }
    function dataChange() {
      let responseStatus = ''
      if (checkboxStatus.value.length > 0) {
        responseStatus = checkboxStatus.value[0]
      }
      // orderStatus 为比较特殊 ERROR 为适配 abnormalFilter
      emit('dataChange', {
        abnormalFilter: orderStatus.value === 'ERROR',
        providerId: selectOrgId.value,
        keyword: searchText.value,
        includeChildAll: includeChildAll.value,
        status: orderStatus.value === 'ERROR' ? '' : orderStatus.value,
        beginTime: beginTime.value,
        endTime: endTime.value,
        responseStatus,
        priorityLevel: priorityLevel.value,
      })
    }

    onMounted(async () => {
      endTime.value = dayjs().format('YYYY-MM-DD')
      beginTime.value = dayjs().subtract(1, 'year').format('YYYY-MM-DD')
      orderStatus.value = props.defaultStatus || ''
      priorityLevel.value = props.defaultLevel || ''
    })
    return {
      searchText,
      selectOrgId,
      includeChildAll,
      orderStatusList,
      checkboxStatus,
      orderStatus,
      initCallBackOrgInfo,
      onSearch,
      orgChange,
      orderStatusChange,
      dateChange,
      checkboxChange,
      levelChange,
    }
  },
})
</script>

<style></style>
