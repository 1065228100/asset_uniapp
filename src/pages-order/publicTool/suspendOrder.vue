<!-- 工单挂起页面 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '工单挂起',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="suspendOrder">
    <view class="suspendOrder-page">
      <view class="title">请说明您要挂起的原因：</view>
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
        v-if="active == resonActive"
        v-model="message"
        maxlength="120"
        placeholder="请输入挂起原因"
        show-word-limit
        :customStyle="{
          backgroundColor: '#f5f7fa',
          width: 'calc(100% - 64rpx)',
          margin: '32rpx auto',
          borderRadius: '10rpx',
        }"
        height="180"
      />
    </view>
    <BottomBtn :isShowBack="true" label="确认挂起" @click="submit"></BottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpPost } from '@/utils/http'

// 类型定义
interface RouteParams {
  orderNo?: string
}

// 路由参数
const routeParams = ref<RouteParams>({})

// 选项列表
const chooseList = ref([
  { key: 1, reson: '临时申请设备，需要时间' },
  { key: 2, reson: '设备无法维修，需要二次上门' },
  { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
])

// 当前选中的选项
const active = ref(1)
// 自定义输入的选项key
const resonActive = ref(3)
// 自定义输入的内容
const message = ref('')

// 工单号
const orderNo = computed(() => {
  return routeParams.value.orderNo || ''
})

// 页面加载 - 获取路由参数
onLoad((options) => {
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

// 初始化
onMounted(() => {
  resonActive.value = chooseList.value.length
})

// 切换选项
const changeActive = (index: number) => {
  active.value = index
  if (active.value != resonActive.value) {
    message.value = ''
  }
}

// 提交
const submit = async () => {
  uni.showLoading({
    title: '挂起中...',
  })

  const params = {
    reason: '',
    orderNo: orderNo.value,
  }

  params.reason =
    active.value == resonActive.value ? message.value : chooseList.value[active.value - 1].reson

  if (active.value == resonActive.value && !message.value) {
    uni.hideLoading()
    return uni.showToast({
      title: '请输入120字以内的具体原因',
      icon: 'none',
    })
  }

  try {
    // 调用挂起接口
    const res = await httpPost('/drsp_elf/order/hang', params)

    if (res && res?.code === 0) {
      uni.showToast({
        title: '挂起成功',
        icon: 'success',
        duration: 1000,
      })

      setTimeout(() => {
        uni.navigateBack({
          delta: 3,
        })
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '挂起失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('挂起失败', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style lang="scss" scoped>
.suspendOrder {
  display: flex;
  flex-direction: column;
  height: 100vh;

  .suspendOrder-page {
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

  :deep(.uv-textarea) {
    background-color: #f5f7fa;
    border-radius: 10rpx;
    padding: 16rpx;
  }
}
</style>
