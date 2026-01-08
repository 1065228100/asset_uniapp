<template>
  <uv-popup
    v-model="currentVisible"
    mode="bottom"
    round="20rpx"
    @close="handlePopupClose"
    @maskClick="handlePopupClose"
    :custom-style="{ width: '100%', height: '70%' }"
  >
    <view class="background">
      <view class="title-line">{{ title }}</view>
      <view class="path-line-box">
        <view class="tree-path-line">
          <view class="path-item" v-for="(path, index) in paths" :key="index">
            <text class="path-val" @click="tapParent(path, index)">{{ path[option.name] }}</text>
          </view>
          <view class="current-path">
            <text class="current-select" v-if="selectItem[option.id]">
              {{ selectItem[option.name] }}
            </text>
            <text v-else>请选择</text>
          </view>
        </view>
      </view>
      <view class="background-list">
        <view class="select-list">
          <view
            v-for="(item, index) in treeList"
            class="element-line"
            :key="index"
            @click="tapLine(item)"
          >
            <view class="element">
              <uv-checkbox
                @click.stop="changeCheck(item)"
                :name="item[option.id]"
                :checked="selectItem[option.id] && selectItem[option.id] === item[option.id]"
                activeColor="#1770FF"
              />
              <view class="fbc" style="width: 90%">
                <text class="item-name" style="margin-right: 8rpx">{{ item[option.name] }}</text>
                <view
                  class="i-carbon-chevron-right"
                  v-if="item[option.children] && item[option.children].length"
                />
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="bottomConfirm fbc">
        <view>
          <text class="bottomConfirm-select">已选择</text>
          <text class="bottomConfirm-label">{{ selectName }}</text>
        </view>
        <uv-button
          :custom-style="{ width: '200rpx' }"
          shape="circle"
          type="primary"
          @click="confirm()"
        >
          确定
        </uv-button>
      </view>
    </view>
  </uv-popup>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'

// 暂时只支持单选
const defaultOptions = {
  name: 'name',
  children: 'children',
  id: 'id',
  multiple: false, // 是否多选 暂时不管
}

// 定义组件名称
defineOptions({
  name: 'treeChoice',
})

// 定义props
interface TreeItem {
  [key: string]: any
}

interface Props {
  visible: boolean
  title?: string
  trees: TreeItem[]
  options?: Record<string, any>
  value?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  title: '请选择',
  options: () => ({}),
  value: '',
})

// 定义emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
  input: [value: string | number]
  change: [item: TreeItem, oldValue: string | number, newValue: string | number]
  close: []
}>()

// 响应式数据
const paths = ref<TreeItem[]>([]) // 选择的深度路径 item
const treeList = ref<TreeItem[]>([]) // 当前显示的 list
const selectItem = ref<TreeItem>({})

// 计算属性
const currentVisible = computed({
  get() {
    return props.visible
  },
  set(val: boolean) {
    emit('update:visible', val)
  },
})

const option = computed(() => {
  return Object.assign({ ...defaultOptions }, props.options)
})

const selectName = computed(() => {
  if (selectItem.value && selectItem.value[option.value.id]) {
    return selectItem.value.name
  } else {
    return '暂未选择'
  }
})

// 监听器
watch(
  () => currentVisible.value,
  (val) => {
    if (!val) {
      treeList.value = []
      selectItem.value = {}
      return
    }
    if (!props.value) {
      treeList.value = props.trees
      return
    }
    const pathsResult = findNodePaths(props.value, props.trees)
    selectItem.value = pathsResult.splice(pathsResult.length - 1, 1)[0] || {}
    paths.value = pathsResult
    if (pathsResult.length) {
      const lastItem = pathsResult[pathsResult.length - 1]
      treeList.value = lastItem[option.value.children]
    } else {
      treeList.value = props.trees
    }
  },
)

// 方法
const findNodePaths = (id: string | number, items: TreeItem[]): TreeItem[] => {
  const key = option.value.id
  const childrenKey = option.value.children
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item[key] === id) {
      return [item]
    } else if (item[childrenKey] && item[childrenKey].length) {
      const childPaths = findNodePaths(id, item[childrenKey])
      if (childPaths && childPaths.length) {
        return [item, ...childPaths]
      }
    }
  }
  return []
}

const changeCheck = (item: TreeItem) => {
  selectItem.value = item
}

const tapParent = (item: TreeItem, index: number) => {
  const parentNode = paths.value[index - 1]
  paths.value = paths.value.slice(0, index)
  if (parentNode) {
    treeList.value = parentNode[option.value.children]
  } else {
    treeList.value = props.trees
  }
}

const tapLine = (item: TreeItem) => {
  const children = item[option.value.children]
  if (children && children.length) {
    paths.value.push(item)
    treeList.value = children
    selectItem.value = {}
  }
}

const confirm = () => {
  console.log(selectItem.value)
  if (selectItem.value && selectItem.value[option.value.id]) {
    emit('input', selectItem.value[option.value.id])
    emit('change', selectItem.value, props.value, selectItem.value[option.value.id])
    emit('update:visible', false)
  } else {
    uni.showToast({
      title: '请选择',
      icon: 'none',
    })
  }
}

const handlePopupClose = () => {
  currentVisible.value = false
  emit('close')
}
</script>

<style scoped lang="scss">
.background {
  display: flex;
  flex-direction: column;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  width: 100%;
  height: 100%;

  .title-line {
    padding: 32rpx;
    height: 44rpx;
    font-size: 36rpx;
  }

  .path-line-box {
    padding: 22.5rpx 0 8rpx;
    margin: 0 30rpx;
    min-height: 40rpx;
    overflow-x: scroll;
    -webkit-overflow-scrolling: touch;
    border-bottom: 2rpx solid #ededed;
  }

  .tree-path-line {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .path-item {
      display: flex;
      align-items: center;

      .path-val {
        max-width: 160rpx;
        padding-right: 40rpx;
        color: #1770ff;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
    }

    .current-path {
      color: #333;
      font-size: 28rpx;
      display: flex;
      text-align: left;

      .current-select {
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
    }
  }

  .background-list {
    width: 100%;
    flex-grow: 2;
    overflow: hidden;
    overflow-y: scroll;
    -webkit-overflow-scrolling: touch;

    .select-list {
      margin: 30rpx;
      text-align: left;

      .element-line {
        padding: 10rpx 0;
        display: flex;
        align-items: center;
        font-size: 28rpx;
        justify-content: space-between;

        .element {
          display: flex;
          height: 48rpx;
          align-items: center;
          width: 100%;

          .item-name {
            font-size: 30rpx;
            padding-left: 16rpx;
          }
        }
      }
    }
  }
}

.bottomConfirm {
  width: 100%;
  border-top: 2rpx solid #f5f5f5;
  height: 200rpx;
  box-sizing: border-box;
  padding: 0 32rpx;

  .bottomConfirm-select {
    font-size: 36rpx;
    color: #1770ff;
    font-family: PingFangSC-Bold;
  }

  .bottomConfirm-label {
    font-size: 28rpx;
    color: #ccc;
    padding-top: 20rpx;
  }
}

/* 通用flex布局类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
