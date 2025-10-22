<script setup lang="ts">
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import { OpenFileDialog,ReadPSDFile } from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { OnFileDrop, OnFileDropOff } from '../../wailsjs/runtime/runtime'
//import { useSignStore } from '../store/signStore'
// @ts-ignore
import PSD from '@n.see/psd-parser';

//var PSD = require('psd');

// 注释掉PSD导入，避免CoffeeScript解析问题
// import PSD from 'psd'

//const signStore = useSignStore()

const message = useMessage()

const data = reactive({
  psdFilePath: ""
})
// 创建ref用于获取拖放区域元素
const refDrop = ref(null)
// 控制进度条显示
//const showProgress = ref(false)
const dataRef = ref();
const imageRef = ref();


function view(psd: PSD) {
    console.log("执行了view函数") 
    const data = psd.tree().export();
    const dataString = JSON.stringify(data, undefined, 2);
    if (dataRef.value) {
        dataRef.value.innerHTML = dataString;
    }
    const img = (psd.image as any).toPng();
    if (imageRef.value) {
        imageRef.value.appendChild(img);
    }

    console.log("psd data:", data);
}

const loadPSDAsUint8Array = async (filePath: string): Promise<Uint8Array> => {
  try {
    console.log('开始加载PSD文件:', filePath);
    
    // 验证文件路径
    if (!filePath || typeof filePath !== 'string') {
      throw new Error('无效的文件路径');
    }
    
    // 调用 Go 方法获取文件数据
    console.log('正在调用Go后端方法ReadPSDFile...');
    const result = await ReadPSDFile(filePath);
    
    // 验证返回结果
    if (!result) {
      throw new Error('Go后端返回空数据');
    }
    
    console.log('接收到Go后端返回的数据，类型:', typeof result);
    
    // 处理不同类型的返回结果
    let numberArray: number[];
    if (Array.isArray(result)) {
      numberArray = result;
      console.log('数据是数组类型，长度:', numberArray.length);
    } else if (result instanceof ArrayBuffer) {
      // 如果后端直接返回ArrayBuffer
      console.log('数据是ArrayBuffer类型，长度:', result.byteLength);
      numberArray = Array.from(new Uint8Array(result));
    } else {
      // 尝试转换为字符串然后解析
      try {
        const jsonStr = JSON.stringify(result);
        numberArray = JSON.parse(jsonStr);
        console.log('数据已转换为数组，长度:', numberArray.length);
      } catch (e) {
        throw new Error(`无法将返回数据转换为数组: ${e}`);
      }
    }
    
    // 显示前16个字节（PSD文件头应该包含特定标识）
    const headerBytes = numberArray.slice(0, 16);
    console.log('文件头字节:', headerBytes);
    
    // 验证是否为PSD文件（PSD文件头前4字节应该是'8BPS'的ASCII码）
    const isPSD = numberArray.length >= 4 && 
                 numberArray[0] === 0x38 && // '8'
                 numberArray[1] === 0x42 && // 'B'
                 numberArray[2] === 0x50 && // 'P'
                 numberArray[3] === 0x53;  // 'S'
    
    console.log('是否为PSD文件:', isPSD);
    
    // 使用正确的numberArray创建Uint8Array
    const uint8Array = new Uint8Array(numberArray);
    
    console.log('创建的Uint8Array:', {
      length: uint8Array.length,
      byteLength: uint8Array.byteLength,
      isUint8Array: uint8Array instanceof Uint8Array
    });
    
    return uint8Array;
    
  } catch (error) {
    console.error('加载PSD文件失败:', error);
    message.error(`读取PSD文件失败: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
}


// Vue生命周期钩子 - 组件挂载时
onMounted(() => {
  //refDrop.value.addEventListener("dragover", onDragOver, true);
  //refDrop.value.addEventListener("drop", onDrop, true);
  //refDrop.value;
  // 监听文件拖放事件
  OnFileDrop((x, y, paths) => {
    if (refDrop.value) {
      const bb = (refDrop.value as HTMLElement).getBoundingClientRect()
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
            // 注释掉PSD处理代码，避免CoffeeScript解析问题
            message.info('PSD文件已选择')
            //执行PSD文件解析操作
            console.log("filePath:", filePath)
            // 调用修改后的函数，现在返回Uint8Array
            loadPSDAsUint8Array(filePath).then((uint8Array) => {
              console.log('准备解析PSD文件，数据长度:', uint8Array.length);
              
              try {
                // 方法1: 尝试使用fromDroppedFile方法解析
                console.log('尝试方法1: fromDroppedFile');
                
                // 将Uint8Array转换为Blob，再转换为File对象，这样fromDroppedFile方法可能会正常工作
                const blob = new Blob([uint8Array], { type: 'image/vnd.adobe.photoshop' });
                const file = new File([blob], 'temp.psd', { type: 'image/vnd.adobe.photoshop' });
                console.log('创建的File对象:', file);
                
                PSD.fromDroppedFile(file).then((psd: PSD) => {
                  console.log('PSD文件解析成功 (fromDroppedFile)');
                  view(psd);
                }).catch((err: any) => {
                  console.error('PSD解析失败 (fromDroppedFile):', err);
                  
                  // 如果方法1失败，尝试方法2: 直接使用构造函数
                  console.log('尝试方法2: 直接使用构造函数');
                  try {
                    // 直接使用Uint8Array的buffer创建PSD实例
                    const psd = new PSD(uint8Array.buffer);
                    psd.parse();
                    console.log('PSD文件解析成功 (构造函数)');
                    view(psd);
                  } catch (constructorError) {
                    console.error('PSD解析失败 (构造函数):', constructorError);
                    message.error('PSD文件解析失败，请检查文件格式或库的兼容性');
                  }
                });
              } catch (e) {
                console.error('解析过程中发生错误:', e);
                message.error('处理PSD文件时发生错误');
              }
            }).catch(err => {
              console.error('加载PSD文件数据失败:', err);
              message.error('无法加载PSD文件数据');
            })
            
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


// Load from event, e.g. drag & drop
// 注释掉PSD处理函数，避免CoffeeScript解析问题
// function onDrop(evt) {
//   PSD.fromEvent(evt).then(function (psd) {
//     console.log(psd.tree().export());
//   }); 
// }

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
function handleFileSelect(event: any) {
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
     
        <div id="content">
            <div ref="imageRef" id="image"></div>
            <pre ref="dataRef" id="data"></pre>
        </div>
   
  
</template>
