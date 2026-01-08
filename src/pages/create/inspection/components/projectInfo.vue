<template>
  <view class="flex flex-col w-full shrink-0">
    <LabelCell title="项目名称" :placeholder="maintainName" :disabled="true"></LabelCell>
    <LabelCell title="客户商" :placeholder="customerTenantName" :disabled="true"></LabelCell>
    <LabelCell
      title="合同方"
      :placeholder="customerName"
      :disabled="true"
      :showLine="false"
    ></LabelCell>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import LabelCell from '@/components/cell/labelCell.vue'
export default defineComponent({
  name: 'ProjectInfo',
  components: { LabelCell },
  props: {
    dataObj: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  setup(props, { emit }) {
    const maintainName = computed(() => {
      return props.dataObj.maintainName || ''
    })
    const customerTenantName = computed(() => {
      return props.dataObj.customerTenantName || ''
    })
    const customerName = computed(() => {
      return props.dataObj.customerName || ''
    })
    return { maintainName, customerTenantName, customerName }
  },
})
</script>

<style></style>
