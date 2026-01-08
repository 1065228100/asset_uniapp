<!-- 退单组件 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '退单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="cancelCompontent">
    <view class="cancelCompontent-page">
      <view class="title">请说明您要退单的原因：</view>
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
        placeholder="请输入退单原因"
        maxlength="120"
        show-word-limit
        class="field"
        height="240"
      />
    </view>
    <BottomBtn :isShowBack="true" label="确认退单" @click="submit"></BottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BottomBtn from '@/components/button/bottomBtn.vue'
import { httpPost } from '@/utils/http'

// 定义退单原因列表
const chooseList = ref([
  { key: 1, reson: '工作量太大，无时间完成' },
  { key: 2, reson: '不在服务区内，无法完成' },
  { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
])

// 当前选中的原因
const active = ref(1)
// 手动输入的原因选项
const resonActive = ref(3)
// 输入的退单原因
const message = ref('')

// 类型定义
interface RouteParams {
  orderNo?: string
}

// 路由参数
const routeParams = ref<RouteParams>({})
const orderNo = computed(() => routeParams.value.orderNo || '')

// 页面加载 - 获取路由参数
onLoad((options) => {
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

onMounted(() => {
  resonActive.value = chooseList.value.length
})

// 切换选中的原因
const changeActive = (index: number) => {
  active.value = index
  if (active.value != resonActive.value) {
    message.value = ''
  }
}

// 提交退单
const submit = async () => {
  uni.showLoading({
    title: '退单中...',
  })

  const params = {
    memo: '',
    orderNo: orderNo.value,
  }

  params.memo =
    active.value == resonActive.value ? message.value : chooseList.value[active.value - 1].reson

  if (active.value == resonActive.value && !message.value) {
    uni.hideLoading()
    uni.showToast({
      title: '请输入120字以内的具体原因',
      icon: 'none',
    })
    return
  }

  try {
    const res = await httpPost('/drsp_elf/order/back', params)
    if (res.code === 0) {
      uni.showToast({
        title: '退单成功',
        icon: 'success',
        duration: 1200,
      })

      setTimeout(() => {
        uni.navigateBack({
          delta: 3,
        })
      }, 1200)
    } else {
      uni.showToast({
        title: res.msg || '退单失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('退单失败', error)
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

  .choose {
    margin-top: 32rpx;

    .choose-item {
      width: 100%;
      height: 100rpx;
      font-size: 28rpx;
      box-sizing: border-box;
      padding-left: 32rpx;
    }

    .choose-item-active {
      background-color: #4080ff;
      color: #fff;
    }
  }

  .field {
    background-color: #f5f7fa;
    width: calc(100% - 64rpx);
    margin: 32rpx auto;
    border-radius: 10rpx;
  }
}
</style>
