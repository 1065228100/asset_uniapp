/**
 * pages.config.ts
 * uni-app 页面配置文件
 * 该文件用于配置应用的全局样式、easycom组件规则、底部导航栏等
 */
import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'

export default defineUniPages({
  // 全局样式配置
  // 这些样式将应用于应用中的所有页面
  globalStyle: {
    navigationStyle: 'default', // 导航栏样式：'default'-显示导航栏，'custom'-自定义导航栏
    navigationBarTitleText: 'unibest', // 导航栏标题文字
    navigationBarBackgroundColor: '#ffffff', // 导航栏背景颜色
    navigationBarTextStyle: 'black', // 导航栏标题颜色，仅支持 'black'/'white'
    backgroundColor: '#FFFFFF', // 窗口背景色
  },

  // easycom配置
  // 可以简化组件的引用，无需在每个页面中导入组件
  easycom: {
    autoscan: true, // 自动扫描组件
    custom: {
      // 自定义组件匹配规则，使用正则表达式
      // 'wot-design-uni'组件库的匹配规则
      // '^wd-(.*)': 'wot-design-uni/components/wd-$1/wd-$1.vue',
      '^uv-(.*)': '@climblee/uv-ui/components/uv-$1/uv-$1.vue',
      // 'z-paging'分页组件的匹配规则，排除特定组件
      '^(?!z-paging-refresh|z-paging-load-more)z-paging(.*)':
        'z-paging/components/z-paging$1/z-paging$1.vue',
    },
  },

  // 底部选项卡(TabBar)配置
  tabBar: {
    color: '#999999', // 未选中的文字颜色
    selectedColor: '#0366FF', // 选中时的文字颜色
    backgroundColor: '#ffffff', // 背景颜色
    borderStyle: 'black', // 上边框的颜色，仅支持 'black'/'white'
    // height: '100px', // TabBar高度，增加高度来给图标更多空间
    // fontSize: '10px', // 文字大小
    // iconWidth: '22px', // 图标宽度
    // spacing: '4px', // 图标与文字的距离，增加间距
    // 底部选项卡的页面列表
    list: [
      {
        iconPath: '/static/tabbar/message.png', // 未选中时的图标路径
        selectedIconPath: '/static/tabbar/messageHL.png', // 选中时的图标路径
        pagePath: 'pages/message/index', // 页面路径
        text: '消息', // 选项卡文字
        embossed: false, // embossed的含义：
      },
      {
        iconPath: '/static/tabbar/order.png', // 未选中时的图标路径
        selectedIconPath: '/static/tabbar/orderHL.png', // 选中时的图标路径
        pagePath: 'pages/order/index', // 页面路径
        text: '工单', // 选项卡文字
        embossed: false,
      },
      {
        iconPath: '/static/tabbar/service.png', // 未选中时的图标路径
        selectedIconPath: '/static/tabbar/serviceHL.png', // 选中时的图标路径
        pagePath: 'pages/service/index', // 页面路径
        text: '服务', // 选项卡文字
        embossed: false,
      },
      {
        iconPath: '/static/tabbar/my.png', // 未选中时的图标路径
        selectedIconPath: '/static/tabbar/myHL.png', // 选中时的图标路径
        pagePath: 'pages/my/index', // 页面路径
        text: '我的', // 选项卡文字
        embossed: false,
      },
    ],
  },
})
