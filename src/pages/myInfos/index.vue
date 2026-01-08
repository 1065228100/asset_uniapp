<route lang="json5">
{
  style: {
    navigationBarTitleText: '个人信息',
  },
}
</route>

<template>
  <view class="app-container flex h-full">
    <view class="flex flex-col w-full flex-1 box-border p-[30rpx]">
      <view
        class="flex flex-col w-full p-[30rpx_30rpx_0_30rpx] box-border bg-[#ffffff] rounded-[20rpx] shrink-0"
      >
        <ImgCell class="w-full" title="头像" :url="state.avatar" @onClick="onAvatarClick"></ImgCell>
        <InputCell class="w-full" title="姓名" v-model:content="state.realName"></InputCell>
        <LabelCell class="w-full" title="性别" :content="sex" :disabled="true"></LabelCell>
        <LabelCell class="w-full" title="手机号" :content="phone" :disabled="true"></LabelCell>
        <LabelCell
          class="w-full"
          title="部门"
          :content="departmentName"
          :disabled="true"
        ></LabelCell>
        <LabelCell class="w-full" title="角色" :content="roleName" :disabled="true"></LabelCell>
        <LabelCell
          class="w-full"
          title="机构"
          :content="orgName"
          :disabled="true"
          :showLine="false"
        ></LabelCell>
      </view>
      <view
        class="flex flex-1 flex-col-reverse w-full [padding-bottom:constant(safe-area-inset-bottom)] [padding-bottom:env(safe-area-inset-bottom)]"
      >
        <CustomButton
          class="mb-[60rpx]"
          title="确定修改"
          @onClick="handleClick"
          :disabled="btnDisabled"
        ></CustomButton>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, reactive } from 'vue'
import ImgCell from '@/components/cell/imgCell.vue'
import InputCell from '@/components/cell/inputCell.vue'
import LabelCell from '@/components/cell/labelCell.vue'
import CustomButton from '@/components/button/custom_button.vue'
import { useUserStore } from '@/store/user'
import { UserModel } from '@/models/userModel'
// import { useAvatarUpload } from '@/hooks/useUpload'
import { httpPost } from '@/utils/http'
import { BatchUploadService } from '@/hooks/batchUpload'

const state = reactive({ realName: '', avatar: '', tempFilePath: '' })
const { realName, avatar, tempFilePath } = toRefs(state)
const uploader = new BatchUploadService()
const userInfo = reactive(new UserModel({}))

const sex = computed(() => {
  if (userInfo.employeeSex === 1) {
    return '男'
  } else if (userInfo.employeeSex === 2) {
    return '女'
  }
  return '未知'
})

const phone = computed(() => {
  return userInfo.contactTel || '未绑定'
})

const departmentName = computed(() => {
  return userInfo.departmentName || '未绑定'
})

const roleName = computed(() => {
  const roleNames = userInfo.roleNames || []
  if (roleNames.length > 0) {
    return roleNames.join(',')
  }
  return '未绑定'
})
const orgName = computed(() => {
  return userInfo.orgName || '未绑定'
})

const btnDisabled = computed(() => {
  return !state.realName
})

// const { uploadAvatar } = useAvatarUpload()

async function fetchUserInfo() {
  uni.showLoading({
    title: '正在加载...',
    mask: true,
    complete: async () => {
      try {
        const userStore = useUserStore()
        const data = await userStore.fetchUserInfo()
        Object.assign(userInfo, data)
        state.realName = userInfo.realName
        state.avatar = userInfo.avatar
      } catch (error) {
      } finally {
        uni.hideLoading()
      }
    },
  })
}
const onAvatarClick = () => {
  uni.chooseMedia({
    count: 1,
    mediaType: ['image'],
    sourceType: ['album', 'camera'],
    camera: 'front',
    success: (res) => {
      const src = res.tempFiles[0].tempFilePath
      uni.cropImage({
        src,
        cropScale: '1:1',
        success: (res) => {
          tempFilePath.value = res.tempFilePath
          state.avatar = res.tempFilePath
        },
        fail: () => {},
      })
    },
    fail: () => {},
  })
}
const handleClick = async () => {
  uni.showLoading({
    title: '正在加载...',
    mask: true,
    complete: async () => {
      if (tempFilePath.value.length > 0) {
        updateUserAvatar()
        return
      }
      updateUserInfo()
    },
  })
}

async function updateUserInfo() {
  try {
    const obj = { ...userInfo }
    obj.realName = state.realName
    obj.avatar = state.avatar
    const res = await httpPost('/drsp_operation/user/modify', obj)
    uni.hideLoading()
    if (res?.code === 0) {
      uni.showToast({ title: '修改成功', icon: 'none' })
      return
    }
    uni.showToast({ title: '修改失败', icon: 'none' })
  } catch (error) {
  } finally {
    uni.hideLoading()
  }
}

async function updateUserAvatar() {
  try {
    const urls = await uploader.batchUploadPromise([tempFilePath.value], '正在上传...')
    state.avatar = urls[0]
    updateUserInfo()
  } catch (err) {
    uni.hideLoading()
    throw err
  }
}

onLoad(() => {
  fetchUserInfo()
})
</script>

<style lang="scss" scoped>
.demo {
  min-height: 88rpx;
  padding: 30rpx 30rpx 0rpx 30rpx;
}
</style>
