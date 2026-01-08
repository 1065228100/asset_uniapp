<template>
  <uv-popup
    ref="popup"
    :mode="$props.position"
    round="32rpx"
    @close="handlePopupClose"
    @maskClick="handlePopupClose"
    :overlay="true"
    :custom-style="{ width: '100%' }"
  >
    <view class="org-tree-container">
      <view class="org-tree-header-bg">
        <view class="org-tree-header-title">{{ $props.defaultTitle }}</view>
        <view class="closed-button" @click="handlePopupClose">
          <uv-icon class="closed-button-icon" name="close" size="36rpx" color="#8c9190" />
        </view>
      </view>

      <!-- 添加搜索框 -->
      <view class="search-bar">
        <uv-search
          v-model="searchQuery"
          shape="round"
          :placeholder="$props.placeholder"
          :showAction="false"
        />
      </view>

      <scroll-view
        class="org-tree-list-bg"
        :scroll-y="true"
        :scroll-top="scrollTop"
        @scroll="onScroll"
      >
        <template v-if="filteredTreeList && filteredTreeList.length > 0">
          <OrgTreeList
            :dataList="filteredTreeList"
            @onOrgItemClick="onOrgItemClick"
            :disabledFiled="$props.disabledFiled"
            :searchQuery="searchQuery"
          />
        </template>
        <template v-else>
          <view class="empty-data-tip">暂无数据</view>
        </template>
      </scroll-view>

      <view class="org-tree-bottom">
        <view class="select-org-bg">
          <view class="select-org-title">已选择：</view>
          <view class="select-org-name">{{ selectOrg.name || '' }}</view>
        </view>
        <view class="confirm-button" @click="onConfirmClick">确定</view>
      </view>
    </view>
  </uv-popup>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch } from 'vue'
import OrgTreeList from './orgTreeList.vue'
import { findNodeByField } from '@/utils/index'

export default defineComponent({
  name: 'OrgTreePopup',
  components: { OrgTreeList },
  props: {
    position: { type: String, default: 'bottom' },
    defaultTitle: { type: String, default: '机构选择' },
    defaultExpand: { type: Boolean, default: true },
    show: { type: Boolean, default: false },
    placeholder: { type: String, default: '请输入机构名称模糊查询' },
    orgId: { type: String, default: '' },
    dataList: { type: Array, default: () => [] },
    disabledFiled: { type: String },
  },
  emits: ['alertClose', 'onConfirm'],
  setup(props, { emit, expose }) {
    const popup = ref<any>(null)
    const selectOrg = ref<any>({})
    const selectOrgId = ref(props.orgId)
    const searchQuery = ref('')
    const isNotFirst = ref(false)
    const scrollTop = ref(0)

    // 过滤树节点
    function filterTreeByName(tree: any[], query: string) {
      return tree.filter((node) => {
        const match = node.name.includes(query)

        let hasMatchingChildren = false
        if (node.children && node.children.length) {
          const filteredChildren = filterTreeByName(node.children, query)
          hasMatchingChildren = filteredChildren.length > 0
          node._filteredChildren = filteredChildren
        }

        return match || hasMatchingChildren
      })
    }

    const filteredTreeList = computed(() =>
      searchQuery.value
        ? filterTreeByName(props.dataList as any[], searchQuery.value)
        : (props.dataList as any[]),
    )

    watch(
      () => props.show,
      (val) => {
        val ? open() : close()
      },
    )

    watch(
      () => props.dataList,
      (value) => {
        if (!value.length) return
        if (isNotFirst.value) return
        isNotFirst.value = true
        setData()
      },
      { deep: true, immediate: true },
    )

    watch(
      () => props.defaultExpand,
      () => {
        setData()
      },
    )

    watch(searchQuery, (value) => {
      if (!value) {
        clearFilteredCache(props.dataList)
      }
      setData(!!value)
      scrollTop.value = 0
    })

    watch(
      () => props.orgId,
      () => {
        selectOrgId.value = props.orgId
        setData()
      },
    )

    function handleData(list: any[], key: string, value: any) {
      const recurse = (items: any[]) => {
        items.forEach((item) => {
          item[key] = value
          if (item.children) recurse(item.children)
        })
      }
      recurse(list)
    }

    function setData(flag = false) {
      if (!filteredTreeList?.value?.length) {
        return
      }
      handleData(filteredTreeList.value, 'active', false)
      handleData(filteredTreeList.value, 'open', !!flag)
      setTraversalData(filteredTreeList.value, selectOrgId.value, flag)
      const result = findNodeByField(filteredTreeList.value, 'id', selectOrgId.value)
      if (result) emit('onConfirm', result, false)
      if (!props.disabledFiled && result) setSelectOrg(result)
    }

    function setSelectOrg(obj: any) {
      selectOrg.value = obj
      selectOrgId.value = obj.id
      handleData(filteredTreeList.value, 'active', false)
      setTraversalData(filteredTreeList.value, obj.id, true)
    }

    function onOrgItemClick(obj: any) {
      if (selectOrg.value.id === obj.id) return
      setSelectOrg(obj)
    }

    function onScroll(e) {
      // scrollTop.value = e.detail.scrollTop
    }

    function setTraversalData(
      nodes: any[],
      selectId: string,
      flag = props.defaultExpand,
      visited = new Set<string>(),
    ): boolean {
      for (const node of nodes) {
        if (visited.has(node.id)) continue
        visited.add(node.id)
        node.active = false
        node.orgName = node.name || ''
        node.orgId = node.id || ''
        if (node.id === selectId) {
          node.active = true
          node.open = flag
          selectOrg.value = node
          return true
        }
        if (node.children && node.children.length) {
          const found = setTraversalData(node.children, selectId, flag, visited)
          if (found) {
            node.open = flag
          }
        }
      }
      return false
    }

    function recoverSelectObj(nodes: any[], selectId: string, visited = new Set<string>()) {
      for (const node of nodes) {
        if (visited.has(node.id)) continue
        visited.add(node.id)
        node.active = node.id === selectId
        if (node.active) selectOrg.value = node
        if (node.children) recoverSelectObj(node.children, selectId, visited)
      }
    }

    function handlePopupClose() {
      close()
      emit('alertClose', false)
      recoverSelectObj(filteredTreeList.value, selectOrgId.value)
    }

    function onConfirmClick() {
      emit('onConfirm', selectOrg.value, true)
      close()
      emit('alertClose', false)
    }

    function open(mode?: string) {
      popup.value?.open(mode || props.position)
    }

    function close() {
      popup.value?.close()
    }
    // 清空搜索框缓存
    function clearFilteredCache(nodes) {
      if (!nodes || !nodes.length) return

      nodes.forEach((node) => {
        if (node._filteredChildren) {
          delete node._filteredChildren
        }
        if (node.children && node.children.length) {
          clearFilteredCache(node.children)
        }
      })
    }

    expose({
      open,
      close,
      selectOrgId,
      setTraversalData,
      treeList: filteredTreeList,
      onOrgItemClick,
      onConfirmClick,
    })

    return {
      popup,
      selectOrg,
      selectOrgId,
      searchQuery,
      filteredTreeList,
      handlePopupClose,
      onConfirmClick,
      onOrgItemClick,
      scrollTop,
      onScroll,
    }
  },
})
</script>

