<template>
  <view class="addParticipation">
    <view class="contentCard performanceCard">
      <view class="detail-title">参与信息</view>
      <!-- 参与人员（多选） -->
      <view class="hasRule cell-item fbc" @click="openWorkSelect">
        <view class="cell-title">参与人员（多选）</view>
        <view class="i-carbon-chevron-right cell-arrow"></view>
      </view>

      <view class="performance" v-if="selectEngineers && selectEngineers.length">
        <view
          class="performance-item"
          v-for="item in selectEngineers"
          :key="item.typeId || item.id"
        >
          <view class="performance-userBox fc">
            <text class="performance-title">{{ item.name }}</text>
            <text
              class="performance-confirm"
              v-if="confirmObj(item.confirm)"
              :style="{ 'background-color': confirmObj(item.confirm).color }"
            >
              {{ confirmObj(item.confirm).text }}
            </text>
          </view>
          <text class="performance-score">{{ item.phone }}</text>
        </view>
      </view>
      <uv-empty v-else :text="'暂无参与人员'" />
    </view>

    <!-- 参与人员列表弹窗 -->
    <uv-popup ref="popupRef" mode="bottom" :round="20" :overlay="true" :closeOnClickOverlay="false">
      <view class="popup-container-wrapper" style="height: 950rpx">
        <view class="popup-titleBox fbc">
          <view class="popup-title">参与人员选择</view>
          <view class="icon-crossBox fcc" @click="closePopup">
            <view class="i-carbon-close icon-cross"></view>
          </view>
        </view>
        <view class="popup-container">
          <uv-checkbox-group v-model="selectedIds" v-if="allEngineers.length">
            <view class="checkbox-list">
              <view
                v-for="(item, index) in allEngineers"
                :key="item.key"
                class="checkbox-item fbc"
                @click="toggleItem(index, item.disabled)"
              >
                <view class="checkbox-content">
                  <text class="checkbox-title">{{ item.label }}</text>
                  <text class="checkbox-phone">{{ item.phone }}</text>
                </view>
                <uv-checkbox :disabled="item.disabled" :name="item.key" />
              </view>
            </view>
          </uv-checkbox-group>
          <uv-empty v-else :text="'暂无参与人员'" />
        </view>
        <view class="popup-bottom">
          <uv-button type="primary" @click="confirmSelect">确定</uv-button>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
// import MultipleSelect from '@/components/popup/multipleSelect.vue' // 暂时注释，使用占位组件

defineOptions({
  name: 'AddParticipation',
})

interface Engineer {
  id: string
  userId: string
  name: string
  phone: string
  confirm?: boolean
  key?: string
  label?: string
  disabled?: boolean
  typeId?: string
}

interface OrderDetail {
  engineerList: Engineer[]
}

const props = defineProps<{
  orderNo: string
  status: string
  orderDetail: OrderDetail
  moduleConfig?: any
}>()

const emit = defineEmits<{
  engineersChange: [engineerIds: string[]]
}>()

// 响应式数据
const popupRef = ref()
const engineerIds = ref<string[]>([]) // 当前已经选择的工程师id
const allEngineers = ref<Engineer[]>([]) // 全部工程师列表
const selectEngineers = ref<Engineer[]>([]) // 当前已经选择的工程师
const selectedIds = ref<string[]>([]) // 弹窗中临时选择的ID

// 计算属性
const confirmObj = computed(() => {
  return (confirm: boolean | undefined) => {
    const confirmObj = { text: '', color: '' }
    if (props.status !== 'READY_APPROVE') return false
    if (typeof confirm !== 'boolean') return false
    confirmObj.text = confirm ? '认可' : '不认可'
    confirmObj.color = confirm ? '#007bff' : '#f4a126'
    return confirmObj
  }
})

// 方法
const init = () => {
  const engineerList = props.orderDetail?.engineerList || []
  engineerIds.value = engineerList.map((v) => v.id)
  selectEngineers.value = [...engineerList]
  getEngineerList()
}

