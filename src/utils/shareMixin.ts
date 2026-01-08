// src/utils/shareMixin.ts
import { ComponentOptions } from 'vue'

// 不要写 ComponentOptions<Vue>，直接写 ComponentOptions 即可
const shareMixin: ComponentOptions = {
  // 分享给好友
  onShareAppMessage(res: any) {
    return {
      title: '亿修哥',
      path: '/pages/login/newIndex',
      imageUrl: 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/icon/images/share_cover.png',
    }
  },

  // 分享到朋友圈（可选）
  // onShareTimeline(res: any) {
  //   return {
  //     title: '亿修哥',
  //     query: '',
  //     imageUrl: 'https://xxx/默认朋友圈封面.png',
  //   }
  // },
}

export default shareMixin
