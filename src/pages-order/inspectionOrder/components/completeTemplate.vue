<!--
 * @Descripttion: 完工/审核页面内的巡检模板检查填写
 * @Author: hehua
 * @Date: 2024-06-20 15:10:46
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-27 19:32:19
-->
<template>
  <view class="completeTemplate">
    <uv-collapse v-model="activeNames">
      <uv-collapse-item
        v-for="(groupItem, index) in deviceGroupList"
        :title="groupItem.name"
        :name="groupItem.id"
        :key="index"
      >
        <template #title>
          <view class="group fc">
            <image
              class="group-icon"
              :src="`${IMG_BASE_URL}/order/groupIcon.png`"
              mode="aspectFill"
              style="width: 24rpx; height: 24rpx"
            />
            <text class="group-title">{{ groupItem.name }}</text>
          </view>
        </template>
        <view
          class="inspectTaskTemp-item"
          v-for="typeItem in groupItem.deviceTypeList"
          :key="typeItem.id"
        >
          <view class="type fc">
            <image
              class="type-icon"
              :src="`${IMG_BASE_URL}/order/typeIcon.png`"
              mode="aspectFill"
              style="width: 20rpx; height: 20rpx"
            />
            <text class="type-title">{{ typeItem.name }}</text>
          </view>
          <view v-for="contItem in typeItem.contentList" :key="contItem.id">
            <text class="contItem-title">{{ contItem.contentNo }}、{{ contItem.name }}</text>
            <view class="referenceStandards">
              <view class="qualified-row">
                <text class="qualified-label">是否合格：</text>
                <uv-radio-group
                  v-model="contItem.qualified"
                  direction="row"
                  @change="qualifiedChange"
                  class="radio-group"
                >
                  <uv-radio :name="1" label="是" class="radio-item"></uv-radio>
                  <uv-radio :name="0" label="否" :customStyle="{ marginLeft: '10rpx' }"></uv-radio>
                </uv-radio-group>
              </view>
            </view>
          </view>
        </view>
      </uv-collapse-item>
    </uv-collapse>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'

// 响应式数据
const deviceGroupList = ref<any[]>([])
const activeNames = ref<any[]>([])
const inspectChildOrderContentList = ref<any[]>([]) // 巡检清单

// 获取路由参数
const taskOrderNo = ref('')

// 获取路由参数
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage?.options || {}
  taskOrderNo.value = options.taskOrderNo || ''
})

// 定义emit
const emit = defineEmits(['qualifiedChange'])

// 选择当前所需要的巡检模板
const selectGroupList = (checkList: any) => {
  if (checkList.deviceGroupList && checkList.deviceGroupList.length) {
    initList(checkList.deviceGroupList, true)
  }
}

// 获取巡检任务模板列表 - 外部调用
const getInspectionTaskTemplate = async () => {
  try {
    const { data } = await httpGet('/drsp_elf/inspect/order/template', {
      taskOrderNo: taskOrderNo.value,
    })
    activeNames.value = []
    inspectChildOrderContentList.value = []
    initList(data.deviceGroupList || [])
  } catch (error) {
    console.error('获取巡检模板失败:', error)
  }
}

// 格式化列表 - 增加activeNames默认展开项，增加巡检清单列表项，默认qualified为1
const initList = (list: any[], hasList?: boolean) => {
  deviceGroupList.value = []
  inspectChildOrderContentList.value = []
  console.log('list', list)
  list.forEach((groupItem) => {
    activeNames.value.push(groupItem.id)
    groupItem.deviceTypeList.forEach((typeItem: any) => {
      typeItem.contentList.forEach((contItem: any) => {
        if (!hasList) contItem.qualified = 1
        inspectChildOrderContentList.value.push({
          contentId: contItem.id,
          qualified: contItem.qualified,
        })
      })
    })
  })
  console.log(JSON.parse(JSON.stringify(list)))
  deviceGroupList.value = JSON.parse(JSON.stringify(list))
  changeQualifiedRule()
}

// 是否合格选择改变事件
const qualifiedChange = () => {
  inspectChildOrderContentList.value = []
  deviceGroupList.value.forEach((groupItem) => {
    groupItem.deviceTypeList.forEach((typeItem: any) => {
      typeItem.contentList.forEach((contItem: any) => {
        inspectChildOrderContentList.value.push({
          contentId: contItem.id,
          qualified: contItem.qualified,
        })
      })
    })
  })
  changeQualifiedRule()
}

// 改变巡检建议的表单检查规则
const changeQualifiedRule = () => {
  emit('qualifiedChange', inspectChildOrderContentList.value)
}

// 暴露给父组件的方法
defineExpose({
  selectGroupList,
  getInspectionTaskTemplate,
})
</script>
<style lang="scss" scoped>
.completeTemplate {
  .contItem-title {
    font-size: 26rpx; // 0.3467rem * 75
    color: #333333;
    line-height: 36rpx; // 0.48rem * 75
    text-align: left;
    margin-top: 24rpx; // 0.32rem * 75
  }

  .group {
    .group-icon {
      width: 24rpx; // 0.32rem * 75
      height: 24rpx; // 0.32rem * 75
      margin: 0 20rpx; // 10px * 2
    }

    .group-title {
      height: 48rpx; // 0.64rem * 75
      font-size: 30rpx; // 0.4rem * 75
      font-family: PingFangSC-Bold;
      color: #222222;
      line-height: 48rpx; // 0.64rem * 75
    }
  }
}

:deep(.uv-collapse-item__content) {
  padding: 2rpx 0 24rpx; // 0.0267rem * 75, 0.32rem * 75
  margin: 0 32rpx 20rpx; // 0.4267rem * 75, 0.2667rem * 75
  border-radius: 10rpx; // 0.1333rem * 75
}

.type {
  height: 42rpx; // 0.56rem * 75
  font-family: PingFangSC-Medium;
  font-size: 30rpx; // 0.4rem * 75
  color: #333333;
  line-height: 42rpx; // 0.56rem * 75
  position: relative;
  // padding-top: 30rpx; // 0.4rem * 75

  .type-icon {
    width: 20rpx; // 0.2667rem * 75
    margin-right: 14rpx; // 0.1867rem * 75
  }

  .type-title {
    font-family: PingFangSC-Bold;
    font-size: 30rpx; // 0.4rem * 75
    color: #222222;
  }
}

.referenceStandards {
  width: 100%;
  box-sizing: border-box;
  padding: 30rpx; // 0.4rem * 75
  margin-top: 8rpx; // 0.1067rem * 75
  background-color: #f5f9fc;
  border-radius: 8rpx; // 0.1067rem * 75
}

.qualified-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.qualified-label {
  font-size: 28rpx;
  color: #333;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.radio-group {
  display: flex;
  align-items: center;
}

:deep(.radio-item) {
  margin-right: 40rpx;
}

:deep(.radio-item:last-child) {
  margin-right: 0;
}
</style>
