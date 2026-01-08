<!-- 协作人员页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '协作人员',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="PublicToolsCollaboration">
    <view class="engineerList">
      <template v-if="!pageLoad">
        <uv-loading-page :loading="true" loading-text="加载中"></uv-loading-page>
      </template>
      <template v-else>
        <template v-if="engineerList.length">
          <view
            class="engineerList-item fbc"
            v-for="item in engineerList"
            :key="item.userNo"
            :class="{ 'engineerList-item-disable': disableChecked(item) }"
          >
            <view class="fc">
              <view class="engineer-checkbox fcc" @click="checkItem(item)">
                <view
                  class="i-carbon-checkmark-filled"
                  :style="{ color: '#1989fa' }"
                  v-if="engineerUserNos.includes(item.userNo)"
                />
                <view class="i-carbon-checkmark-filled" :style="{ color: '#cccccc' }" v-else />
              </view>
              <image
                class="engineer-avatar"
                :src="`${IMG_BASE_URL}/order/DefaultAvatar.png`"
                alt=""
              />
              <view>
                <view class="engineer-name">{{ item.name }}</view>
                <view class="engineer-phone">{{ item.phone }}</view>
              </view>
            </view>
            <view class="ownerUserNo" v-if="userInfo.userId === item.userNo && item.owner">
              负责人&本人
            </view>
            <view class="ownerUserNo" v-else-if="item.owner">负责人</view>
            <view class="ownerUserNo" v-else-if="userInfo.userId === item.userNo">本人</view>
          </view>
        </template>
        <uv-empty v-else description="请到管理站添加工程师" />
      </template>
    </view>

    <bottomBtn
      :isShowBack="true"
      :disabled="btnDisable"
      :label="btnDisable ? '无法修改' : '确认修改'"
      @click="submit"
    ></bottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet, httpPost } from '@/utils/http'
import { IMG_BASE_URL } from '@/utils/constants'
import bottomBtn from '@/components/button/bottomBtn.vue'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'

// 用户信息获取函数
const getUserInfo = () => {
  const userStore = useUserStore()
  return userStore.userInfo
}

// 用户信息响应式数据
const userInfo = ref({})

// 页面数据
const pageLoad = ref(false)
const engineerList = ref([])
const engineerUserList = ref([]) // 将map转化为list
const engineerUserNos = ref([]) // 已选的工程师Id
const btnDisable = ref(false) // 按钮是否禁用
const ownerUserNo = ref('')
const orderNo = ref('')

// 页面加载
onLoad((options) => {
  orderNo.value = options.orderNo || ''
  // 初始化用户信息
  userInfo.value = getUserInfo()
  getEngineerList()
})

// 获取工程师列表
const getEngineerList = async () => {
  pageLoad.value = false
  let disableTotal = 0

  try {
    const { data } = await httpPost('/drsp_elf/order/engineer/list', {
      orderNo: orderNo.value,
    })

    engineerList.value = data.result || []
    const selectedEngineers = []

    engineerList.value.forEach((v) => {
      if (userInfo.value.userId == v.userNo || v.owner) {
        disableTotal += 1
      }
      if (v.owner) ownerUserNo.value = v.userNo
      if (v.choice) selectedEngineers.push(v.userNo)
    })

    engineerUserNos.value = selectedEngineers
    btnDisable.value = engineerList.value.length === disableTotal
  } catch (error) {
    console.error('获取工程师列表失败', error)
    uni.showToast({
      title: '获取工程师列表失败',
      icon: 'none',
    })
  } finally {
    pageLoad.value = true
  }
}

// 选择工程师
const checkItem = (item: any) => {
  if (disableChecked(item)) return

  const index = engineerUserNos.value.indexOf(item.userNo)
  if (index !== -1) {
    engineerUserNos.value.splice(index, 1)
    engineerUserList.value.splice(index, 1)
  } else {
    engineerUserNos.value.push(item.userNo)
    engineerUserList.value.push(item)
  }

  if (item.userNo == ownerUserNo.value) ownerUserNo.value = ''
}

// 是否禁用选择工程师
const disableChecked = (item: any) => {
  const _bool = userInfo.value.userId === item.userNo
  const _bool2 = ownerUserNo.value === item.userNo
  return _bool || _bool2
}

// 提交
const submit = async () => {
  if (!engineerUserNos.value.length) {
    uni.showToast({
      title: '您暂未选择工程师',
      icon: 'none',
    })
    return
  }

  try {
    const res = await httpPost('/drsp_elf/order/engineer/update', {
      engineerUserNos: engineerUserNos.value,
      orderNo: orderNo.value,
      ownerUserNo: ownerUserNo.value,
    })

    if (res && res?.code === 0) {
      uni.showToast({
        title: '修改成功',
        icon: 'success',
      })

      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '修改失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('提交失败', error)
    uni.showToast({
      title: '提交失败',
      icon: 'none',
    })
  }
}
</script>

<style lang="scss" scoped>
.PublicToolsCollaboration {
  display: flex;
  flex-direction: column;
  height: 100vh;

  .engineerList {
    margin: 32rpx;
    padding: 32rpx;
    background-color: #fff;
    border-radius: 10rpx;
    flex: 1;
    overflow-y: auto;

    .engineerList-item {
      padding: 40rpx 32rpx 32rpx;
      background-color: #f8f9ff;
      margin-bottom: 20rpx;
      border-radius: 10rpx;

      .engineer-checkbox {
        width: 80rpx;
        height: 100rpx;
      }

      .engineer-avatar {
        width: 100rpx;
        height: 100rpx;
      }

      .engineer-name {
        margin-left: 10rpx;
        font-size: 34rpx;
        font-weight: bold;
        font-family:
          PingFangSC,
          PingFang SC;
      }

      .engineer-phone {
        margin-left: 4rpx;
        font-size: 24rpx;
        padding: 8rpx;
        color: #666;
      }
    }

    .engineerList-item-disable {
      background-color: #f1f1f1;

      .engineer-name,
      .engineer-phone {
        color: #999;
      }
    }
  }

  .ownerUserNo {
    min-width: 180rpx;
    font-size: 24rpx;
    color: #007bff;
    text-align: right;
    font-weight: 700;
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
    font-family:
      PingFangSC,
      PingFang SC;
    font-weight: bold;
    position: relative;
    padding-left: 20rpx;
    font-size: 32rpx;
    color: #000000;
    padding-bottom: 32rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      background-color: #4080ff;
      width: 8rpx;
      height: 40rpx;
      border-radius: 4rpx;
    }
  }
}

.fbc {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fc {
  display: flex;
  align-items: center;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.i-carbon-checkmark-filled {
  font-size: 40rpx;
}
</style>
