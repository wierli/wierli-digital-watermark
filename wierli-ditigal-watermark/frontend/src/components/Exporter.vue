<script setup>
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import {Extractlayer, OpenFileDialog, OpenFolder} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { LogPrint, OnFileDrop, OnFileDropOff } from '../../wailsjs/runtime/runtime'
import { useSignStore } from '../store/signStore'
import  confetti  from 'canvas-confetti';

const signStore = useSignStore()
const loading = ref(false);

const message = useMessage()

const data = reactive({
  psdFilePath: ""
})
const shootConfetti = () => {
  confetti({
    particleCount: 150,
    spread: 180,
    origin: { y: 0.6 }
  });
};
// 创建ref用于获取拖放区域元素
const refDrop = ref(null)
// 控制进度条显示
const showProgress = ref(false)

// Vue生命周期钩子 - 组件挂载时
onMounted(() => {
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
})

// Vue生命周期钩子 - 组件卸载时
onUnmounted(() => {
  // 清理事件监听
  OnFileDropOff()
})


async function extractlayer() {
  if (loading.value) return;
  loading.value = true;
  // 检查是否有选择文件
  if (!data.psdFilePath) {
    message.error('请先选择PSD文件')
    return
  }
  
  // 开始提取，显示进度条
  showProgress.value = true
  // 初始化进度数据，设置总处理数量
  signStore.setTotalProcesses(100)
  
  // 调用提取图层函数
  let result
  try {
    result = await Extractlayer(data.psdFilePath)
    message.info("图层提取完成: " + result)
    shootConfetti()
    loading.value = false
    console.log('folderPath:', result)
  } catch (error) {
    message.error('提取图层失败: ' + error.message)
    console.error('提取图层错误:', error)
    loading.value = false
    result = null
  } finally {
    // 提取完成，隐藏进度条
    showProgress.value = false
    loading.value = false
    // 重置进度数据
    signStore.resetProgress()
  }
  
  // 如果提取成功且启用了自动打开功能，则打开文件夹
  if (result && signStore.AutoOpenExport) {
    console.log('正在调用OpenFolder方法，文件夹路径:', result)
    try {
      await OpenFolder(result)
      console.log('成功调用OpenFolder方法')
      message.success('已自动打开文件夹')
    } catch (error) {
      console.error('打开文件夹失败:', error)
      message.error('打开文件夹失败: ' + error.message)
    }
  } else if (!result) {
    console.log('提取失败，不执行打开文件夹操作')
  } else {
    console.log('AutoOpenExport为false，不执行打开文件夹操作')
  }
}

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
  name: 'Exporter'
})
</script>
<template>
  <main>
     <div class="tips">👇 按下方提示操作 👇</div>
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
       <n-button type="tertiary" @click="extractlayer" style="margin-top: 20px;" :disabled="loading">
         {{ loading ? '提取中...' : '提取图层' }}
      </n-button>
        <n-progress
          v-if="showProgress"
          type="line"
          :percentage="signStore.progressPercentage"
          indicator-placement="inside"
          processing
          style="margin-top: 10px;"
        />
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