<template>
  <view class="contentCard">
    <view class="collapse-item">
      <view class="collapse-header" @click="toggleCollapse">
        <view class="detail-title">设备信息</view>
        <view class="collapse-arrow" :class="{ 'collapse-arrow-active': isExpanded }">
          <view class="i-carbon-chevron-down"></view>
        </view>
      </view>
      <view class="collapse-content" v-show="isExpanded">
        <!-- <view class="device-process-model">
          <view class="button-tool-bg">
            <view class="button-tool-title">维修方式</view>
            <view
              class="button-item"
              v-for="(item, index) in btnList"
              :key="index"
              :class="{ active: item.active }"
              @click="onItemClick(item)"
            >
              {{ item.name }}
            </view>
          </view>
        </view> -->
        <view class="device-repair-bg">
          <view class="repair-item" v-if="activeObj.type === 'repair'">
            <RepairItem
              :dataList="repairDevices"
              @onScanClick="onRepairScanClick"
              @onDeleteClick="onDeleteClick"
              @onInputConfirm="onRepairInputConfirm"
            ></RepairItem>
          </view>
          <view v-else class="replace-item">
            <ReplaceItem
              v-for="(item, index) in replaceDevices"
              :key="index"
              :dataObj="item"
              @onRepairScanClick="onReplaceRepairScanClick"
              @onReplaceScanClick="onReplaceScanClick"
            ></ReplaceItem>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, defineProps, defineExpose } from 'vue'
import RepairItem from '@/pages-order/repairOrder/components/addDevice/item/repairItem.vue'
import ReplaceItem from '@/pages-order/repairOrder/components/addDevice/item/replaceItem.vue'
import { httpGet, httpPost } from '@/utils/http'
import { deepClone } from '@/utils/index'

// 定义props
interface Props {
  dataObj?: any
}

const props = withDefaults(defineProps<Props>(), {
  dataObj: () => ({}),
})

// 响应式数据
const isExpanded = ref(true) // 折叠面板展开状态
const btnList = reactive([
  {
    name: '现场维修',
    active: true,
    type: 'repair',
  },
  {
    name: '更换设备',
    active: false,
    type: 'replace',
  },
])
const activeObj = ref<any>({})
const repairDevices = ref<any[]>([]) // 维修设备
const replaceDevices = ref<any[]>([{ repair: { isObjEmpty: true }, replace: { isObjEmpty: true } }]) // 被更换设备组

// 初始化
onMounted(() => {
  activeObj.value = btnList.find((item) => item.active) || {}
})

// 切换折叠状态
const toggleCollapse = () => {
  isExpanded.value = !isExpanded.value
}

// 方法
const onItemClick = (obj: any) => {
  if (obj.type == activeObj.value.type) {
    return
  }
  activeObj.value.active = false
  obj.active = true
  activeObj.value = obj
}

// 现场维修扫描
const onRepairScanClick = () => {
  wxScanQRCode('repair', {})
}

// 现场维修输入确认
const onRepairInputConfirm = (deviceTag: string) => {
  getDeviceDetailWithNum('repair', deviceTag, {}, { source: 'input' })
}

// 更换设备维修扫码
const onReplaceRepairScanClick = (obj: any) => {
  wxScanQRCode('replace_repair', obj)
}

// 更换设备新设备扫码
const onReplaceScanClick = (obj: any) => {
  wxScanQRCode('replace', obj)
}

// 现场维修重新扫描
const onDeleteClick = (obj: any) => {
  console.log(obj)
  const newRepairDevices = []
  for (let i = 0; i < repairDevices.value.length; i++) {
    const item = repairDevices.value[i]
    if (item.fixedAssetNum != obj.fixedAssetNum) {
      newRepairDevices.push(item)
    }
  }
  repairDevices.value = newRepairDevices
}

