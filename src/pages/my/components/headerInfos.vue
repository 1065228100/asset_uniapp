<template>
  <view class="flex flex-col w-full p-[32rpx_0rpx_20rpx_0rpx] box-border">
    <view
      class="flex flex-col w-full bg-[#fff]"
      :class="['p-[20rpx] box-border rounded-[20rpx]']"
      :style="{ marginTop: safeAreaInsets?.top * 2 + 60 + 'rpx' }"
    >
      <view class="flex flex-row w-full items-center">
        <view
          class="box-border flex flex-row shrink-0 items-center w-full active:opacity-70"
          @click="onInfosClick"
        >
          <!-- 头像 -->
          <image
            class="shrink-0 w-[108rpx] h-[108rpx] rounded-full"
            :src="dataObj.avatar"
            mode="aspectFill"
          />

          <!-- 文本区域 -->
          <view class="flex flex-1 flex-col ml-[20rpx]">
            <!-- 用户名 + 电话 + 认证标签 -->
            <view class="flex flex-row items-center w-full">
              <text class="text-[32rpx] font-bold text-[#333]">
                {{ dataObj.realName || '-' }}
              </text>
              <text class="ml-[16rpx] text-[30rpx] font-bold text-[#333]">
                {{ dataObj.contactTel ? asteriskMiddleFour(dataObj.contactTel) : '-' }}
              </text>
              <text
                class="box-border px-[12rpx] py-[6rpx] ml-[16rpx] text-[20rpx] rounded-[6rpx] text-white"
                :style="{ background: verifiedFlag ? '#00C777' : '#f59a23' }"
                @click.stop="onRealNameClick"
              >
                {{ verifiedFlag ? '已实名' : '未实名' }}
              </text>
            </view>

            <!-- 机构名称 -->
            <!-- <view class="mt-[10rpx]">
              <text
                class="box-border px-[12rpx] py-[8rpx] text-[24rpx] bg-[#307efa] rounded-[6rpx] text-white"
              >
                {{ dataObj.orgName || '-' }}
              </text>
            </view> -->
            <view
              class="mt-[14rpx] flex flex-row items-center text-[#ffffff] box-border"
              @click.stop="onEntryProcessClick"
            >
              <view
                class="flex flex-row items-center p-[4rpx_8rpx_6rpx_16rpx] rounded-[6rpx] box-border"
                :style="{ background: tagBgColor }"
              >
                <text class="text-[26rpx]" :class="[engineerCertification ? 'mr-[8rpx]' : '']">
                  {{ engineerCertification ? $props.dataObj.userTypeDesc : '工程师入驻' }}
                </text>
                <view
                  v-if="!engineerCertification"
                  class="i-carbon-chevron-right text-[26rpx] font-bold ml-[6rpx]"
                />
              </view>
            </view>
          </view>

          <!-- 右侧箭头 -->
          <view class="i-carbon-chevron-right text-[36rpx] font-bold ml-[10rpx] text-[#999]" />
        </view>
      </view>
      <view
        v-if="engineerCertification"
        class="flex w-full h-[2rpx] box-border bg-[#EFEFEF] mt-[20rpx]"
      ></view>
      <view class="flex flex-row w-full mt-[20rpx]">
        <view class="flex-1 flex flex-col">
          <view
            v-if="$props.dataObj.noProofCrimeUploadFlag"
            class="flex flex-col w-full justify-center items-center active:opacity-70"
            @click.stop="onNoCriminalClick"
          >
            <image class="shrink-0 w-[32rpx] h-[32rpx] shrink-0" :src="noCriminalIcon" />
            <text class="text-[#333333] text-[26rpx] mt-[6rpx] font-medium">无犯罪记录</text>
          </view>
        </view>
        <view class="flex-1 flex flex-col">
          <view
            v-if="$props.dataObj.serviceScopeFlag"
            class="flex flex-col w-full justify-center items-center active:opacity-70"
            @click.stop="onServiceAddressPage"
          >
            <image class="shrink-0 w-[32rpx] h-[32rpx] shrink-0" :src="iconCoverage" />
            <text class="text-[#333333] text-[26rpx] mt-[6rpx] font-medium">服务范围</text>
          </view>
        </view>
        <view class="flex-1 flex flex-col">
          <view
            v-if="$props.dataObj.techniqueFlag"
            class="flex flex-col w-full justify-center items-center active:opacity-70"
            @click.stop="onSkillCentre"
          >
            <image class="shrink-0 w-[32rpx] h-[32rpx] shrink-0" :src="iconSkill" />
            <text class="text-[#333333] text-[26rpx] mt-[6rpx] font-medium">技能中心</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { Icons } from '@/utils/iconGroups'
export default defineComponent({
  name: 'HeaderInfos',
  props: {
    dataObj: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: [
    'onInfosClick',
    'onRealNameClick',
    'onEntryProcessClick',
    'onNoCriminalClick',
    'onServiceAddressPage',
    'onSkillCentre',
  ],
  setup(props, { emit }) {
    const { safeAreaInsets, windowHeight } = uni.getWindowInfo()
    const tagBgColor = computed(() => (engineerCertification.value ? '#00C777' : '#f59a23'))
    const noCriminalIcon = Icons.mineIcons.noCriminalIcon
    const iconCoverage = Icons.mineIcons.iconCoverage
    const iconSkill = Icons.mineIcons.iconSkill
    const engineerCertification = computed(() => {
      if (props.dataObj.status === 1 && props.dataObj.userType === 'ENGINEER') {
        return true
      }
      return false
    })

    const verifiedFlag = computed(() => {
      if (!props.dataObj.verifiedFlag) {
        return false
      }
      return true
    })
    const asteriskMiddleFour = (str: string) => str.slice(0, 4) + '***' + str.slice(-4)
    function onInfosClick() {
      emit('onInfosClick')
    }
    function onRealNameClick() {
      emit('onRealNameClick')
    }
    function onEntryProcessClick() {
      if (engineerCertification.value) {
        emit('onInfosClick')
        return
      }
      emit('onEntryProcessClick')
    }

    function onNoCriminalClick() {
      emit('onNoCriminalClick')
    }

    function onServiceAddressPage() {
      emit('onServiceAddressPage')
    }

    function onSkillCentre() {
      emit('onSkillCentre')
    }
    return {
      verifiedFlag,
      tagBgColor,
      safeAreaInsets,
      engineerCertification,
      noCriminalIcon,
      iconCoverage,
      iconSkill,
      asteriskMiddleFour,
      onInfosClick,
      onRealNameClick,
      onEntryProcessClick,
      onNoCriminalClick,
      onServiceAddressPage,
      onSkillCentre,
    }
  },
})
</script>
