<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { QRCodeGenerate,OpenFolder,OpenFileDialog} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { initConfig, getRememberInfo, getCustomQRcodeColor, getConfig,setConfig } from '../utils/config'
import { LogPrint,OnFileDrop,OnFileDropOff,EventsOn,EventsEmit,EventsOff } from '../../wailsjs/runtime/runtime'
import { useSignStore } from '../store/signStore'
import { savePSD } from '../utils/utils'
import  confetti  from 'canvas-confetti';


const data = reactive({
  psdFilePath: "",
})

const loading = ref(false);
const message = useMessage()
const shootConfetti = () => {
  confetti({
    particleCount: 150,
    spread: 180,
    origin: { y: 0.6 }
  });
};

// 创建store实例
const signStore = useSignStore()

// 进度条控制变量
const showProgress = ref(false)
// 定义异步处理函数
const handleSavePSD = async (uint8Array, signPixelArray, filePath) => {
      try {
        console.log("执行了gotoSavePSD-Now");
        const result = await savePSD(uint8Array, signPixelArray, filePath);
        console.log("savePSD 执行完毕");
    
        arrayBufferToBase64(result[0])
          .then(base64Str => {
            if(getConfig('XMPCopyRight')){
              EventsEmit("save-PSD-buffer", base64Str, result[1],true);
            }else{
              EventsEmit("save-PSD-buffer", base64Str, result[1],false);
            }
            
          })
          .catch(error => {
            console.error('Error:', error);
          });
      } catch (error) {
        console.error("savePSD 异常:", error);
      }
    };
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
    signStore.OrginWater = config.OrginWater || false
    signStore.CustomWaterMark = config.CustomWaterMark || false
  }
  
  // 监听store进度变化，可用于调试
  watch(() => signStore.processProgress, (newVal) => {
    LogPrint(`Progress updated: ${newVal}`)
  })
  watch(() => signStore.authorQQ, (newVal) => {
    if(getRememberInfo()){
      setConfig('authorQQ', newVal)
    }
  })
  watch(() => signStore.name, (newVal) => {
    if(getRememberInfo()){
      setConfig('name', newVal)
    }
  })
  watch(() => signStore.companyQQ, (newVal) => {
    if(getRememberInfo()){
      setConfig('companyQQ', newVal)
    }
  })

  // 在 EventsOn 中调用异步函数
  EventsOn('gotoSavePSD-Now', (uint8Array, signPixelArray, filePath) => {
    handleSavePSD(uint8Array, signPixelArray, filePath);
  });
    

  // 监听文件拖放事件
  OnFileDrop((x, y, paths) => {
    if (refDrop.value) {
      const bb = refDrop.value.getBoundingClientRect()
      // 检查拖放位置是否在指定区域内
      if (x >= bb.left && x <= bb.right && y >= bb.top && y <= bb.bottom) {
        console.log('文件拖放到指定区域:', paths)
        
        // 处理拖放的文件
        if (Array.isArray(paths) && paths.length > 0) {
          const filePath = paths[0]
          // 检查是否为PSD文件
          if (filePath.toLowerCase().endsWith('.psd')) {
            // 更新数据模型中的文件路径
            data.psdFilePath = filePath
            //message.success(`已成功接收文件: ${filePath}`)
          } else {
            message.error('请选择PSD文件')
          }
        }
      }
    }
  }, false) // 设置为false以手动处理拖放目标
});

const arrayBufferToBase64 = (arrayBuffer) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          // reader.result 是 data URL，形如 'data:application/octet-stream;base64,...'
          // 我们只需要提取 base64 部分
          const base64 = reader.result.split(',')[1]
          resolve(base64)
        }
        reader.onerror = reject
        // 将 ArrayBuffer 转换为 data URL
        reader.readAsDataURL(new Blob([arrayBuffer]))
      })
}


function qrcodegenerate() {
  if (loading.value) return;
  loading.value = true;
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
  QRCodeGenerate(signStore.name, signStore.authorQQ, signStore.companyQQ, signStore.customQRcodeColor,data.psdFilePath,parseInt(signStore.signPixel, 10)).then(result => {
    // 模拟进度达到100%表示完成
    setTimeout(async () => {
      // 短暂延迟后隐藏进度条
      showProgress.value = false
      signStore.resetProgress()
      loading.value = false
      // 显示成功消息
      message.info("打标完成")
      shootConfetti()
      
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
    loading.value = false
    signStore.resetProgress()
    
    // 显示错误消息
    message.error('生成二维码失败: ' + error.message)
  })
}
// Vue生命周期钩子 - 组件卸载时
onUnmounted(() => {
  // 清理事件监听
  OnFileDropOff()
  EventsOff('gotoSavePSD-Now')
})
// 打开系统文件选择对话框
async function openSystemFileDialog() {
  try {
    const filePath = await OpenFileDialog()
    if (filePath) {
      data.psdFilePath = filePath
      //message.success(`已选择文件: ${filePath}`)
    }
  } catch (error) {
    message.error('选择文件时发生错误')
    console.error('文件选择错误:', error)
  }
}

// 处理文件选择
function handleFileSelect(event) {
  if (event.target.files && event.target.files.length > 0) {
    const file = event.target.files[0]
    if (file.name.endsWith('.psd')) {
      data.psdFilePath = file.path
      message.success(`已选择文件: ${file.path} / ${file.name}`)
    } else {
      message.error('请选择PSD文件')
    }
    // 重置input值，允许再次选择同一个文件
    event.target.value = ''
  }
}
defineOptions({
  name: 'MakeSign'
})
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
      <div 
          ref="refDrop"
          class="drag-area CSSDropProperty"
          @click="openSystemFileDialog"
          
          style="
            border: 2px dashed #00a1d6;
            border-radius: 5px;
            padding: 20px;
            text-align: center;
            margin-top: 10px;
            cursor: pointer;
          "
        >
        <div v-if="!data.psdFilePath">
          拖拽PSD文件到这/点击选择文件
        </div>
        <div v-else style="text-align: left; word-break: break-all;">
          已选择: {{ data.psdFilePath }}
        </div>
      </div>
      <!-- 隐藏的文件输入框 -->
      <input 
        ref="fileInput"
        type="file"
        accept=".psd"
        @change="handleFileSelect"
        style="display: none;"
      />
      <n-button type="tertiary" @click="qrcodegenerate" style="margin-top: 10px;" :disabled="loading">
        {{ loading ? '打标中...' : '开始打标' }}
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