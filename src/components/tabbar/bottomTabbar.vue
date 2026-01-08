<template>
  <view class="relative flex flex-col w-full shrink-0">
    <BottomTabbarBg class="absolute w-full z-0 top-0"></BottomTabbarBg>
    <view
      class="flex flex-col w-full mt-[10px] z-1"
      :class="[
        '[padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]',
      ]"
      :style="{ backgroundColor }"
    >
      <view class="flex flex-row w-full h-[50px]">
        <view
          v-for="(item, idx) in tabList"
          :key="idx"
          class="flex-1 flex flex-col basis-0"
          @click="switchTab(item.pagePath)"
        >
          <view
            v-if="!item.embossed"
            class="flex flex-col w-full h-full items-center justify-center"
          >
            <image
              class="w-[20px] h-[20px] shrink-0"
              :src="current === item.pagePath ? item.selectedIconPath : item.iconPath"
            />
            <text
              class="text-[12px] mt-[2px]"
              :style="{ color: current === item.pagePath ? selectedColor : color }"
            >
              {{ getTitle(item) }}
            </text>
          </view>
          <view v-else class="relative flex flex-col w-full h-full">
            <view
              class="absolute flex flex-col w-full h-full items-center justify-center top-[-3px]"
            >
              <image
                class="w-[32px] h-[32px] shrink-0 ml-[0.5px]"
                :src="current === item.pagePath ? item.selectedIconPath : item.iconPath"
              />
              <text
                class="text-[12px] mt-[1px]"
                :style="{ color: current === item.pagePath ? selectedColor : color }"
              >
                {{ getTitle(item) }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed } from 'vue'
import BottomTabbarBg from './item/bottomTabbarBg.vue'
import pagesConfig from '@/pages.json'

export default defineComponent({
  name: 'BottomTabbar',
  components: { BottomTabbarBg },
  setup() {
    const tabList = ref(pagesConfig.tabBar.list)
    const color = ref(pagesConfig.tabBar.color)
    const selectedColor = ref(pagesConfig.tabBar.selectedColor)
    const backgroundColor = ref(pagesConfig.tabBar.backgroundColor)
    const current = ref('')

    const getTitle = (obj) => {
      return obj.text
    }

    const switchTab = (path: string) => {
      uni.switchTab({
        url: '/' + path,
      })
      updateCurrent()
    }

    const updateCurrent = () => {
      const pages = getCurrentPages()
      current.value = pages[pages.length - 1].route
    }

    onMounted(() => {
      updateCurrent()
    })

    return {
      tabList,
      color,
      selectedColor,
      backgroundColor,
      current,
      getTitle,
      switchTab,
      updateCurrent,
    }
  },
})
</script>

<style lang="scss" scoped></style>
