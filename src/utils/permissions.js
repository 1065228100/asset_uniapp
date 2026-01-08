// src/utils/permissions.js
export function getOneMenuPower(arr = [], key = '') {
  if (!Array.isArray(arr)) return false

  for (const item of arr) {
    if (item.accessCode === key) {
      return true
    }
    if (item.children && Array.isArray(item.children)) {
      if (getOneMenuPower(item.children, key)) {
        return true
      }
    }
  }
  return false
}

export function hasPermission(key) {
  try {
    const menuListStr = uni.getStorageSync('oneMenuAccessInfo')
    if (!menuListStr) {
      return false
    }

    const menuList = JSON.parse(menuListStr)
    if (!Array.isArray(menuList)) {
      return false
    }

    return getOneMenuPower(menuList, key)
  } catch (error) {
    console.error('权限校验失败:', error)
    return false
  }
}
