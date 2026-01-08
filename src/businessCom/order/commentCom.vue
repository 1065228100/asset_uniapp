<!-- 验收信息组件 -->
<template>
  <view
    class="content-card"
    :style="{ margin: '20rpx', padding: '32rpx', backgroundColor: '#fff', borderRadius: '16rpx' }"
    v-if="comment"
  >
    <uv-collapse v-if="isCollapse" v-model="activeNames" class="comment">
      <uv-collapse-item name="1" title="验收信息">
        <ItemLine label="响应速度" isSlot>
          <view class="cont fc">
            <uv-rate :value="comment.speed" activeColor="#ffd21e" inactiveColor="#eee" />
            <text class="comtext">{{ commentMap[comment.speed] }}</text>
          </view>
        </ItemLine>

        <ItemLine label="服务态度" isSlot>
          <view class="cont fc">
            <uv-rate :value="comment.attitude" activeColor="#ffd21e" inactiveColor="#eee" />
            <text class="comtext">{{ commentMap[comment.attitude] }}</text>
          </view>
        </ItemLine>

        <ItemLine label="服务质量" isSlot>
          <view class="cont fc">
            <uv-rate :value="comment.quality" activeColor="#ffd21e" inactiveColor="#eee" />
            <text class="comtext">{{ commentMap[comment.quality] }}</text>
          </view>
        </ItemLine>

        <ItemLine label="验收说明" :content="comment.sign"></ItemLine>

        <ItemLine
          label="验收图片"
          :labelPosition="comment.commentFileUrls?.length ? 'top' : 'left'"
          isSlot
        >
          <view class="cont">
            <view class="imgList" v-if="comment.commentFileUrls && comment.commentFileUrls.length">
              <image
                v-for="(item, index) in comment.commentFileUrls"
                :src="item"
                :key="index"
                mode="aspectFill"
                @click="previewImage(comment.commentFileUrls, index)"
              />
            </view>
            <text v-else style="color: #ccc">暂无图片</text>
          </view>
        </ItemLine>

        <ItemLine label="验收人" :content="comment.commentUserName" />

        <ItemLine label="验收时间" :content="formatTime(orderDetail?.commentInfo?.createTime)" />

        <ItemLine label="签名" isSlot>
          <view class="imgList" v-if="orderDetail.comment && orderDetail.comment.signUrl">
            <image :src="orderDetail.comment.signUrl" mode="aspectFit" style="width: 100%" />
          </view>
          <text v-else style="color: #ccc">暂无签名</text>
        </ItemLine>
      </uv-collapse-item>
    </uv-collapse>

    <!-- 非折叠模式 -->
    <template v-else>
      <view class="detail-title">验收信息</view>

      <ItemLine label="响应速度" isSlot>
        <view class="cont fc">
          <uv-rate :value="comment.speed" activeColor="#ffd21e" inactiveColor="#eee" />
          <text class="comtext">{{ commentMap[comment.speed] }}</text>
        </view>
      </ItemLine>

      <ItemLine label="服务态度" isSlot>
        <view class="cont fc">
          <uv-rate :value="comment.attitude" activeColor="#ffd21e" inactiveColor="#eee" />
          <text class="comtext">{{ commentMap[comment.attitude] }}</text>
        </view>
      </ItemLine>

      <ItemLine label="服务质量" isSlot>
        <view class="cont fc">
          <uv-rate :value="comment.quality" activeColor="#ffd21e" inactiveColor="#eee" />
          <text class="comtext">{{ commentMap[comment.quality] }}</text>
        </view>
      </ItemLine>

      <ItemLine label="验收说明" :content="comment.sign"></ItemLine>

      <ItemLine
        label="验收图片"
        :labelPosition="comment.commentFileUrls?.length ? 'top' : 'left'"
        isSlot
      >
        <view class="cont">
          <view class="imgList" v-if="comment.commentFileUrls && comment.commentFileUrls.length">
            <image
              v-for="(item, index) in comment.commentFileUrls"
              :src="item"
              :key="index"
              mode="aspectFill"
              @click="previewImage(comment.commentFileUrls, index)"
            />
          </view>
          <text v-else style="color: #ccc">暂无图片</text>
        </view>
      </ItemLine>

      <ItemLine label="验收人" :content="comment.commentUserName" />

      <ItemLine label="验收时间" :content="formatTime(orderDetail?.commentInfo?.createTime)" />

      <ItemLine label="签名" isSlot>
        <view v-if="comment && comment.signUrl">
          <image :src="comment.signUrl" mode="aspectFit" style="width: 100%" />
        </view>
        <text v-else style="color: #ccc">暂无签名</text>
      </ItemLine>
    </template>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import { commentMap } from '@/utils/enums'
import dayjs from 'dayjs'

// Props定义
const props = defineProps({
  comment: {
    type: Object,
    default: () => ({}),
  },
  orderDetail: {
    type: Object,
    default: () => ({}),
  },
  isCollapse: {
    type: Boolean,
    default: false,
  },
})

// 响应式数据
const activeNames = ref(['1'])

// 方法
const previewImage = (images, current) => {
  uni.previewImage({
    urls: images,
    current,
  })
}

const formatTime = (time) => {
  if (!time) {
    return '--'
  }
  let newTime = time
  if (typeof time === 'string') {
    newTime = Number(time)
  }
  return dayjs(newTime).format('YYYY-MM-DD HH:mm')
}
</script>

<style lang="scss" scoped>
.imgList {
  image {
    width: 180rpx;
    height: 180rpx;
    object-fit: cover;
    margin: 0 10rpx 10rpx 0;
    border-radius: 10rpx;
  }
}

.comLabel {
  width: 140rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #666666;
  margin-right: 20rpx;
}

.comtext {
  font-size: 28rpx;
  font-weight: 400;
  color: #999999;
  margin-left: 20rpx;
}

.detail-title {
  font-family: PingFangSC-Bold;
  position: relative;
  padding-left: 20rpx;
  font-size: 32rpx;
  color: #000000;
  margin-bottom: 36rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    background-color: #1d7bf8;
    width: 8rpx;
    height: 40rpx;
    border-radius: 4rpx;
  }
}

.content-card {
  background: #fff;
  border-radius: 16rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0, 0, 0, 0.08);
}

.cont {
  display: flex;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}
</style>
