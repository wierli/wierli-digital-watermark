// 默认配置
const defaultConfig = {
  rememberAuthorQQ: false,
  authorQQ: ''
}

// 配置存储键名
const CONFIG_STORAGE_KEY = 'wierli_digital_watermark_config'

// 全局配置对象
let globalConfig = { ...defaultConfig }

/**
 * 初始化配置，从localStorage加载
 */
export function initConfig() {
  try {
    const storedConfig = localStorage.getItem(CONFIG_STORAGE_KEY)
    if (storedConfig) {
      globalConfig = { ...defaultConfig, ...JSON.parse(storedConfig) }
      console.log('配置加载成功:', globalConfig)
    }
  } catch (error) {
    console.warn('配置加载失败，使用默认配置:', error)
    saveConfig()
  }
}

/**
 * 保存配置到localStorage
 */
export function saveConfig() {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(globalConfig, null, 2))
    console.log('配置保存成功:', globalConfig)
    return true
  } catch (error) {
    console.error('配置保存失败:', error)
    return false
  }
}

/**
 * 获取配置
 * @param {string} key - 配置键名
 * @returns {*} 配置值
 */
export function getConfig(key) {
  if (key) {
    return globalConfig[key]
  }
  return { ...globalConfig }
}

/**
 * 设置配置
 * @param {string|object} key - 配置键名或配置对象
 * @param {*} value - 配置值（当key为字符串时）
 */
export async function setConfig(key, value) {
  if (typeof key === 'object') {
    globalConfig = { ...globalConfig, ...key }
  } else {
    globalConfig[key] = value
  }
  await saveConfig()
}

/**
 * 设置是否记住打标老师QQ
 * @param {boolean} remember - 是否记住
 */
export async function setRememberAuthorQQ(remember) {
  await setConfig('rememberAuthorQQ', remember)
}

/**
 * 设置打标老师QQ号
 * @param {string} qq - QQ号
 */
export async function setAuthorQQ(qq) {
  await setConfig('authorQQ', qq)
}

/**
 * 获取打标老师QQ号
 * @returns {string} QQ号
 */
export function getAuthorQQ() {
  return globalConfig.authorQQ
}

/**
 * 获取是否记住打标老师QQ
 * @returns {boolean} 是否记住
 */
export function getRememberAuthorQQ() {
  return globalConfig.rememberAuthorQQ
}