const getEngineerList = async () => {
  if (!props.orderNo) return
  try {
    const { data } = await httpPost('/drsp_elf/order/engineer/list', { orderNo: props.orderNo })
    const allEngineersData = data.result || []
    allEngineersData.forEach((v: Engineer) => {
      v.id = v.userId
      v.key = v.userId
      v.label = v.name
      const _arr = selectEngineers.value.find((item) => item.id === v.id)
      if (_arr) {
        v.confirm = _arr.confirm
      }
    })
    allEngineers.value = allEngineersData
  } catch (error) {
    console.error('获取工程师列表失败:', error)
  }
}

const openWorkSelect = () => {
  selectedIds.value = [...engineerIds.value]
  if (popupRef.value) {
    popupRef.value.open()
  }
}

const closePopup = () => {
  if (popupRef.value) {
    popupRef.value.close()
  }
}

const toggleItem = (index: number, disabled?: boolean) => {
  if (disabled) return
  // uv-checkbox-group会自动处理选中状态，这里不需要手动切换
  // 但保留方法以防需要其他逻辑
}

const confirmSelect = () => {
  engineerIds.value = [...selectedIds.value]
  selectEngineers.value = allEngineers.value.filter((v) => selectedIds.value.includes(v.id))
  emit('engineersChange', engineerIds.value)
  closePopup()
}

const engineersChange = (e: string[]) => {
  engineerIds.value = e
  selectEngineers.value = allEngineers.value.filter((v) => e.includes(v.id))
  emit('engineersChange', e)
}

// 暴露方法和属性给父组件调用
defineExpose({
  init,
  engineerIds,
  allEngineers,
})
</script>

<style lang="scss" scoped>
.popup-container-wrapper {
  display: flex;
  flex-direction: column;
}
.addParticipation {
  .contentCard {
    padding: 0;
    margin: 32rpx;
    // padding: 20rpx 40rpx 20rpx;
    margin-bottom: 30rpx;
    background-color: #fff;
    border-radius: 16rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    font-size: 32rpx;
    color: #000000;
    padding: 20rpx;
    margin: 0 32rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #1770ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }

  .cell-item {
    padding: 18rpx 32rpx;
    background-color: #fff;
    border-bottom: 1px solid #ebedf0;

    .cell-title {
      font-size: 28rpx;
      color: #323233;
    }

    .cell-arrow {
      font-size: 32rpx;
      color: #969799;
    }
  }

  .hasRule {
    .cell-title::before {
      content: '*';
      color: red;
      margin-right: 4rpx;
    }
  }
}

.performance {
  .performance-item {
    background-color: #f9fafe;
    border-radius: 8rpx;
    padding: 32rpx 32rpx 20rpx;
    line-height: 40rpx;
    margin: 20rpx 20rpx 20rpx;
    position: relative;

    .performance-title {
      font-size: 32rpx;
      font-weight: 400;
      color: #333333;
    }

    .performance-confirm {
      font-size: 24rpx;
      padding: 0 12rpx;
      color: #fff;
      border-radius: 4rpx;
      margin-left: 10rpx;
    }

    .performance-score {
      font-size: 24rpx;
      color: #b0b0b0;
    }
  }
}

// 弹窗样式
.popup-titleBox {
  padding-top: 40rpx;
  padding-bottom: 20rpx;
  border-bottom: 1px solid #ebedf0;

  .popup-title {
    padding-left: 32rpx;
    height: 68rpx;
    line-height: 68rpx;
    font-size: 36rpx;
    font-family: PingFangSC-Bold;
    background-color: #fff;
  }

  .icon-crossBox {
    width: 100rpx;
    height: 68rpx;

    &:active {
      .icon-cross {
        color: #999;
      }
    }

    .icon-cross {
      font-size: 32rpx;
    }
  }
}

.popup-container {
  flex: 1;
  overflow-y: auto;
  padding: 20rpx 0;

  .checkbox-list {
    width: 100%;
    .checkbox-item {
      padding: 24rpx 32rpx;
      border-bottom: 1px solid #ebedf0;

      .checkbox-content {
        flex: 1;

        .checkbox-title {
          font-size: 32rpx;
          color: #333;
          display: block;
          margin-bottom: 8rpx;
        }

        .checkbox-phone {
          font-size: 24rpx;
          color: #666;
          display: block;
        }
      }
    }
  }
}

.popup-bottom {
  padding: 32rpx;
  border-top: 1px solid #ebedf0;
  background-color: #fff;
}

// 全局样式类
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
