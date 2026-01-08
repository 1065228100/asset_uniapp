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
          v-else
          class="w-full h-full"
          :dataList="$props.dataList"
          :emptyText="emptyText"
          :edit="edit"
          @skillsChange="skillsChange"
        ></PageContent>
      </view>
    </view>
    <view class="flex flex-row w-full mt-30rpx shrink-0">
      <BottomDoubleBtn
        v-if="!edit"
        class="flex-1"
        left-title="移除技能"
        right-title="验证技能"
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
import { defineComponent, reactive, toRefs, computed, onMounted } from 'vue'
import EmptyView from '@/components/emptyView/index.vue'
import PageContent from './view/pageContent.vue'
import BottomDoubleBtn from '@/components/button/bottomDoubleBtn.vue'
import TitleBottomDoubleBtn from '@/components/button/titleBottomDoubleBtn.vue'
import { httpPost } from '@/utils/http'

export default defineComponent({
  name: 'WaitVerifiedPage',
  components: { EmptyView, PageContent, BottomDoubleBtn, TitleBottomDoubleBtn },
  props: {
    title: { type: String, default: '' },
    dataList: {
      type: Array as () => any,
      default: () => {
        return []
      },
    },
  },
  setup(props, { emit }) {
    const emptyText = '暂无不可接单的技能'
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
        uni.showToast({ title: '暂无验证技能', icon: 'none' })
        return
      }
      edit.value = true
    }
    function onRightClick() {
      if (props.dataList.length === 0) {
        uni.showToast({ title: '暂无验证技能', icon: 'none' })
        return
      }
      const techniqueIds = []
      props.dataList.forEach((item) => {
        const children = item.children || []
        children.forEach((child) => {
          const issues = child.children || []
          issues.forEach((issue) => {
            techniqueIds.push(issue.techniqueId)
          })
        })
      })
      if (techniqueIds.length === 0) {
        uni.showToast({ title: '暂无验证技能', icon: 'none' })
        return
      }
      uni.navigateTo({
        url: '/pages-sub/skillCentre/verifySkills',
        success: (res) => {
          res.eventChannel.emit('verifySkills', techniqueIds)
        },
      })
    }
    function onCancelClick() {
      edit.value = false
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
    onMounted(() => {})
    return {
      pageContent,
      edit,
      checkTitle,
      emptyText,
      skillsChange,
      onLeftClick,
      onRightClick,
      onCancelClick,
      onConfirmClick,
      updateData,
    }
  },
})
</script>

<style lang="scss" scoped></style>
