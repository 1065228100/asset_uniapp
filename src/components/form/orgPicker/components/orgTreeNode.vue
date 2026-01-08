<template>
  <view class="org-tree-node-container">
    <view class="org-tree-list-item" v-for="(item, index) in dataList" :key="`${index}-${item.id}`">
      <view
        class="org-tree-item-row"
        :class="[item.active ? 'active' : '', item[disabledFiled] ? 'disabled' : '']"
        @tap="onItemClick(item)"
      >
        <view
          class="pull-down-icon i-carbon-triangle-right-solid"
          v-if="showPullDown(item)"
          :class="{ open: item.open }"
        />
        <!-- <image
          class="pull-down-icon"
          :class="{ open: item.open }"
          v-if="showPullDown(item)"
          :src="pullDown"
          mode="aspectFit"
        /> -->
        <view class="pull-down-icon" v-else></view>
        <view
          class="tree-org-icon i-carbon-finance"
          :class="[item.disabled ? 'disabled' : '']"
        ></view>
        <text
          class="tree-org-name"
          :class="[item.active ? 'active' : '', item[disabledFiled] ? 'disabled' : '']"
        >
          {{ item.name || '' }}
        </text>
      </view>
      <view class="org-tree-node-item-bg" :class="{ open: item.open }">
        <!-- <view>{{ JSON.stringify(item) }}</view> -->
        <OrgTreeNode
          :dataList="searchQuery ? item._filteredChildren || [] : item.children || []"
          @onItemClick="onItemClick"
          :disabled-filed="disabledFiled"
          :search-query="searchQuery"
        />
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
// import { defineProps, defineEmits } from 'vue'
// 引入自身组件，解决递归问题
import OrgTreeNode from './orgTreeNode.vue'
// 图片资源导入
// import pullDown from '@/assets/images/pull-down-icon.png'
// import orgNodeIcon from '@/assets/images/tree-org-node-icon.png'
// import disabledOrgNodeIcon from '@/assets/images/tree-org-node-icon-disabled.png'

// 定义组织树节点类型
interface OrgTreeItem {
  id: string | number
  name: string
  active?: boolean
  open?: boolean
  disabled?: boolean
  children?: OrgTreeItem[]
  [key: string]: any
}

const props = defineProps({
  dataList: {
    type: Array as () => OrgTreeItem[],
    default: () => [],
  },
  disabledFiled: {
    type: String,
    default: 'disabled',
  },
  searchQuery: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['onItemClick'])

/**
 * 判断是否显示下拉图标
 * @param item 组织树节点
 * @returns 是否有子节点
 */
const showPullDown = (item: OrgTreeItem): boolean => {
  const children = item.children || []
  return children.length > 0
}

/**
 * 处理节点点击事件
 * @param item 被点击的节点
 */
const onItemClick = (item: OrgTreeItem): void => {
  // 禁用
  if (item[props.disabledFiled]) {
    item.open = !item.open
    return
  }
  emit('onItemClick', item)
}
</script>

<style lang="scss" scoped>
.org-tree-node-container {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-left: 30rpx;
  .org-tree-list-item {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    .org-tree-item-row {
      box-sizing: border-box;
      display: flex;
      flex-direction: row;
      align-items: center;
      width: 100%;
      height: auto;
      min-height: 60rpx;
      padding-left: 16rpx;
      background: #fff;
      border-radius: 8rpx;
      .pull-down-icon {
        flex-shrink: 0;
        width: 14rpx;
        height: 14rpx;
        margin-right: 16rpx;
      }
      .pull-down-icon.open {
        transform: rotate(90deg);
      }
      .tree-org-icon {
        flex-shrink: 0;
        width: 22rpx;
        height: 24rpx;
        margin-right: 16rpx;
        color: rgb(240, 167, 68);
      }
      .tree-org-icon.disabled {
        color: #cdcdcd;
      }
      .tree-org-name {
        flex-grow: 1;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: var(--color, #333333);
        text-align: left;
      }
      .tree-org-name.active {
        color: #207df5;
      }
    }
    .disabled {
      color: #cdcdcd !important;
      cursor: not-allowed;
    }
    .org-tree-item-row.active {
      background: #e2eeff;
    }
    .org-tree-node-item-bg {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 0rpx;
      overflow: hidden;
    }
    .org-tree-node-item-bg.open {
      height: auto;
    }
  }
}
</style>
