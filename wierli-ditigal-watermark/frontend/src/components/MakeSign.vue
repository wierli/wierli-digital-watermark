<script setup>
import { reactive, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { QRCodeGenerate,OpenFolder} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { initConfig, getRememberInfo, getCustomQRcodeColor, getConfig } from '../utils/config'
import { LogPrint } from '../../wailsjs/runtime/runtime'
import { useSignStore } from '../store/signStore'
//import { savePSD } from '../utils/utils'


const message = useMessage()

// 创建store实例
const signStore = useSignStore()

// 进度条控制变量
const showProgress = ref(false)

// 组件挂载时初始化配置并加载保存的参数
onMounted(() => {
  // 从config中获取已保存的配置
  const config = getConfig()
  if (config) {
    signStore.authorQQ = config.authorQQ || ''
    signStore.name = config.name || ''
    signStore.companyQQ = config.companyQQ || ''
    signStore.customQRcodeColor = config.customQRcodeColor || ''
    signStore.AutoOpenSign = config.AutoOpenSign || false
    signStore.AutoOpenExport = config.AutoOpenExport || false
  }
  
  // 监听store进度变化，可用于调试
  watch(() => signStore.processProgress, (newVal) => {
    LogPrint(`Progress updated: ${newVal}`)
  })

  // 监听 Go 发送的gotoSavePSD-Now事件
  // EventsOn('gotoSavePSD-Now', (uint8Array, signPixelArray,filePath) => {
  //   savePSD(uint8Array, signPixelArray).then(buffer,filePath => { 
  //     //把buffer传回到golang那边让后端保存文件
  //     EventsEmit("save-PSD-buffer",buffer,filePath)
  //   }).catch(error => {
  //     message.error('执行savePSD函数报错: ' + error.message)
  //   })
  // });
  
})

function qrcodegenerate() {
  // 显示进度条并重置进度
  showProgress.value = true
  signStore.resetProgress()
  
  // 从companyQQ分割出QQ号列表，计算总处理数量
  const qqList = signStore.companyQQ.trim().split('\n').filter(qq => qq.trim())
  if (qqList.length > 0) {
    signStore.setTotalProcesses(qqList.length)
  } else {
    // 如果没有QQ列表，设置一个默认值
    signStore.setTotalProcesses(10)
  }
  
  // 调用后端生成二维码函数
  QRCodeGenerate(signStore.name, signStore.authorQQ, signStore.companyQQ, signStore.customQRcodeColor).then(result => {
    // 模拟进度达到100%表示完成
    setTimeout(async () => {
      // 短暂延迟后隐藏进度条
      showProgress.value = false
      signStore.resetProgress()
      
      // 显示成功消息
      message.info("打标完成")
      
      // 检查是否需要自动打开文件夹
      console.log('是否自动打开文件夹:', signStore.AutoOpenSign)
      console.log('文件夹路径:', result)
      if (signStore.AutoOpenSign) {
        // 调用后端打开文件夹方法
        // 注意：这里result是文件夹路径
        console.log('正在调用OpenFolder方法')
        try {
          await OpenFolder(result)
          console.log('成功调用OpenFolder方法')
          message.success('已自动打开文件夹')
        } catch (error) {
          console.error('打开文件夹失败:', error)
          message.error('打开文件夹失败: ' + error.message)
        }
      } else {
        console.log('AutoOpenSign为false，不执行打开文件夹操作')
      }
    }, 500)
  }).catch(error => {
    // 隐藏进度条并重置进度
    showProgress.value = false
    signStore.resetProgress()
    
    // 显示错误消息
    message.error('生成二维码失败: ' + error.message)
  })
}

</script>

<template>
  <main>
    <div class="tips">👇 在下方输入打标信息 👇</div>
  
    <n-space vertical>
    
      <n-input placeholder="模板名称" v-model:value="signStore.name" clearable/>
      <n-input placeholder="打标老师QQ" v-model:value="signStore.authorQQ" clearable/>
      <n-input
      v-model:value="signStore.companyQQ"
      type="textarea"
      placeholder="粘贴商用老师的接龙QQ列表，每行一个QQ号"
      clearable
      />
     
      <n-button type="tertiary" @click="qrcodegenerate" style="margin-top: 10px;">
        开始打标
      </n-button>
        <n-progress
          v-if="showProgress"
          type="line"
          :percentage="signStore.progressPercentage"
          indicator-placement="inside"
          processing
          style="margin-top: 10px;"
        />
      
      
    </n-space>
  </main>
</template>

<style scoped>
.input-box {
  text-align: center;
}
.input {
  width: 200px;
  margin-right: 10px;
}
</style>