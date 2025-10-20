<script setup>
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import {Extractlayer, OpenFileDialog} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { OnFileDrop, OnFileDropOff } from '../../wailsjs/runtime/runtime'

const message = useMessage()

const data = reactive({
  psdFilePath: ""
})
// 创建ref用于获取拖放区域元素
const refDrop = ref(null)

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
            message.success(`已成功接收文件: ${filePath}`)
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
  // 检查是否有选择文件
  if (!data.psdFilePath) {
    message.error('请先选择PSD文件')
    return
  }
  
  // 调用提取图层函数
  try {
    const result = await Extractlayer(data.psdFilePath)
    message.info(result)
  } catch (error) {
    message.error('提取图层失败')
    console.error('提取图层错误:', error)
  }
}




// 打开系统文件选择对话框
async function openSystemFileDialog() {
  try {
    const filePath = await OpenFileDialog()
    if (filePath) {
      data.psdFilePath = filePath
      message.success(`已选择文件: ${filePath}`)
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

</script>
<template>
  <main>
     <div class="result">👇 按下方提示操作 👇</div>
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
       <n-button type="tertiary" @click="extractlayer" style="margin-top: 20px;">
        提取图层
      </n-button>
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