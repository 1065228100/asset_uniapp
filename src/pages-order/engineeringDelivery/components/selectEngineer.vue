<template>
  <view class="selectEngineer contentCard">
    <view class="detail-title">派单信息</view>
    <view>
      <!-- 工程单不需要选择服务站 -->
      <view class="selectEngineer-titleBox fbc">
        <view class="selectEngineer-title">{{ orderDetail.providerName }}</view>
        <!-- <view class="i-carbon-chevron-right selectEngineer-titleIcon" /> -->
      </view>
      <view class="engineerList" v-if="!loading">
        <template v-if="engineerList.length">
          <view class="engineerList-item fbc" v-for="item in engineerList" :key="item.userNo">
            <view class="fc">
              <view class="engineer-checkbox fcc" @click="checkItem(item)">
                <view
                  class="i-carbon-checkmark-filled"
                  :style="{
                    color: engineerUserNos.includes(item.userNo) ? '#1989fa' : '#cccccc',
                    fontSize: '40rpx',
                  }"
                />
              </view>
              <image
                class="engineer-avatar"
                :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
                alt=""
              />
              <view>
                <text class="engineer-name">{{ item.name }}</text>
                <text class="engineer-phone">{{ item.phone }}</text>
              </view>
            </view>
            <text
              class="cancelOwner"
              v-if="ownerUserNo === item.userNo"
              @click="setOwner(item, false)"
            >
              取消设置
            </text>
            <text class="ownerUserNo" v-else @click="setOwner(item, true)">设置为负责人</text>
          </view>
        </template>
        <uv-empty v-else mode="search" text="请到管理站添加工程师" />
      </view>
      <view v-else class="fcc" style="width: 100%; height: 200rpx">
        <uv-loading-page loading />
      </view>
    </view>

    <!-- 工程单不需要选择服务站，所以注释掉TreeChoice组件 -->
    <!--
    <TreeChoice
      :visible="isShowPopup"
      title="站点选择"
      :trees="orgTree"
      :value="orgInfo.id"
      @update:visible="handleAlertClose"
      @change="changeOrg"
    />
    -->
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
// import TreeChoice from '@/components/treeChoice/index.vue' // 工程单不需要选择服务站

// 定义组件名称
defineOptions({
  name: 'selectEngineer',
})

// 定义props
interface OrderDetail {
  orderNo: string
  providerId?: string
  providerName?: string
  [key: string]: any
}

interface OrgItem {
  id: string
  name: string
  [key: string]: any
}

interface EngineerItem {
  userNo: string
  name: string
  phone: string
  [key: string]: any
}

interface Props {
  orderDetail: OrderDetail
  orgTree: OrgItem[]
}

const props = defineProps<Props>()

// 定义emits
const emit = defineEmits<{
  change: [data: { engineerUserList: EngineerItem[]; ownerUserNo: string }]
  setInfo: [org: OrgItem]
}>()

// 响应式数据
const ownerUserNo = ref('')
const checked = ref(false)
const currentOrg = ref<OrgItem>({} as OrgItem)
const engineerList = ref<EngineerItem[]>([])
const loading = ref(false)
const engineerUserList = ref<EngineerItem[]>([])
const engineerUserNos = ref<string[]>([])
const orgName = ref('')
// const isShowPopup = ref(false) // 工程单不需要选择服务站

// 计算属性
const orgInfo = computed(() => {
  if (currentOrg.value?.name) {
    return currentOrg.value
  } else {
    return props.orgTree[0] || { id: '', name: '' }
  }
})

// 监听器
watch(
  () => engineerUserList.value,
  () => {
    emit('change', {
      engineerUserList: engineerUserList.value,
      ownerUserNo: ownerUserNo.value,
    })
  },
)

watch(
  () => ownerUserNo.value,
  () => {
    emit('change', {
      engineerUserList: engineerUserList.value,
      ownerUserNo: ownerUserNo.value,
    })
  },
)

