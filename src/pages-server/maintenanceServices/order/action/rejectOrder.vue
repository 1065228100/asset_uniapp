<!-- 驳回工单组件 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '驳回工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="cancelCompontent">
    <view class="cancelCompontent-page">
      <view class="title">请说明您要驳回工单的原因：</view>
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
        <view v-if="active == 3" class="field">
          <uv-textarea
            v-model="message"
            placeholder="请填写驳回原因"
            :maxlength="120"
            :count="true"
            :autoHeight="true"
            :minHeight="150"
          />
        </view>
      </uv-radio-group>
    </view>
    <BottomBtn :isShowBack="true" label="提交" @click="submit"></BottomBtn>
  </view>
</template>
<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import BottomBtn from '@/components/button/bottomBtn.vue'

defineOptions({
  name: 'RejectOrder',
})

// 类型定义
interface RouteParams {
  orderNo?: string
}

// 响应式状态
const active = ref(3)
const message = ref('')
const routeParams = ref<RouteParams>({})

// 选择列表 - 保持与原页面一致
const chooseList = [
  { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
]

// 计算属性
const orderNo = computed(() => routeParams.value.orderNo || '')

// 方法
const changeActive = (index: number) => {
  active.value = index
  if (active.value !== 3) {
    message.value = ''
  }
}

// 提交
const submit = async () => {
  uni.showLoading({
    title: '驳回中...',
  })

  const params = {
    memo: '',
    orderNo: orderNo.value,
  }

  params.memo = active.value === 3 ? message.value : '报修信息填写错误！'

  if (active.value === 3 && !message.value) {
    uni.hideLoading()
    uni.showToast({
      title: '请输入120字以内的故障原因',
      icon: 'none',
    })
    return
  }

  try {
    // 调用驳回接口 - 使用原页面的API路径
    const res = await httpPost('/drsp_elf/order/return', params)

    if (res.code === 0) {
      uni.showToast({
        title: '驳回成功',
        icon: 'success',
        duration: 1000,
      })

      setTimeout(() => {
        // 返回上级页面，保持与原页面一致的行为
        uni.navigateBack({
          delta: 2,
        })
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '驳回失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('驳回工单失败:', error)
    uni.showToast({
      title: '网络错误，请稍后重试',
      icon: 'none',
    })
  } finally {
    uni.hideLoading()
  }
}

// 页面加载 - 获取路由参数
onLoad((options) => {
  routeParams.value = options || {}
  console.log('路由参数:', routeParams.value)
})

// 页面挂载
onMounted(() => {
  // 页面初始化逻辑
})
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
    background-color: #f7f8fa;
    width: calc(100% - 64rpx);
    margin: 32rpx auto;
    border-radius: 10rpx;
  }
}
</style>
