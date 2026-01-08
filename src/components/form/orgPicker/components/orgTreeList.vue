<template>
  <view class="org-tree-list-container">
    <view class="org-tree-list-item" v-for="(item, index) in dataList" :key="`${index}-${item.id}`">
      <view
        class="org-tree-item-row flex items-center w-full"
        :class="[item.active ? 'active' : '', item[disabledFiled] ? 'disabled' : '']"
        @tap="handleItemClick(item)"
      >
        <view
          class="pull-down-icon i-carbon-triangle-right-solid mr-4 flex-shrink-0"
          :class="{ open: item.open }"
        />
        <view
          class="tree-org-icon i-carbon-load-balancer-classic mr-4 flex-shrink-0 text-blue-500"
        />
        <text
          class="tree-org-name flex-grow-1 text-left"
          :class="[item.active ? 'active' : '', item[disabledFiled] ? 'disabled' : '']"
        >
          {{ item.name || '' }}
        </text>
      </view>
      <view class="org-tree-node" :class="{ open: item.open }">
        <org-tree-node
          :dataList="searchQuery ? item._filteredChildren || [] : item.children || []"
          @onItemClick="handleItemClick"
          :disabledFiled="disabledFiled"
          :searchQuery="searchQuery"
        />
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
// import { defineProps, defineEmits } from 'vue'
// import pullDownIcon from '@/assets/images/pull-down-icon.png'
// import treeOrgIconImg from '@/assets/images/tree-org-icon.png'
import OrgTreeNode from './orgTreeNode.vue'

interface OrgItem {
  id: string | number
  name: string
  open?: boolean
  active?: boolean
  children?: OrgItem[]
  [key: string]: any
}

const props = defineProps({
  dataList: {
    type: Array as () => OrgItem[],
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

const emit = defineEmits(['onOrgItemClick'])

/**
 * 处理组织项点击事件
 * @param item 组织项数据
 */
const handleItemClick = (item: OrgItem) => {
  // 禁用项只切换展开状态不触发选中
  if (item[props.disabledFiled]) {
    item.open = !item.open
    return
  }

  // 切换展开和选中状态
  item.open = !item.open
  item.active = !item.active

  // 触发父组件的点击事件
  emit('onOrgItemClick', item)
}
</script>

<style lang="scss" scoped>
.org-tree-list-container {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding-right: 30rpx;
  padding-left: 30rpx;

  .org-tree-list-item {
    display: flex;
    flex-direction: column;
    width: 100%;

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

        &.open {
          transform: rotate(90deg);
        }
      }

      .tree-org-icon {
        flex-shrink: 0;
        width: 22rpx;
        height: 24rpx;
        margin-right: 16rpx;
        color: #207df5;
      }

      .tree-org-name {
        flex-grow: 1;
        font-family: PingFangSC-Medium;
        font-size: 26rpx;
        color: #333333;
        text-align: left;

        &.active {
          color: #207df5;
        }
      }
    }

    .disabled {
      color: #cdcdcd !important;
      cursor: not-allowed;
    }

    .org-tree-item-row.active {
      background: #e2eeff;
    }

    .org-tree-node {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 0;
      overflow: hidden;

      &.open {
        height: auto;
      }
    }
  }
}
</style>
