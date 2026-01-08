<!-- 取消工单组件 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '取消工单',
    enablePullDownRefresh: false,
    disableScroll: true,
  },
}
</route>

<template>
  <view class="cancelCompontent">
    <view class="cancelCompontent-page">
      <view class="title">请说明您要取消工单的原因：</view>
      <uv-radio-group v-model="active">
        <uv-cell-group>
          <uv-cell
            v-for="item in chooseList"
            :key="item.key"
            :title="item.reson"
            clickable
            @click="changeActive(item.key)"
          >
            <template #right-icon>
              <uv-radio :name="item.key" />
            </template>
          </uv-cell>
        </uv-cell-group>
      </uv-radio-group>
      <uv-textarea
        v-if="active === resonActive"
        v-model="message"
        placeholder="请输入取消原因"
        maxlength="120"
        show-word-limit
        :customStyle="{
          backgroundColor: '#f7f8fa',
          width: 'calc(100% - 64rpx)',
          margin: '32rpx auto',
          borderRadius: '10rpx',
        }"
        height="180"
      />
    </view>
    <!-- 底部按钮 -->
    <BottomBtn :isShowBack="true" label="确认取消" @click="submit"></BottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpPost } from '@/utils/http'

// 定义数据
const active = ref(1)
const resonActive = ref(3) // 手动输入的resonActive
const message = ref('')

// 类型定义
interface RouteParams {
  orderNo?: string
  type?: string
}

// 路由参数
const routeParams = ref<RouteParams>({})
const orderNo = computed(() => routeParams.value.orderNo || '')
const type = computed(() => routeParams.value.type || '')

// 选项列表
const chooseList = computed(() => {
  let list = []

  const optionsMap = {
    inspect: [
      { key: 1, reson: '网点已拆除，无需巡检！' },
      { key: 2, reson: '巡检任务的截止日期已到，无需巡检！' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    event: [
      { key: 1, reson: '工作内容已取消，无需参与' },
      { key: 2, reson: '信息填写错误!' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    engineeringDelivery: 'event', // 映射到 event 的数据
    duty: [
      { key: 1, reson: '工作内容已取消，无需参与' },
      { key: 2, reson: '信息填写错误!' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    default: [
      { key: 1, reson: '设备正常，不需要报修了！' },
      { key: 2, reson: '信息填写错误！' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
  }

  const targetOptions = optionsMap[type.value] || optionsMap.default

  // 处理映射情况（如 engineeringDelivery 映射到 event）
  list = Array.isArray(targetOptions) ? targetOptions : optionsMap[targetOptions]

  return list
})

// 页面加载 - 获取路由参数
onLoad((options) => {
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

// 初始化resonActive
onMounted(() => {
  resonActive.value = chooseList.value.length
})

// 切换选项
const changeActive = (index: number) => {
  active.value = index
  if (active.value !== resonActive.value) {
    message.value = ''
  }
}

// 提交取消
const submit = async () => {
  // 获取选择的原因
  const reason =
    active.value === resonActive.value ? message.value : chooseList.value[active.value - 1].reson

  // 如果选择了"其它"但没有填写原因
  if (active.value === resonActive.value && !message.value) {
    uni.showToast({
      title: '请输入120字以内的具体原因',
      icon: 'none',
    })
    return
  }

  // 显示加载提示
  uni.showLoading({
    title: '取消中...',
  })

  try {
    const params = {
      memo: reason,
      orderNo: orderNo.value,
    }

    // 调用取消订单接口
    const res = await httpPost('/drsp_elf/order/cancel', params)
    if (res && res?.code === 0) {
      uni.showToast({
        title: '取消成功',
        icon: 'success',
        duration: 1000,
      })

      // 成功后返回
      setTimeout(() => {
        uni.navigateBack({
          delta: 3,
        })
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '取消失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('取消订单失败', error)
    uni.showToast({
      title: '取消失败，请重试',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style lang="scss" scoped>
.cancelCompontent {
  display: flex;
  flex-direction: column;
  height: 100vh;

  .cancelCompontent-page {
    flex: 1;
    margin: 32rpx;
    overflow: hidden;
    border-radius: 10rpx;
    background-color: #fff;
  }

  .title {
    font-size: 32rpx;
    font-family: PingFangSC-Medium;
    color: #333333;
    padding: 32rpx;
    font-weight: 500;
  }

  :deep(.uv-radio__label) {
    color: #333;
    font-size: 28rpx;
  }

  :deep(.uv-cell) {
    padding: 24rpx 32rpx;
  }

  :deep(.uv-textarea) {
    background-color: #f7f8fa;
    border-radius: 10rpx;
    padding: 16rpx;
  }
}
</style>