// 微信扫码
const wxScanQRCode = (type: string, itemObj: any) => {
  uni.scanCode({
    success: (res) => {
      const result = res.result
      getDeviceDetailWithNum(type, result, itemObj, { source: 'scan' })
    },
    fail: () => {
      uni.showToast({
        title: '很抱歉，获取相机失败',
        icon: 'none',
      })
    },
  })

  /// 测试数据 最后删除
  // if (type == 'replace_repair') {
  //   getDeviceDetailWithNum(type, 'E281D061200064349976E44D', itemObj)
  // } else {
  //   getDeviceDetailWithNum(
  //     type,
  //     type == 'replace'
  //       ? 'E281D061200064349976E220'
  //       : 'E281D061200064349976E44D',
  //     itemObj
  //   )
  // }
}

// 获取设备详情
interface FetchOptions {
  source?: 'scan' | 'input'
}

const getDeviceDetailWithNum = async (
  type: string,
  result: string,
  itemObj: any,
  options: FetchOptions = {},
) => {
  try {
    uni.showLoading({ title: '加载中...' })
    // const res = await httpGet('/drsp_asset/device/detail_with_num', { fixedAssetNum: result })
    const res = await httpPost('/drsp_asset/car/asset/list', {
      keyword: result,
      warehouseStatus: 'IN',
      carId: props.dataObj.repairCarId || '',
    })
    uni.hideLoading()

    const resObj: any = res || {}
    const dataSource = resObj.data
    let rawList: any[] = []
    if (Array.isArray(dataSource)) {
      rawList = dataSource
    } else if (Array.isArray(dataSource?.records)) {
      rawList = dataSource.records
    } else if (Array.isArray(dataSource?.list)) {
      rawList = dataSource.list
    } else if (dataSource && typeof dataSource === 'object') {
      rawList = [dataSource]
    }
    if (!Array.isArray(rawList) || rawList.length === 0) {
      uni.showToast({
        title: '设备不存在',
        icon: 'none',
      })
      return
    }
    const deviceList = rawList.map((item: any) => normalizeDeviceData(item))
    const source = options.source || 'scan'
    const handleDevice = (device: any) => {
      if (type == 'repair') {
        let exist = false
        repairDevices.value.forEach((item) => {
          if (item.fixedAssetNum == device.fixedAssetNum) {
            exist = true
          }
        })
        if (exist) {
          uni.showToast({
            title: '该设备已经添加',
            icon: 'none',
          })
          return
        }
        processDeviceData(type, device || {}, itemObj)
      } else {
        setReplaceDeviceData(type, device || {}, itemObj)
      }
    }
    if (source === 'input' && deviceList.length > 1) {
      uni.showActionSheet({
        itemList: deviceList.map(
          (item) => `${item.deviceName || ''}（${item.fixedAssetNum || '无资产编码'}）`,
        ),
        success: (selectRes) => {
          const selectIndex = selectRes.tapIndex
          const selected = deviceList[selectIndex]
          if (selected) {
            handleDevice(selected)
          }
        },
      })
      return
    }
    const targetDevice = deviceList[0]
    if (!targetDevice) {
      return
    }
    handleDevice(targetDevice)
  } catch (err: any) {
    uni.hideLoading()
    const message = err.message || ''
    uni.showToast({
      title: message || '获取设备信息失败',
      icon: 'none',
    })
  }
}
// 设置更换设备数据
const setReplaceDeviceData = (type: string, res: any, itemObj: any) => {
  if (type == 'replace_repair') {
    let exist = false
    replaceDevices.value.forEach((item) => {
      const repair = item.repair || {}
      if (repair.fixedAssetNum == res.fixedAssetNum) {
        exist = true
      }
    })
    if (exist) {
      uni.showToast({
        title: '该设备已经扫码',
        icon: 'none',
      })
      return
    }
    processDeviceData(type, res, itemObj)
  } else {
    let exist = false
    replaceDevices.value.forEach((item) => {
      const replace = item.replace || {}
      if (replace.fixedAssetNum == res.fixedAssetNum) {
        exist = true
      }
    })
    if (exist) {
      uni.showToast({
        title: '该设备已经扫码',
        icon: 'none',
      })
      return
    }
    const replace: any = itemObj.replace || {}
    const repair: any = itemObj.repair || {}
    processDeviceData(type, res, replace)
    replace.installationArea = repair.installationArea
    replace.installationLocation = repair.installationLocation
  }
  setReplaceDevices()
}