<style lang="scss" scoped>
.org-tree-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 800rpx;
  overflow: hidden;
  background: #fff;
  .org-tree-header-bg {
    box-sizing: border-box;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    width: 100%;
    height: 90rpx;
    padding-left: 30rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(0, 0, 0, 0.06);
    .org-tree-header-title {
      flex-grow: 1;
      font-family: PingFangSC-Medium;
      font-size: 30rpx;
      text-align: left;
    }
    .closed-button {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 80rpx;
      height: 60rpx;
      .closed-button-icon {
        font-size: 36rpx;
        color: #8c9190;
      }
      &:active {
        opacity: 0.7;
      }
    }
  }
  .search-bar {
    padding: 20rpx;
  }
  .org-tree-list-bg {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    height: calc(100% - 220rpx) !important;
    padding-top: 20rpx;
    box-shadow: 0rpx 2rpx 8rpx 0rpx rgba(0, 0, 0, 0.06);
    .empty-data-tip {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: 40rpx 0;
      font-size: 32rpx;
      color: #999;
    }
  }
  .org-tree-bottom {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    flex-shrink: 0;
    align-items: center;
    width: 100%;
    padding: 30rpx;
    .select-org-bg {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
      align-items: center;
      .select-org-title {
        width: 100%;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: #0366ff;
        text-align: left;
      }
      .select-org-name {
        width: 100%;
        margin-top: 16rpx;
        font-family: PingFangSC-Regular;
        font-size: 26rpx;
        color: #999999;
        text-align: left;
      }
    }
    .confirm-button {
      box-sizing: border-box;
      flex-shrink: 0;
      padding: 12rpx 36rpx 10rpx 36rpx;
      font-family: PingFangSC-Medium;
      font-size: 30rpx;
      color: #fff;
      background: #0366ff;
      border-radius: 80rpx;
      &:active {
        opacity: 0.7;
      }
    }
  }
}
</style>
