<script setup>
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import {Extractlayer, QRCodeGenerate, OpenFileDialog} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { BrowserOpenURL, OnFileDrop, OnFileDropOff } from '../../wailsjs/runtime/runtime'
//import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'


const message = useMessage()

const data = reactive({
  name: "",
  authorQQ: "",
  companyQQ: "",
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


function qrcodegenerate() {
  QRCodeGenerate(data.name,data.authorQQ,data.companyQQ).then(result => {
    // 尝试使用完整的配置对象
    message.info(result)
  })
}

function openBilibiliLink() {
  BrowserOpenURL('https://space.bilibili.com/1823778')
}


</script>

<template>
  <main>
    <div class="result">在下方输入打标信息 👇</div>
  
    <n-space vertical>
      <n-input placeholder="模板名称" v-model:value="data.name"/>
      <n-input placeholder="打标老师QQ" v-model:value="data.authorQQ"/>
      <n-input
      v-model:value="data.companyQQ"
      type="textarea"
      placeholder="粘贴商用老师的接龙QQ列表，每行一个QQ号"
      />
     
      <n-button type="info" @click="qrcodegenerate" style="margin-top: 10px;">
        开始打标
      </n-button>
       <div class="result">在下方拖拽PSD文件或点击选择文件 👇</div>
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
          拖拽PSD文件到此处，或点击选择文件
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
       <n-button type="info" @click="extractlayer" style="margin-top: 10px;">
        提取图层
      </n-button>
      
      <a href="#" @click.prevent="openBilibiliLink" style="text-align: center; display: block; margin-top: 10px; color: #00a1d6; text-decoration: none; cursor: pointer;">
        开发者：唯灵wierli
      </a>
      <span style="text-align: center; display: block; margin-top: 10px;">
        beta v1.0.0
      </span>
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
