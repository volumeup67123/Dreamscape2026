// localStorage 辅助工具

/**
 * 安全地保存到 localStorage
 * @param {string} key 
 * @param {any} value 
 * @returns {boolean} 是否保存成功
 */
export function safeSetItem(key, value) {
  try {
    const jsonString = JSON.stringify(value)
    
    // 检查大小（localStorage 通常限制在 5-10MB）
    const sizeInMB = new Blob([jsonString]).size / (1024 * 1024)
    if (sizeInMB > 5) {
      console.warn(`警告: ${key} 数据过大 (${sizeInMB.toFixed(2)}MB)`)
    }
    
    localStorage.setItem(key, jsonString)
    return true
  } catch (error) {
    console.error(`保存 ${key} 失败:`, error)
    
    // 如果是配额超出错误，尝试清理
    if (error.name === 'QuotaExceededError') {
      console.log('localStorage 空间不足，尝试清理...')
      cleanupOldData()
      
      // 再次尝试
      try {
        localStorage.setItem(key, JSON.stringify(value))
        return true
      } catch (retryError) {
        console.error('清理后仍然保存失败:', retryError)
      }
    }
    
    return false
  }
}

/**
 * 安全地从 localStorage 读取
 * @param {string} key 
 * @param {any} defaultValue 
 * @returns {any}
 */
export function safeGetItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error(`读取 ${key} 失败:`, error)
    return defaultValue
  }
}

/**
 * 清理旧数据
 */
function cleanupOldData() {
  try {
    // 可以在这里添加清理逻辑
    // 例如：删除超过30天的自定义贴纸
    console.log('执行数据清理...')
  } catch (error) {
    console.error('清理数据失败:', error)
  }
}

/**
 * 获取 localStorage 使用情况
 * @returns {object}
 */
export function getStorageInfo() {
  let totalSize = 0
  const details = {}
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      const size = new Blob([localStorage[key]]).size
      totalSize += size
      details[key] = (size / 1024).toFixed(2) + ' KB'
    }
  }
  
  return {
    totalSize: (totalSize / (1024 * 1024)).toFixed(2) + ' MB',
    details
  }
}

/**
 * 清除所有应用数据（调试用）
 */
export function clearAllAppData() {
  const keys = ['selectedItems', 'completedItems', 'allCustomItems', 'customTitles', 'pageTitle']
  keys.forEach(key => localStorage.removeItem(key))
  console.log('已清除所有应用数据')
}
