<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建维修工单',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: true,
  },
}
</route>

<template>
  <view class="flex flex-col w-full h-full overflow-hidden">
    <scroll-view class="flex flex-1 w-full" enable-flex scroll-y>
      <view class="flex flex-col w-full p-[30rpx_30rpx_0_30rpx] box-border">
        <UsualCard title="网点信息">
          <branchInfo @dataChange="branchInfoChange"></branchInfo>
        </UsualCard>
        <UsualCard title="工单信息">
          <orderInfo :customerId="params.customerId" @dataChange="orderInfoChange"></orderInfo>
        </UsualCard>
        <UsualCard title="站点信息">
          <siteInfo @dataChange="siteInfoChange"></siteInfo>
        </UsualCard>
      </view>
    </scroll-view>
    <BottomButton title="提交" @click="handleClick"></BottomButton>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import UsualCard from '@/components/card/usualCard.vue'
import branchInfo from './components/branchInfo.vue'
import orderInfo from './components/orderInfo.vue'
import siteInfo from './components/siteInfo.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { validateCreateRepairData } from './tools/dataTools'
import { singleUploadFiles } from '@/hooks/useUpload'
import { httpPost } from '@/utils/http'
import { deepCopy } from '@/utils/index'

const params = reactive({
  customerId: '', // 客户id-->报修网点
  contact: '', // 客户联系人-->报修人
  contactTel: '', // 客户联系人电话-->报修电话
  detailAddress: '', // 详细地址
  provinceId: null, // 省id
  cityId: null, // 市id
  areaId: null, // 区id
  pointInfo: {},
  sceneId: '',
  deviceTypeId: '',
  faultTypeId: '',
  deviceAliasName: '',
  description: '',
  faultImgList: [],
  priorityLevel: '',
  visitTime: '',
  providerId: '',
  ownerUserName: '',
  ownerUserTel: '',
})

const { singleUpload } = singleUploadFiles()

const branchInfoChange = (item: any) => {
  params.customerId = item.customerId
  params.contact = item.contact
  params.contactTel = item.contactTel
  params.detailAddress = item.branchAddress + item.detailAddress
  params.provinceId = item.province
  params.cityId = item.city
  params.areaId = item.area
  params.pointInfo = item.pointInfo

  console.log('branchInfoChange', params)
}
const orderInfoChange = (item: any) => {
  params.sceneId = item.sceneId
  params.deviceTypeId = item.deviceTypeId
  params.faultTypeId = item.faultTypeId
  params.deviceAliasName = item.deviceAliasName
  params.description = item.description
  params.faultImgList = item.faultImgList
  params.priorityLevel = item.priorityLevel
  params.visitTime = item.visitTime
}

const siteInfoChange = (item: any) => {
  params.providerId = item.providerId
  params.ownerUserName = item.ownerUserName
  params.ownerUserTel = item.ownerUserTel
}

// 批量上传（任一失败则全部失败）
function batchUpload(
  filePaths: string[],
  callbacks: {
    successAll: (urls: string[]) => void
    failAll: (failedIndex: number, err: any) => void
  },
) {
  const total = filePaths.length
  const results: string[] = new Array(total)
  let completed = 0
  let aborted = false

  // uni.showLoading({ title: '图片上传中...' })

  filePaths.forEach((path, idx) => {
    singleUpload(path, {
      success: (url: string) => {
        if (aborted) return
        results[idx] = url
        completed++
        // 全部都上传成功
        if (completed === total) {
          callbacks.successAll(results)
        }
      },
      fail: (err?: any) => {
        if (aborted) return
        aborted = true
        callbacks.failAll(idx, err)
      },
    })
  })
}
function handleClick() {
  try {
    validateCreateRepairData(params)
    console.log('params', params)

    const faultImgList = params.faultImgList.reduce<string[]>((acc, item) => {
      acc.push(item.url)
      return acc
    }, [])
    uni.showLoading({
      title: '正在加载...',
      mask: true,
      complete: () => {
        if (faultImgList.length > 0) {
          uploadImg(faultImgList)
        } else {
          createRepair([])
        }
      },
    })
  } catch (error) {
    console.log(error)
    const msg = error.msg || '参数错误'
    uni.showToast({ title: msg, icon: 'none' })
  }
  function uploadImg(filePaths: string[]) {
    batchUpload(filePaths, {
      successAll: (uploadedUrls: string[]) => {
        createRepair(uploadedUrls)
      },
      failAll: (failedIndex, err) => {
        uni.hideLoading()
        uni.showToast({ title: '创建失败！', icon: 'none' })
      },
    })
  }

  async function createRepair(filePaths) {
    const param = deepCopy(params)
    param.faultImgList = filePaths
    const res = await httpPost('/drsp_elf/repair/order/create', param)
    uni.hideLoading()
    if (res?.code !== 0) {
      uni.showToast({ title: '创建失败！', icon: 'none' })
      return
    }
    uni.showToast({ title: '维修单提交成功', icon: 'none' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1400)
  }
}
</script>

<style lang="scss"></style>
