<!-- 退回订单组件 -->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '退回工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="cancelCompontent">
    <view class="cancelCompontent-page">
      <view class="title">请说明您要退回的原因：</view>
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
      <view v-if="active == resonActive" class="field">
        <uv-textarea
          v-model="message"
          placeholder="请输入退回原因"
          :maxlength="120"
          :count="true"
          :autoHeight="true"
          :minHeight="150"
        />
      </view>
    </view>
    <BottomBtn :isShowBack="true" label="确认退回" @click="submit"></BottomBtn>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { httpGet, httpPost } from '@/utils/http'
import BottomBtn from '@/components/button/bottomBtn.vue'

// 类型定义
interface RouteParams {
  orderNo?: string
  type?: string
}

// 响应式状态
const active = ref(1)
const resonActive = ref(3)
const message = ref('')
const result = ref([])
const routeParams = ref<RouteParams>({})

// 计算属性
const orderNo = computed(() => routeParams.value.orderNo || '')
const type = computed(() => routeParams.value.type || '')

// 选择列表
const chooseList = computed(() => {
  const typeMapping = {
    event: [
      { key: 1, reson: '未上传相关附件' },
      { key: 2, reson: '绩效分配不合理' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    engineeringDelivery: [
      { key: 1, reson: '凭证未上传' },
      { key: 2, reson: '参与人员对完工情况表示异议，未达成共识。' },
      { key: 3, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    repair: [
      { key: 1, reson: '凭证未上传' },
      { key: 2, reson: '工作填写不合理' },
      { key: 3, reson: '绩效分配不合理' },
      { key: 4, reson: '其它（请在下列输入框输入具体原因）' },
    ],
    inspect: [
      { key: 1, reson: '凭证未上传' },
      { key: 2, reson: '工作填写不合理' },
      { key: 3, reson: '绩效分配不合理' },
      { key: 4, reson: '其它（请在下列输入框输入具体原因）' },
    ],
  }

  const resultList = typeMapping[type.value] || []
  // 设置resonActive为列表最后一项
  changeResonActive(resultList.length === 0 ? 1 : resultList.length)
  return resultList
})

// 方法
const changeResonActive = (val: number) => {
  resonActive.value = val
}

const changeActive = (index: number) => {
  active.value = index
  if (active.value !== resonActive.value) {
    message.value = ''
  }
}

// 提交
const submit = async () => {
  uni.showLoading({
    title: '退回中...',
  })

  const params = {
    memo: '',
    orderNo: orderNo.value,
  }

  params.memo =
    active.value === resonActive.value ? message.value : chooseList.value[active.value - 1].reson

  if (active.value === resonActive.value && !message.value) {
    uni.hideLoading()
    uni.showToast({
      title: '请输入120字以内的具体原因',
      icon: 'none',
    })
    return
  }

  try {
    // 调用退回接口
    const res = await httpPost('/drsp_elf/order/reject', params)

    if (res.code === 0) {
      uni.showToast({
        title: '退回成功',
        icon: 'success',
        duration: 1000,
      })

      setTimeout(() => {
        // 返回上级页面，这里使用uni.navigateBack替代$router.go
        uni.navigateBack({
          delta: 4,
        })
      }, 1000)
    } else {
      uni.showToast({
        title: res.msg || '退回失败',
        icon: 'none',
      })
    }
  } catch (error) {
    console.error('退回订单失败:', error)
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
