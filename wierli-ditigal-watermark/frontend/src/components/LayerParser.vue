<script setup lang="ts">
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import { OpenFileDialog,ReadPSDFile } from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { OnFileDrop, OnFileDropOff } from '../../wailsjs/runtime/runtime'
import  confetti  from 'canvas-confetti';

// @ts-ignore
import PSD from '@n.see/psd-parser';

const shootConfetti = () => {
  confetti({
    particleCount: 150,
    spread: 180,
    origin: { y: 0.6 }
  });
};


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

//psd模式中英对照
const psd_blending_modes = {
    "modes": {
      "normal": "正常",
      "dissolve": "溶解",
      "darken": "变暗",
      "multiply": "正片叠底",
      "color_burn": "颜色加深",
      "linear_burn": "线性加深",
      "darker_color": "深色",
      "lighten": "变亮",
      "screen": "滤色",
      "color_dodge": "颜色减淡",
      "linear_dodge(add)": "线性减淡(添加)",
      "lighter_color": "浅色",
      "overlay": "叠加",
      "soft_light": "柔光",
      "hard_light": "强光",
      "vivid_light": "亮光",
      "linear_light": "线性光",
      "pin_light": "点光",
      "hard_mix": "实色混合",
      "difference": "差值",
      "exclusion": "排除",
      "subtract": "减去",
      "divide": "划分",
      "hue": "色相",
      "saturation": "饱和度",
      "color": "颜色",
      "luminosity": "明度",
      "behind": "背后",
      "clear": "清除"
    }
}

function view(psd: PSD) {
    console.log("执行了view函数") 
    const data = psd.tree().export();
    const str_data = {
      "宽度": data.document.width,
      "高度": data.document.height,
      "图层数量": data.children.length,
      "图层": [
        data.children.map(child => {
              return {
                  "名称": child.name,
                  "类型": child.type === 'layer' ? '图层' : child.type === 'group' ? '组' : '未知',
                  "混合模式": psd_blending_modes.modes[child.blendingMode] || child.blendingMode
              }
          })
      ]
    }
    const dataString = JSON.stringify(data, undefined, 2);
    const str_data_json = JSON.stringify(str_data, undefined, 2);
    if (dataRef.value) {
        dataRef.value.innerHTML = "<p>" + str_data_json + "</p>";
    }
    const img = (psd.image as any).toPng();
    if (imageRef.value) {
        img.width = 280
        img.height = 280
        imageRef.value.innerHTML = "";
        imageRef.value.appendChild(img);
    }

    console.log("psd data:", data);
    console.log("str_data:", str_data);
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
    
    // 处理base64编码的数据
    let uint8Array: Uint8Array;
    if (typeof result === 'string') {
      // 如果是base64字符串，需要解码
      console.log('检测到base64编码的数据，正在进行解码...');
      
      // 解码base64字符串
      const binaryString = atob(result);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      uint8Array = bytes;
    } else if (Array.isArray(result)) {
      // 原有的数组处理逻辑
      console.log('数据是数组类型，长度:', result.length);
      uint8Array = new Uint8Array(result);
    } else if ((result as any) instanceof ArrayBuffer) {
      // 如果后端直接返回ArrayBuffer
      console.log('数据是ArrayBuffer类型，长度:', (result as any).byteLength);
      uint8Array = new Uint8Array(result);
    } else {
      // 尝试转换为字符串然后解析
      try {
        const jsonStr = JSON.stringify(result);
        const numberArray = JSON.parse(jsonStr);
        console.log('数据已转换为数组，长度:', numberArray.length);
        uint8Array = new Uint8Array(numberArray);
      } catch (e) {
        throw new Error(`无法将返回数据转换为数组: ${e}`);
      }
    }
    
    // 显示前16个字节（PSD文件头应该包含特定标识）
    const headerBytes = Array.from(uint8Array.slice(0, 16));
    console.log('文件头字节:', headerBytes);
    
    // 验证是否为PSD文件（PSD文件头前4字节应该是'8BPS'的ASCII码）
    const isPSD = uint8Array.length >= 4 && 
                 uint8Array[0] === 0x38 && // '8'
                 uint8Array[1] === 0x42 && // 'B'
                 uint8Array[2] === 0x50 && // 'P'
                 uint8Array[3] === 0x53;  // 'S'
    
    console.log('是否为PSD文件:', isPSD);
    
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

async function lunch(filePath :any) {
    // 入参基础校验
    if (!filePath) {
        console.warn('无效的文件路径');
        message.error('无效的文件路径');
        return;
    }

    try {
        const uint8Array = await loadPSDAsUint8Array(filePath);
        
        console.log(`准备解析PSD文件，数据长度: ${uint8Array.length}`);
       
        
        // 使用PSD库解析并显示
        try {
            const blob = new Blob([uint8Array], { type: 'image/vnd.adobe.photoshop' });
            const file = new File([blob], 'temp.psd', { type: 'image/vnd.adobe.photoshop' });

            const psdView = await PSD.fromDroppedFile(file);
            console.log('PSD文件解析成功 (fromDroppedFile)');
            view(psdView);
            shootConfetti()
            return;

        } catch (dropErr) {
            console.warn('PSD解析失败 (fromDroppedFile):', dropErr);

            // 方法2: 回退至构造函数方式
            try {
                const psdView = new PSD(uint8Array.buffer);
                psdView.parse();
                console.log('PSD文件解析成功 (构造函数)');
                view(psdView);
                shootConfetti()
                return;

            } catch (constructorError) {
                console.error('PSD解析失败 (构造函数):', constructorError);
                message.error('PSD文件解析失败，请检查文件格式或库的兼容性');
            }
        }

    } catch (loadErr) {
        console.error('加载PSD文件数据失败:', loadErr);
        message.error('无法加载PSD文件数据');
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
            lunch(filePath)
            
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
      lunch(filePath)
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
defineOptions({
  name: 'LayerParser'
})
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
            <div ref="imageRef" id="image" width="100%" style="margin-top: 20px;"></div>
            <pre ref="dataRef" id="data" style="text-align: left;"></pre>
        </div>
   
  
</template>
