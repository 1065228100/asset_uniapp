<!--
 * @Descripttion: 验收信息页面
 * @Author: hehua
 * @Date: 2024-04-29 20:41:57
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-03 18:20:49
-->
<route lang="json5">
{
  style: {
    navigationBarTitleText: '验收信息',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>
<template>
  <view class="comment-info-page">
    <view
      class="contentCard"
      :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
      v-if="comment"
    >
      <uv-collapse v-if="props.isCollapse" v-model="activeNames" class="comment">
        <uv-collapse-item name="1" title="验收信息">
          <ItemLine label="响应速度" :isSlot="true">
            <view class="cont fc">
              <uv-rate
                :modelValue="comment?.speed || 0"
                activeColor="#ffd21e"
                inactiveColor="#eee"
                :readonly="true"
              />
              <text class="comtext">{{ commentMap[comment?.speed] || '--' }}</text>
            </view>
          </ItemLine>

          <ItemLine label="服务态度" :isSlot="true">
            <view class="cont fc">
              <uv-rate
                :modelValue="comment?.attitude || 0"
                activeColor="#ffd21e"
                inactiveColor="#eee"
                :readonly="true"
              />
              <text class="comtext">{{ commentMap[comment?.attitude] || '--' }}</text>
            </view>
          </ItemLine>

          <ItemLine label="服务质量" :isSlot="true">
            <view class="cont fc">
              <uv-rate
                :modelValue="comment?.quality || 0"
                activeColor="#ffd21e"
                inactiveColor="#eee"
                :readonly="true"
              />
              <text class="comtext">{{ commentMap[comment?.quality] || '--' }}</text>
            </view>
          </ItemLine>

          <ItemLine label="验收说明" :content="comment?.sign"></ItemLine>

          <ItemLine
            label="验收图片"
            :labelPosition="
              comment?.commentFileUrls && comment.commentFileUrls.length ? 'top' : 'left'
            "
            :isSlot="true"
          >
            <view class="cont">
              <view
                class="imgList"
                v-if="comment?.commentFileUrls && comment.commentFileUrls.length"
              >
                <image
                  v-for="(item, index) in comment?.commentFileUrls || []"
                  :src="item"
                  :key="index"
                  @click="previewImage(comment?.commentFileUrls || [], index)"
                  mode="aspectFill"
                />
              </view>
              <text v-else style="color: #ccc">暂无图片</text>
            </view>
          </ItemLine>

          <ItemLine label="验收人" :content="comment?.commentUserName" />

          <ItemLine label="验收时间" :content="formatTime(orderDetail?.commentInfo?.createTime)" />

          <ItemLine label="签名" :isSlot="true">
            <view class="imgList" v-if="orderDetail?.comment?.signUrl">
              <image :src="orderDetail.comment.signUrl" style="width: 100%" mode="aspectFit" />
            </view>
            <text v-else style="color: #ccc">暂无签名</text>
          </ItemLine>
        </uv-collapse-item>
      </uv-collapse>

      <template v-else>
        <view class="detail-title">验收信息</view>

        <ItemLine label="响应速度" :isSlot="true">
          <view class="cont fc">
            <uv-rate
              :modelValue="comment?.speed || 0"
              activeColor="#ffd21e"
              inactiveColor="#eee"
              :readonly="true"
            />
            <text class="comtext">{{ commentMap[comment?.speed] || '--' }}</text>
          </view>
        </ItemLine>

        <ItemLine label="服务态度" :isSlot="true">
          <view class="cont fc">
            <uv-rate
              :modelValue="comment?.attitude || 0"
              activeColor="#ffd21e"
              inactiveColor="#eee"
              :readonly="true"
            />
            <text class="comtext">{{ commentMap[comment?.attitude] || '--' }}</text>
          </view>
        </ItemLine>

        <ItemLine label="服务质量" :isSlot="true">
          <view class="cont fc">
            <uv-rate
              :modelValue="comment?.quality || 0"
              activeColor="#ffd21e"
              inactiveColor="#eee"
              :readonly="true"
            />
            <text class="comtext">{{ commentMap[comment?.quality] || '--' }}</text>
          </view>
        </ItemLine>

        <ItemLine label="验收说明" :content="comment?.sign"></ItemLine>

        <ItemLine
          label="验收图片"
          :labelPosition="
            comment?.commentFileUrls && comment.commentFileUrls.length ? 'top' : 'left'
          "
          :isSlot="true"
        >
          <view class="cont">
            <view class="imgList" v-if="comment?.commentFileUrls && comment.commentFileUrls.length">
              <image
                v-for="(item, index) in comment?.commentFileUrls || []"
                :src="item"
                :key="index"
                @click="previewImage(comment?.commentFileUrls || [], index)"
                mode="aspectFill"
              />
            </view>
            <text v-else style="color: #ccc">暂无图片</text>
          </view>
        </ItemLine>

        <ItemLine label="验收人" :content="comment?.commentUserName" />

        <ItemLine label="验收时间" :content="formatTime(orderDetail?.commentInfo?.createTime)" />

        <ItemLine label="签名" :isSlot="true">
          <view v-if="comment?.signUrl">
            <image :src="comment.signUrl" style="width: 100%" mode="aspectFit" />
          </view>
          <text v-else style="color: #ccc">暂无签名</text>
        </ItemLine>
      </template>
    </view>

    <uv-empty v-else :text="'暂无验收'" />

    <bottom-btn class="bottom-btn" label="返回" @click="goBack" />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { httpGet } from '@/utils/http'
import { timeFormat } from '@/utils/index'
import { commentMap } from '@/utils/enums'
import ItemLine from '@/components/itemLine/index.vue'
import BottomBtn from '@/components/button/bottomBtn.vue'

// Props
interface Props {
  isCollapse?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isCollapse: false,
})

// 响应式数据
const orderDetail = ref<any>({})
const activeNames = ref(['1'])

// 计算属性
const orderNo = computed(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any)?.options || {}
  return options.orderNo
})