// 设置更换设备列表
const setReplaceDevices = () => {
  const isEmpty = !replaceDevices.value.every((item) =>
    Object.values(item).every((sub: any) => sub.isObjEmpty === false),
  )
  if (!isEmpty) {
    replaceDevices.value.push({
      repair: { isObjEmpty: true },
      replace: { isObjEmpty: true },
    })
  }
}
// 处理设备数据
const processDeviceData = (type: string, res: any, itemObj: any) => {
  const itemIsEmpty = isObjEmpty(itemObj)
  const customerId = props.dataObj.customerId || ''
  const customerOrgId = res.customerOrgId || ''
  if (!customerId || !customerOrgId || customerId !== customerOrgId) {
    uni.showToast({
      title: '未匹配到设备',
      icon: 'none',
    })
    return
  }
  const status = res.status || ''
  if (status == 'UNINSTALL' && type != 'replace') {
    uni.showToast({
      title: '该设备未安装，请扫描安装的维修设备',
      icon: 'none',
    })
    return
  }
  if (status == 'REPAIR') {
    uni.showToast({
      title: '该设备维修中，请扫描其他维修设备',
      icon: 'none',
    })
    return
  }
  if (status == 'SCRAPPED') {
    uni.showToast({
      title: '该设备已报废，请扫描维修设备',
      icon: 'none',
    })
    return
  }
  if (status == 'INSTALLED' && type == 'replace') {
    uni.showToast({
      title: '该设备已安装，请选择未安装设备',
      icon: 'none',
    })
    return
  }
  if (type == 'repair') {
    const deviceObj = setDeviceData(res, itemObj)
    deviceObj.operationType = 'STOCK_OUT'
    replaceDevices.value.forEach((element) => {
      const repair = element.repair
      console.log(repair)
      if (repair.fixedAssetNum == deviceObj.fixedAssetNum) {
        Object.keys(repair).forEach((key) => {
          if (key !== 'isObjEmpty') {
            delete repair[key]
          }
        })
        repair.isObjEmpty = true
      }
    })
    if (itemIsEmpty) {
      repairDevices.value.push(deviceObj)
    }
  } else if (type == 'replace_repair') {
    const deviceObj = setDeviceData(res, itemObj)
    deviceObj.operationType = 'REPLACE'
    const newRepairDevices: any[] = []
    repairDevices.value.forEach((element) => {
      if (element.fixedAssetNum != deviceObj.fixedAssetNum) {
        newRepairDevices.push(element)
      }
    })
    repairDevices.value = newRepairDevices
  } else {
    const deviceObj = setDeviceData(res, itemObj)
    deviceObj.operationType = 'STOCK_OUT'
  }
}

const normalizeDeviceData = (item: any) => {
  const deviceInstallationInfo = {
    installationArea: item.storageLocation || '',
    installationLocation: item.warehouseDesc || '',
  }
  return {
    ...item,
    deviceId: item.assetId,
    deviceName: item.assetName,
    deviceSn: item.fixedAssetShortNum || item.fixedAssetNum,
    manufacturerName: item.manufacturerName || '',
    productId: item.productId || '',
    productName: item.assetTypeName || '',
    specification: item.brandModel || '',
    deviceInstallationInfo,
    status: item.status || item.warehouseStatus || '',
    customerOrgId: item.customerOrgId || item.customerId || props.dataObj.customerId || '',
  }
}

