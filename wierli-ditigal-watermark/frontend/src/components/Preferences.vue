<script setup>
import { useMessage } from 'naive-ui'
import { ref, onMounted, watch } from 'vue'
import { setCustomQRcodeColor, getCustomQRcodeColor, setRememberInfo, getRememberInfo, setConfig,getConfig} from '../utils/config'
import { useSignStore } from '../store/signStore'
import { LogPrint } from '../../wailsjs/runtime/runtime'

const checkedRef = ref(false) // 记住打标信息
const checkedOrginWaterRef = ref(false) // 使用软件自带水印
const checkedAutoOpenSignRef = ref(false) // 自动打开打标的文件夹
const checkedAutoOpenExportRef = ref(false) // 自动打开导出的文件夹
//自定义二维码颜色
const customQRcodeColorRef = ref('')
const message = useMessage()
const signStore = useSignStore()
const signPixel = ref('')

// 组件挂载时加载配置
onMounted(() => {
  checkedRef.value = getRememberInfo()
  checkedAutoOpenSignRef.value = getConfig('AutoOpenSign')
  checkedAutoOpenExportRef.value = getConfig('AutoOpenExport')
  checkedOrginWaterRef.value = getConfig('OrginWater')
  // 同步store中的颜色到本地ref
  customQRcodeColorRef.value = signStore.customQRcodeColor || getCustomQRcodeColor()
  signPixel.value = signStore.signPixel || getConfig('signPixel')
})



// 监听颜色变化并更新store
const handleColorChange = async (newColor)=> {
  signStore.setCustomQRcodeColor(newColor)
  // 同时保存到配置中
  setCustomQRcodeColor(newColor)
}

//监听signPixel变化并更新store
watch(signPixel, async (newPixel) => {
  signStore.setSignPixel(newPixel)
  // 同时保存到配置中
  setConfig('signPixel', newPixel)
})

// 处理复选框状态变化
const handleCheckedChange = async (checked) => {
  checkedRef.value = checked
  setRememberInfo(checked)
  
  // 如果选中，同时保存authorQQ到配置中
  try {
    if (checked && signStore.authorQQ && signStore.name && signStore.companyQQ) {
      await setConfig('authorQQ', signStore.authorQQ)
      await setConfig('name', signStore.name)
      await setConfig('companyQQ', signStore.companyQQ)
      await setConfig('signPixel', signStore.signPixel)
      LogPrint(`保存打标信息: ${signStore.name}, ${signStore.authorQQ}, ${signStore.companyQQ}`)
    } else if (!checked) {
      // 如果取消选中，清除配置中的打标信息
      await setConfig('authorQQ', '')
      await setConfig('name', '')
      await setConfig('companyQQ', '')
      LogPrint('清除打标信息')
    }
  } catch (error) {
    console.error('设置保存失败:', error)
    message.error('设置保存失败')
    return
  }
  
  message.success('设置已保存')
}

// 处理checkedAutoOpenSignRef复选框状态变化
const handleCheckedAutoOpenSignChange = async (checked) => {
  checkedAutoOpenSignRef.value = checked
  try {
    // 同步更新store中的状态
    setConfig('AutoOpenSign', checked)
    signStore.setAutoOpenSign(checked)
    message.success('设置已保存')
  } catch (error) {
    console.error('设置保存失败:', error)
    message.error(`设置保存失败:${error}`)
  }
  
}
// 处理handleCheckedOrginWaterChange复选框状态变化
const handleCheckedOrginWaterChange = async (checked) => {
  checkedOrginWaterRef.value = checked
  try {
    // 同步更新store中的状态
    setConfig('OrginWater', checked)
    signStore.setOrginWater(checked)
    message.success('设置已保存')
  } catch (error) {
    console.error('设置保存失败:', error)
    message.error(`设置保存失败:${error}`)
  }
  
}
// 处理checkedAutoOpenExportRef复选框状态变化
const handleCheckedAutoOpenExportChange = async (checked) => {
  checkedAutoOpenExportRef.value = checked
  try {
    // 同步更新store中的状态
    setConfig('AutoOpenExport', checked)
    signStore.setAutoOpenExport(checked)
    message.success('设置已保存')
  } catch (error) {
    console.error('设置保存失败:', error)
    message.error(`设置保存失败:${error}`)
  }
}
defineOptions({
  name: 'Preferences'
})
</script>
<template>
    <n-collapse :default-expanded-names="['MakeSign', 'Exporter']">
        <n-collapse-item title="打标相关" name="MakeSign">
            <n-space justify="start">
                <n-checkbox :checked="checkedRef" label="记住打标信息" @update:checked="handleCheckedChange" />
                <n-checkbox :checked="checkedOrginWaterRef" label="是否使用软件自带水印" @update:checked="handleCheckedOrginWaterChange" />
                <n-checkbox :checked="checkedAutoOpenSignRef" label="打标后自动打开文件夹" @update:checked="handleCheckedAutoOpenSignChange" />
            </n-space>
            <n-space justify="start">
                <span>自定义二维码颜色</span>
            </n-space>
            <n-color-picker 
                v-model:value="customQRcodeColorRef"
                :show-alpha="false"
                :show-preview="true"
                :on-complete="handleColorChange"
            />
            <n-space justify="start">
                <span>打标二维码像素大小</span>
            </n-space>
            <n-input v-model:value="signPixel" type="text" placeholder="打标二维码像素大小" />
        </n-collapse-item>
        <n-collapse-item title="导出相关" name="Exporter">
            <n-space justify="start">
                <n-checkbox :checked="checkedAutoOpenExportRef" label="导出后自动打开文件夹" @update:checked="handleCheckedAutoOpenExportChange" />
            </n-space>
        </n-collapse-item>
    </n-collapse>
</template>