const comment = computed(() => {
  return orderDetail.value?.comment || null
})

// 方法
const getProjectDetail = async () => {
  try {
    uni.showLoading({ title: '详情获取中...' })

    // 先从缓存获取数据
    const orderDetailCache = uni.getStorageSync('engineerDetail')
    if (orderDetailCache) {
      orderDetail.value = JSON.parse(orderDetailCache)
    }

    // 调用API获取最新数据
    if (orderNo.value) {
      const { data } = await httpGet('/drsp_elf/engineering/project/detail', {
        orderNo: orderNo.value,
      })
      data.startTimeDesc = timeFormat(data.startTime, 'YYYY-MM-DD')
      data.endTimeDesc = timeFormat(data.endTime, 'YYYY-MM-DD')
      uni.setStorageSync('engineerDetail', JSON.stringify(data))
      orderDetail.value = data
    }

    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('获取工程详情失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none',
    })
  }
}

const previewImage = (images: string[], current: number) => {
  uni.previewImage({
    urls: images,
    current,
  })
}

const formatTime = (time: any) => {
  if (!time) {
    return '--'
  }
  let newTime = time
  if (typeof time === 'string') {
    newTime = Number(time)
  }
  return timeFormat(newTime, 'YYYY-MM-DD HH:mm')
}

const goBack = () => {
  uni.navigateBack()
}

// 生命周期
onMounted(() => {
  getProjectDetail()
})
</script>

<style lang="scss" scoped>
.comment-info-page {
  padding-bottom: 144rpx; /* 为底部按钮留出空间 */
}

.imgList {
  image {
    width: 180rpx; /* 2.4rem * 75 = 180rpx */
    height: 180rpx; /* 2.4rem * 75 = 180rpx */
    object-fit: cover;
    margin: 0 10rpx 10rpx 0; /* 0.1333rem * 75 = 10rpx */
    border-radius: 10rpx; /* 0.1333rem * 75 = 10rpx */
  }
}

.comLabel {
  width: 140rpx; /* 1.8667rem * 75 = 140rpx */
  font-size: 28rpx; /* 0.3733rem * 75 = 28rpx */
  font-weight: 400;
  color: #666666;
  margin-right: 20rpx; /* 0.2667rem * 75 = 20rpx */
}

.comtext {
  font-size: 28rpx; /* 0.3733rem * 75 = 28rpx */
  font-weight: 400;
  color: #999999;
  margin-left: 20rpx; /* 0.2667rem * 75 = 20rpx */
}

.detail-title {
  font-family: PingFangSC-Bold;
  position: relative;
  padding-left: 20rpx; /* 0.2667rem * 75 = 20rpx */
  font-size: 32rpx; /* 0.4267rem * 75 = 32rpx */
  color: #000000;
  margin-bottom: 36rpx; /* 0.48rem * 75 = 36rpx */

  &::before {
    content: '';
    position: absolute;
    left: 0;
    background-color: #4080ff; /* $theme 替换为具体颜色值 */
    width: 8rpx; /* 0.1067rem * 75 = 8rpx */
    height: 40rpx; /* 0.5333rem * 75 = 40rpx */
    border-radius: 4rpx; /* 2px * 2 = 4rpx */
  }
}

.bottom-btn {
  position: fixed;
  bottom: 0;
  left: 0;
}

/* 样式类名对应的样式 */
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

.cont {
  flex: 1;
}

/* uv-ui组件样式调整 */
:deep(.uv-collapse) {
  border: none;

  .uv-collapse-item {
    margin: 16rpx 0;

    &__title {
      font-size: 30rpx;
      height: 88rpx;
      background: linear-gradient(90deg, rgba(54, 109, 253, 0.1) 0%, rgba(54, 109, 253, 0.05) 100%);
    }

    &__content {
      padding: 0;
    }
  }
}

:deep(.uv-rate) {
  margin-right: 20rpx;
}
</style>