// 方法
const getEngineerrecommend = async () => {
  loading.value = true
  try {
    const { data } = await httpGet('/drsp_elf/engineer/recommend', {
      providerId: props.orderDetail?.providerId || orgInfo.value?.id,
      orderNo: props.orderDetail.orderNo,
    })
    engineerList.value = data.result || []
  } catch (error) {
    console.error('获取工程师推荐失败:', error)
    engineerList.value = []
  } finally {
    loading.value = false
  }
}

const checkItem = (item: EngineerItem) => {
  const index = engineerUserNos.value.indexOf(item.userNo)
  if (index !== -1) {
    engineerUserNos.value.splice(index, 1)
    engineerUserList.value.splice(index, 1)
  } else {
    engineerUserNos.value.push(item.userNo)
    engineerUserList.value.push(item)
  }
  if (item.userNo === ownerUserNo.value) {
    ownerUserNo.value = ''
  }
}

// 设置负责人
const setOwner = (item: EngineerItem, isSet: boolean) => {
  if (isSet) {
    const index = engineerUserNos.value.indexOf(item.userNo)
    if (index === -1) {
      engineerUserNos.value.push(item.userNo)
      engineerUserList.value.push(item)
    }
  }
  ownerUserNo.value = isSet ? item.userNo : ''
}

// 工程单不需要选择服务站，所以注释掉相关方法
/*
const changeOrg = (item: OrgItem, oldValue: string | number, newValue: string | number) => {
  console.log('changeOrg', item)
  // 切换机构清空已选人员列表
  engineerUserNos.value = []
  engineerUserList.value = []
  ownerUserNo.value = ''
  emit('change', {
    engineerUserList: engineerUserList.value,
    ownerUserNo: ownerUserNo.value,
  })
  // 切换机构更换机构信息
  emit('setInfo', item)
  currentOrg.value = item
  getEngineerrecommend()
}

// 打开弹窗
const openPopup = () => {
  isShowPopup.value = true
}

// 处理弹窗关闭事件
const handleAlertClose = (value: boolean) => {
  isShowPopup.value = value
}
*/

// 生命周期
onMounted(() => {
  getEngineerrecommend()
})
</script>

<style lang="scss" scoped>
.selectEngineer {
  padding-top: 40rpx;
  margin-top: 20rpx;
  color: #333;

  .selectEngineer-titleBox {
    .selectEngineer-title {
      font-size: 36rpx;
      color: #333;
      font-family: PingFangSC-Bold;
    }

    .selectEngineer-titleIcon {
      font-size: 32rpx;
    }
  }

  .engineerList {
    padding-top: 40rpx;

    .engineerList-item {
      padding: 40rpx 32rpx 32rpx;
      background-color: #f8f9ff;
      margin-bottom: 20rpx;

      .engineer-checkbox {
        width: 80rpx;
        height: 100rpx;
      }

      .engineer-avatar {
        width: 100rpx;
        height: 100rpx;
      }

      .engineer-name {
        display: block;
        font-size: 34rpx;
        font-family: PingFangSC-Bold;
      }

      .engineer-phone {
        font-size: 24rpx;
        padding: 8rpx;
      }
    }
  }

  .ownerUserNo {
    min-width: 180rpx;
    font-size: 24rpx;
    color: #007bff;
    text-align: right;
    font-weight: 700;
    text-decoration: underline;
  }

  .cancelOwner {
    min-width: 180rpx;
    font-size: 24rpx;
    text-align: right;
    font-weight: 700;
    color: #666;
    text-decoration: underline;
  }

  .detail-title {
    font-family: PingFangSC-Bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    padding-bottom: 32rpx;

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
}

/* 通用flex布局类 */
.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.fbe {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
.fc {
  display: flex;
  align-items: center;
}
.fb {
  display: flex;
  justify-content: space-between;
}

.contentCard {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 16rpx;
}
</style>
