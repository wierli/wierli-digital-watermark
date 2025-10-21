<script setup>
import { useMessage } from 'naive-ui'
import { ref, onMounted, watch } from 'vue'
import { setCustomQRcodeColor, getCustomQRcodeColor, setRememberInfo, getRememberInfo, setConfig } from '../utils/config'
import { useSignStore } from '../store/signStore'
import { LogPrint } from '../../wailsjs/runtime/runtime'

const checkedRef = ref(false)
//自定义二维码颜色
const customQRcodeColorRef = ref('')
const message = useMessage()
const signStore = useSignStore()

// 组件挂载时加载配置
onMounted(() => {
  checkedRef.value = getRememberInfo()
  // 同步store中的颜色到本地ref
  customQRcodeColorRef.value = signStore.customQRcodeColor || getCustomQRcodeColor()
})

// 监听颜色变化并更新store
const handleColorChange = async (newColor)=> {
  signStore.setCustomQRcodeColor(newColor)
  // 同时保存到配置中
  setCustomQRcodeColor(newColor)
}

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


</script>
<template>
    <n-collapse :default-expanded-names="['MakeSign', 'Exporter']">
        <n-collapse-item title="打标相关" name="MakeSign">
            <n-space justify="start">
                <n-checkbox :checked="checkedRef" label="记住打标信息" @update:checked="handleCheckedChange" />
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
        </n-collapse-item>
        <n-collapse-item title="导出相关" name="Exporter">
            <n-space justify="start">
                功能正在开发中...
            </n-space>
        </n-collapse-item>
    </n-collapse>
</template>