// 设置设备数据
const setDeviceData = (res: any, itemObj: any) => {
  const deviceInstallationInfo = res.deviceInstallationInfo || {}
  const deviceObj = itemObj || {}
  deviceObj.deviceId = res.deviceId
  deviceObj.deviceName = res.deviceName
  deviceObj.deviceSn = res.deviceSn
  deviceObj.fixedAssetNum = res.fixedAssetNum
  deviceObj.installationArea = deviceInstallationInfo.installationArea
  deviceObj.installationLocation = deviceInstallationInfo.installationLocation
  deviceObj.manufacturerName = res.manufacturerName
  deviceObj.productId = res.productId
  deviceObj.productName = res.productName
  deviceObj.specification = res.specification
  deviceObj.replaceDeviceInfo = {}
  deviceObj.isObjEmpty = false
  return deviceObj
}

// 判断对象是否为空
const isObjEmpty = (obj: any) => {
  if (obj == null) {
    return true
  }
  return Object.keys(obj).length == 0
}

// 获取提交对象
const getSubmitObj = () => {
  const deviceInfos: any[] = []
  repairDevices.value.forEach((item) => {
    if (!isObjEmpty(item)) {
      deviceInfos.push(deepClone(item))
    }
  })
  let errMsg = ''
  for (let i = 0; i < replaceDevices.value.length; i++) {
    const element = replaceDevices.value[i]
    const repair: any = element.repair || {}
    const replace: any = element.replace || {}
    if (repair.isObjEmpty && !replace.isObjEmpty) {
      errMsg = '请扫描换下设备或者删除更换设备'
      throw { msg: errMsg, custom: true }
    }
    if (!repair.isObjEmpty && replace.isObjEmpty) {
      errMsg = '请扫描更换设备或者删除换下设备'
      throw { msg: errMsg, custom: true }
    }
    if (repair.isObjEmpty && replace.isObjEmpty) {
      continue
    }
    const device: any = deepClone(repair)
    device.replaceDeviceInfo = deepClone(replace)
    deviceInfos.push(device)
  }
  return deviceInfos
}

// 暴露方法给父组件
defineExpose({
  getSubmitObj,
})
</script>

<style lang="scss" scoped>
.collapse-item {
  background: #fff;
  border-bottom: 1rpx solid #ebedf0;

  &:last-child {
    border-bottom: none;
  }
}

.collapse-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  background: #fff;
  cursor: pointer;
  position: relative;
}

.collapse-arrow {
  position: absolute;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%) rotate(-90deg);
  transition: transform 0.3s ease;
  font-size: 24rpx;
  color: #969799;

  &.collapse-arrow-active {
    transform: translateY(-50%) rotate(0deg);
  }
}

.collapse-content {
  background: #fff;
  overflow: hidden;
}

.detail-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-family: PingFangSC-Bold;
  position: relative;
  font-size: 32rpx;
  color: #000000;
  padding: 20rpx;
  margin: 0 32rpx;
  flex: 1;
  border-bottom: 1rpx solid #e5e5e5;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    background-color: #366dfd;
    width: 8rpx;
    height: 40rpx;
    border-radius: 4rpx;
  }
}
.device-process-model {
  display: flex;
  flex-direction: row;
  width: 100%;
  flex-shrink: 0;
  .button-tool-bg {
    display: flex;
    flex-direction: row;
    width: 100%;
    color: #000000;
    align-items: center;
    .button-tool-title {
      font-size: 28rpx;
      font-family: PingFangSC-Medium;
    }
  }
  .button-item {
    margin-left: 20rpx;
    padding: 12rpx;
    background: #f9fafe;
    border-radius: 6rpx;
    font-size: 24rpx;
    color: #666;
    font-family: PingFangSC-Medium;
    &:active {
      opacity: 0.7;
    }
  }
  .button-item.active {
    background: #eaf2ff;
    color: #0366ff;
  }
}
.device-repair-bg {
  display: flex;
  flex-direction: column;
  width: 100%;
  flex-shrink: 0;
  // padding: 0 32rpx;
  box-sizing: border-box;
  .repair-item {
    display: flex;
    flex-direction: column;
    width: 100%;
  }
}
</style>
