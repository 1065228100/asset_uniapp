import { httpGet } from '@/utils/http'

// 缓存地图配置
let mapConfig = null

/**
 * 获取高德地图配置
 * @returns {Promise<Object>} 返回地图配置
 */
const getMapConfig = async () => {
  if (mapConfig) {
    return mapConfig
  }
  try {
    const res = await httpGet('/drsp_operation/config/map/info')
    if (res.code === 0 && res.data) {
      mapConfig = res.data
      return mapConfig
    }
    throw new Error('获取地图配置失败')
  } catch (error) {
    console.error('获取地图配置失败:', error)
    throw error
  }
}

/**
 * 获取高德地图Key（根据平台自动选择）
 * @returns {Promise<string>} 返回对应平台的key
 */
const getMapKey = async () => {
  const config = await getMapConfig()
  // Web服务API统一使用key字段
  return config.key
}

/**
 * 逆地理编码 - 经纬度转地址
 * @param {string} location 经纬度，格式：'longitude,latitude'
 * @returns {Promise<string>} 返回格式化地址
 */
export const geocodeRegeo = async (location) => {
  console.log('geocodeRegeo', location)
  try {
    const mapKey = await getMapKey()
    const response = await uni.request({
      url: 'https://restapi.amap.com/v3/geocode/regeo',
      method: 'GET',
      data: {
        key: mapKey,
        location: location || '',
      },
    })
    console.log('geocodeRegeo', response)
    if (response.statusCode === 200 && response.data) {
      const data = response.data
      console.log('geocodeRegeo111', data, data.regeocode.addressComponent)
      // 使用adcode查询行政区域信息（获取街道列表）
      // if (data.regeocode.addressComponent.adcode) {
      //   try {
      //     const districtUrl = `https://restapi.amap.com/v3/config/district?keywords=${data.regeocode.addressComponent.adcode}&subdistrict=1&key=504568f67472e7c0c9b136e3af71fce9`
      //     console.log('行政区域查询URL:', districtUrl)

      //     const districtResponse = await uni.request({
      //       url: districtUrl,
      //       method: 'GET',
      //     })

      //     console.log('行政区域查询结果:', districtResponse.data)

      //     const responseData = districtResponse.data
      //     if (responseData && responseData.status === '1') {
      //       const districts = responseData.districts
      //       if (districts && districts.length > 0 && districts[0].districts) {
      //         console.log('当前区域的街道列表:', districts[0].districts)
      //         // 可以将街道信息存储到locationData中
      //         // locationData.streets = districts[0].districts
      //       }
      //     }
      //   } catch (districtError) {
      //     console.error('获取行政区域信息失败:', districtError)
      //   }
      // }
      if (data.status === '1' && data.regeocode) {
        return data.regeocode.formatted_address || '未知地址'
      }
    }
    return '未知地址'
  } catch (error) {
    console.error('逆地理编码失败:', error)
    return '未知地址'
  }
}

/**
 * 地理编码 - 地址转经纬度
 * @param {string} address 地址
 * @param {string} city 城市（可选）
 * @returns {Promise<Object|null>} 返回经纬度对象 {latitude, longitude} 或 null
 */
export const geocodeAddress = async (address, city = '') => {
  try {
    const mapKey = await getMapKey()
    const response = await uni.request({
      url: 'https://restapi.amap.com/v3/geocode/geo',
      method: 'GET',
      data: {
        key: mapKey,
        address,
        city,
      },
    })

    if (response.statusCode === 200 && response.data) {
      const data = response.data
      if (data.status === '1' && data.geocodes && data.geocodes.length > 0) {
        const location = data.geocodes[0].location
        const [longitude, latitude] = location.split(',')
        return {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
        }
      }
    }
    return null
  } catch (error) {
    console.error('地理编码失败:', error)
    return null
  }
}
