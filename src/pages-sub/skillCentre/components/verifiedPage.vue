<template>
  <view class="flex flex-col w-full h-full">
    <view class="flex-1 flex flex-col w-full overflow-hidden p-[0rpx_32rpx_0_32rpx] box-border">
      <view class="flex flex-col w-full h-full bg-[#ffffff] rounded-[0_0_20rpx_20rpx]">
        <EmptyView
          v-if="$props.dataList.length === 0"
          class="w-full h-full"
          :emptyText="emptyText"
        ></EmptyView>
        <PageContent
          ref="pageContent"
          class="w-full h-full"
          :dataList="$props.dataList"
          :emptyText="emptyText"
          :edit="edit"
          @skillsChange="skillsChange"
          v-else
        ></PageContent>
      </view>
    </view>
    <view class="flex flex-row w-full mt-30rpx shrink-0">
      <BottomDoubleBtn
        v-if="!edit"
        class="flex-1"
        left-title="移除技能"
        right-title="添加技能"
        @left-click="onLeftClick"
        @right-click="onRightClick"
      ></BottomDoubleBtn>
      <TitleBottomDoubleBtn
        v-else
        class="flex-1"
        :title="checkTitle"
        left-title="取消编辑"
        right-title="确认移除"
        @left-click="onCancelClick"
        @right-click="onConfirmClick"
      ></TitleBottomDoubleBtn>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import EmptyView from '@/components/emptyView/index.vue'
import PageContent from './view/pageContent.vue'
import BottomDoubleBtn from '@/components/button/bottomDoubleBtn.vue'
import TitleBottomDoubleBtn from '@/components/button/titleBottomDoubleBtn.vue'
import { httpPost } from '@/utils/http'

export default defineComponent({
  name: 'VerifiedPage',
  components: { EmptyView, PageContent, BottomDoubleBtn, TitleBottomDoubleBtn },
  props: {
    title: { type: String, default: '' },
    dataRightList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
    dataList: {
      type: Array as () => any[],
      default: () => {
        return []
      },
    },
  },
  emits: ['refresh'],
  setup(props, { emit }) {
    const emptyText = '暂无可接单的技能'
    const state = reactive({ edit: false, checkTitle: '已选0项', selectList: [] })
    const { edit, checkTitle, selectList } = toRefs(state)
    const pageContent = ref(null)

    function updateData() {
      if (props.dataList.length !== 0) {
        pageContent?.value.updateData()
      } else {
        edit.value = false
      }
    }

    function onLeftClick() {
      if (props.dataList.length === 0) {
        uni.showToast({ title: '暂无证技能', icon: 'none' })
        return
      }
      edit.value = true
    }
    function onRightClick() {
      uni.navigateTo({
        url: '/pages-sub/skillCentre/category',
        success: (res) => {
          const list = [...props.dataList, ...props.dataRightList]
          res.eventChannel.emit('verifySkillsCategory', list)
        },
      })
    }

    function onCancelClick() {
      edit.value = false
    }

    async function onConfirmClick() {
      if (selectList.value.length === 0) {
        uni.showToast({ title: '请选择技能', icon: 'none' })
        return
      }
      const techniqueIds = selectList.value.map((i) => i.techniqueId)
      const params = { techniqueIds }
      uni.showLoading({
        title: '正在删除...',
        mask: true,
        complete: async () => {
          try {
            const res = await httpPost<any>('/drsp_operation/technique/engineer/remove', params)
            uni.hideLoading()
            if (res?.code !== 0) {
              uni.showToast({ title: '删除失败', icon: 'none', mask: true })
              return
            }
            selectList.value = []
            uni.showToast({
              title: '删除成功',
              icon: 'success',
              mask: true,
              complete: () => {
                setTimeout(() => {
                  checkTitle.value = `已选0项`
                  emit('refresh')
                }, 1000)
              },
            })
          } catch (error) {
            uni.hideLoading()
          }
        },
      })
    }

    function skillsChange(obj) {
      if (obj.active) {
        selectList.value.push(obj)
      } else {
        const idx = selectList.value.findIndex((item) => item.techniqueId === obj.techniqueId)
        if (idx !== -1) {
          selectList.value.splice(idx, 1)
        }
      }
      checkTitle.value = `已选${selectList.value.length}项`
    }

    onMounted(() => {})
    return {
      pageContent,
      edit,
      checkTitle,
      emptyText,
      onLeftClick,
      onRightClick,
      onCancelClick,
      onConfirmClick,
      skillsChange,
      updateData,
    }
  },
})
</script>

<style lang="scss" scoped></style>
