import { LogPrint } from "../../wailsjs/runtime/runtime"

// 默认配置
const defaultConfig = {
  authorQQ: '',
  companyQQ: '',
  name: '',
  signPixel: "256",
  customQRcodeColor: 'rgb(255,165,0)',
  rememberInfo: false,
  AutoOpenSign: false,
  AutoOpenExport: false,
  CustomWaterMark: '',
  XMPCopyRight:false,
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
    LogPrint(`配置保存成功: ${JSON.stringify(globalConfig, null, 2)}`)  
    return true
  } catch (error) {
    LogPrint(`配置保存失败: ${error}`)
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
  saveConfig()
}

/**
 * 设置自定义二维码颜色
 * @param {string} color - 颜色值
 */
export function setCustomQRcodeColor(color) {
  setConfig('customQRcodeColor', color)
}

/**
 * 获取自定义二维码颜色
 * @returns {string} 颜色值
 */
export function getCustomQRcodeColor() {
  return globalConfig.customQRcodeColor
}



/**
 * 获取是否记住打标信息
 * @returns {boolean} 是否记住
 */
export function getRememberInfo() {
  return globalConfig.rememberInfo
}

/**
 * 设置是否记住打标信息
 * @param {boolean} remember - 是否记住
 */
export function setRememberInfo(remember) {
  setConfig('rememberInfo', remember)
}

