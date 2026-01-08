<template>
  <view class="flex flex-row w-full h-[80rpx] items-center shrink-0" @click.stop="onClick">
    <text class="flex-1 truncate text-[#333333] text-[28rpx]">
      {{ content }}
    </text>
    <view
      class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999999] shrink-0"
    />
    <image
      class="shrink-0 w-[30rpx] h-[30rpx] shrink-0 ml-20rpx"
      :src="deleteIcon"
      @click.stop="onDeleteClick"
    />
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'ContentItem',
  props: {
    dataObj: { type: Object, default: () => ({}) },
  },
  setup(props, { emit }) {
    const deleteIcon = Icons.images.deleteIcon
    const content = computed(() => {
      const { provinceName = '', cityName = '', countyName = '', streetName = '' } = props.dataObj
      let name = ''
      if (provinceName) {
        name = provinceName
      }
      if (cityName) {
        name += ' - ' + cityName
      }
      if (countyName) {
        name += ' - ' + countyName
      }
      if (streetName) {
        name += ' - ' + streetName
      }
      return name
    })
    function onClick() {
      emit('click')
    }
    function onDeleteClick() {
      emit('deleteClick')
    }
    onMounted(() => {})
    return { deleteIcon, content, onClick, onDeleteClick }
  },
})
</script>

<style lang="scss" scoped></style>
