<script setup lang="ts">
import { ref, watch, onMounted,onUnmounted,reactive } from 'vue'
import { useMessage } from 'naive-ui'
import { OpenWaterMarkFileDialog} from '../../wailsjs/go/main/App'
import { LogPrint,OnFileDrop,OnFileDropOff,EventsOn,EventsEmit,EventsOff } from '../../wailsjs/runtime/runtime'
import { useSignStore } from '../store/signStore'
import { getConfig, setConfig } from '../utils/config'
const signStore = useSignStore()
const data = reactive({
  WaterMarkFilePath: '',
})
const message = useMessage()
const refDrop = ref<HTMLDivElement | null>(null)
// 打开系统文件选择对话框
async function openSystemFileDialog() {
  try {
    const filePath = await OpenWaterMarkFileDialog()
    if (filePath) {
      data.WaterMarkFilePath = filePath
      signStore.CustomWaterMark = data.WaterMarkFilePath
      setConfig('CustomWaterMark',data.WaterMarkFilePath)
      message.success(`已选择文件: ${filePath}`)
    }
  } catch (error) {
    message.error('选择文件时发生错误')
    console.error('文件选择错误:', error)
  }
}


// 组件挂载时初始化配置并加载保存的参数
onMounted(() => {
  if(signStore.CustomWaterMark != '' || signStore.CustomWaterMark != null){
    //data.WaterMarkFilePath = signStore.CustomWaterMark
    data.WaterMarkFilePath = getConfig('CustomWaterMark')
  }
  // 监听文件拖放事件
  OnFileDrop((x, y, paths) => {
      if (refDrop.value) {
        const bb = refDrop.value.getBoundingClientRect()
        const solveImage = () => { 
            data.WaterMarkFilePath = paths[0]
            signStore.CustomWaterMark = data.WaterMarkFilePath
            setConfig('CustomWaterMark',data.WaterMarkFilePath)
            message.success(`已选择文件: ${data.WaterMarkFilePath}`)
        }
        // 检查拖放位置是否在指定区域内
        if (x >= bb.left && x <= bb.right && y >= bb.top && y <= bb.bottom) {
          console.log('文件拖放到指定区域:', paths)
          
          // 处理拖放的文件
          if (Array.isArray(paths) && paths.length > 0) {
            const filePath = paths[0]
            // 检查是否为png文件
            if (filePath.toLowerCase().endsWith('.png')) {
              solveImage()
            } else if (filePath.toLowerCase().endsWith('.jpg')) {
              solveImage()
            } else if (filePath.toLowerCase().endsWith('.jpeg')) {
              solveImage()
            }else{
              message.error('请选择JPG/JPEG/PNG格式的图片')
            }
          }
        }
      }
    }, false) // 设置为false以手动处理拖放目标
});
// Vue生命周期钩子 - 组件卸载时
onUnmounted(() => {
  // 清理事件监听
  OnFileDropOff()
})
defineOptions({
  name: 'WaterMark'
})
</script>
<template>
    <div class="tips">👇 按下方提示操作 👇</div>
    <p style="text-align: center;">添加的普通水印图片(可见的)</p>
    <p style="text-align: center;">尺寸需要足以覆盖整个PSD文件的画布</p>
    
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
      <div v-if="!data.WaterMarkFilePath">
        拖拽普通水印文件到这/点击选择文件
      </div>
      <div v-else style="text-align: left; word-break: break-all;">
        已选择: {{ data.WaterMarkFilePath }}
      </div>
    </div>
    <!-- 隐藏的文件输入框 -->
    <input 
      ref="fileInput"
      type="file"
      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
      style="display: none;"
    />
</template>