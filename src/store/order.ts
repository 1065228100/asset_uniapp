import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useOrderStore = defineStore(
  'order',
  () => {
    // 排查单设备列表数组
    const checkOrderDeviceList = ref([])

    // 添加或更新设备到列表
    const addOrUpdateDevice = (deviceData) => {
      if (!deviceData || !deviceData.fixedAssetNum) {
        console.warn('无效的设备数据，缺少fixedAssetNum')
        return
      }

      // 查找数组中是否已存在相同fixedAssetNum的记录
      const existingIndex = checkOrderDeviceList.value.findIndex(
        (item) => item.fixedAssetNum === deviceData.fixedAssetNum,
      )

      if (existingIndex !== -1) {
        // 已存在，替换该记录
        checkOrderDeviceList.value[existingIndex] = deviceData
        console.log('更新设备数据', deviceData.fixedAssetNum)
      } else {
        // 不存在，添加新记录
        checkOrderDeviceList.value.push(deviceData)
        console.log('添加新设备数据', deviceData.fixedAssetNum)
      }
    }

    // 获取设备列表
    const getDeviceList = computed(() => checkOrderDeviceList.value)

    // 根据fixedAssetNum获取设备
    const getDeviceByAssetNum = (assetNum) => {
      console.log('getDeviceByAssetNum', assetNum, checkOrderDeviceList.value)
      return checkOrderDeviceList.value.find((item) => item.fixedAssetNum === assetNum)
    }

    // 移除设备
    const removeDevice = (assetNum) => {
      console.log('removeDevice', assetNum, checkOrderDeviceList.value)
      const index = checkOrderDeviceList.value.findIndex((item) => item.fixedAssetNum === assetNum)
      console.log('index', index)
      if (index !== -1) {
        checkOrderDeviceList.value.splice(index, 1)
        return true
      }
      return false
    }

    // 清空设备列表
    const clearDeviceList = () => {
      console.log('clearDeviceList')
      checkOrderDeviceList.value = []
    }

    return {
      checkOrderDeviceList,
      addOrUpdateDevice,
      getDeviceList,
      getDeviceByAssetNum,
      removeDevice,
      clearDeviceList,
    }
  },
  {
    persist: true, // 启用持久化存储
  },
)
