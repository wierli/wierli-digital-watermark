<script setup>
import { reactive, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { QRCodeGenerate } from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { initConfig, getRememberInfo, getCustomQRcodeColor, getConfig } from '../utils/config'
import { LogPrint } from '../../wailsjs/runtime/runtime'
import { useSignStore } from '../store/signStore'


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
  }
  
  // 监听store进度变化，可用于调试
  watch(() => signStore.processProgress, (newVal) => {
    LogPrint(`Progress updated: ${newVal}`)
  })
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
    setTimeout(() => {
      // 短暂延迟后隐藏进度条
      showProgress.value = false
      signStore.resetProgress()
      
      // 显示成功消息
      message.info(result)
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
    <div class="result">👇 在下方输入打标信息 👇</div>
  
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
.result {
  height: 20px;
  line-height: 20px;
  margin: 1.5rem auto;
}
.input-box {
  text-align: center;
}
.input {
  width: 200px;
  margin-right: 10px;
}
</style>
