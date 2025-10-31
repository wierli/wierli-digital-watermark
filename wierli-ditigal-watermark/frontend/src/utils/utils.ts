// src/utils/utils.js

/**
 * 工具函数集合
 */

// 读取 PSD 文件
import { readPsd, writePsd } from 'ag-psd';
import { ReadPSDFile } from '../../wailsjs/go/main/App'
import { useSignStore } from '../store/signStore'
import { getConfig } from '../utils/config'

const embossedWatermarSquare = new URL('../assets/images/embossed-watermark-square.png', import.meta.url).href

// interface BufferLike {
//     buffer: ArrayBufferLike;
//     byteOffset: number;
//     byteLength: number;
// }
const readfile = async (filepath:string) => {
    const base64str = await ReadPSDFile(filepath);
    return new Promise((resolve, reject) => {
       resolve(base64str)
    })
}
/**
 * 将 URL 转换为 Base64 字符串
 * @param {string} url - 文件的 href 地址
 * @returns {Promise<string>} Base64 编码的字符串（不含前缀）
 */
async function urlToBase64(url) {
    try {
      // 1. 使用 fetch 获取资源
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
      }
  
      // 2. 将响应体转换为 Blob
      const blob = await response.blob();
  
      // 3. 使用 FileReader 读取 Blob 为 Data URL
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result;
          // Data URL 格式: "data:[<mediatype>];base64,<data>"
          // 我们只需要逗号后面的部分
          if(dataUrl== null || dataUrl == ""){
            reject(new Error('Data URL is null'));
          }
          const base64String = (dataUrl as string).split(',')[1];
          resolve(base64String);
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting URL to Base64:', error);
      throw error;
    }
  }
  
 

export function savePSD(uint8Array:ArrayBuffer,pngBase64Str:string,filePath:string): Promise<[ArrayBuffer, string]> {
    console.log("执行了savePSD")
    console.log("filePath:",filePath)
    console.log("pngBase64Str:",pngBase64Str)
    // 判断软件自带水印是否加载完成
    let watermarkIsLoaded = false;
    //判断自定义水印是否加载完成
    let customWatermarkIsLoaded = false;
     // 验证输入参数
     if (!uint8Array) {
        throw new Error("PSD数据不能为空");
    }
    
    if (!pngBase64Str) {
        throw new Error("签名像素数据不能为空");
    }
    try {
        // 处理base64编码的数据
        if (typeof uint8Array === 'string') {
            // 如果是base64字符串，需要解码
            console.log('检测到base64编码的数据，正在进行解码...');
            
            // 解码base64字符串
            const binaryString = atob(uint8Array);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            uint8Array = bytes;
            } else if (Array.isArray(uint8Array)) {
            // 原有的数组处理逻辑
            console.log('数据是数组类型，长度:', uint8Array.length);
            uint8Array = new Uint8Array(uint8Array);
            } else if ((uint8Array as any) instanceof ArrayBuffer) {
            // 如果后端直接返回ArrayBuffer
            console.log('数据是ArrayBuffer类型，长度:', (uint8Array as any).byteLength);
            uint8Array = new Uint8Array(uint8Array);
            } else {
            // 尝试转换为字符串然后解析
            try {
                const jsonStr = JSON.stringify(uint8Array);
                const numberArray = JSON.parse(jsonStr);
                console.log('数据已转换为数组，长度:', numberArray.length);
                uint8Array = new Uint8Array(numberArray);
            } catch (e) {
                throw new Error(`无法将返回数据转换为数组: ${e}`);
            }
        }
        // 修改异步处理逻辑，返回Promise以确保能正确获取data值
        return new Promise((resolve, reject) => {
       
        //判断是否添加软件自带的水印图片
        const psd = readPsd(uint8Array, {
            useImageData: true // 启用 ImageData
        });
       // 创建store实例
        
        const signStore = useSignStore()
        if(signStore.OrginWater){
            console.log("添加软件自带水印图片")
            const watermark = new Image();
            urlToBase64(embossedWatermarSquare).then(base64 => {
            //console.log('Base64:', base64);
            watermark.src = 'data:image/png;base64,'+base64;
            }).catch(err => {
            console.error('Conversion failed:', err);
            });

            watermark.onload = () => {
                console.log("软件自带水印图片加载完成")
                try {
                    const canvas1 = document.createElement('canvas');
                    const canvasctx1 = canvas1.getContext('2d');
                    canvas1.width = watermark.width;
                    canvas1.height = watermark.height;
                    let data1: Uint8ClampedArray | null = null; // 在适当的作用域内声明data1变量
                    if (canvasctx1) {
                        canvasctx1.drawImage(watermark, 0, 0);
                        // 获取像素数据
                        const imageData = canvasctx1.getImageData(0, 0, canvas1.width, canvas1.height);
                        data1 = imageData.data; // → Uint8ClampedArray (RGBA)
                        // 确保data存在再继续操作
                        if (!data1) {
                            canvasctx1.clearRect(0, 0, canvas1.width, canvas1.height); // 清除画布内容
                            canvas1.remove(); // 销毁画布
                            
                            return;
                        }
                            // 创建图层对象
                        const WatermarkLayer = {
                            name: 'Watermark Layer', //软件自带水印图层
                            left: 0,
                            top: 0,
                            right: canvas1.width,
                            bottom: canvas1.height,
                            opacity: 255,
                            visible: true,
                            blendingMode: 'normal',
                            imageData: 
                                {
                                    data: data1,
                                    width: canvas1.width,
                                    height: canvas1.height
                                }
                        };
                        // 保证 children 字段存在
                        if (!psd.children) {
                            canvasctx1.clearRect(0, 0, canvas1.width, canvas1.height); // 清除画布内容
                            canvas1.remove(); // 销毁画布
                            psd.children = [];
                        }
                        console.log("写入软件自带水印...");
                        psd.children.push(WatermarkLayer);
                        //psd.children.splice(-1,0,WatermarkLayer);
                        
                        
                        //const buffer = writePsd(psd);
                        console.log("软件自带水印写入完成");
                        watermarkIsLoaded = true;
                        canvasctx1.clearRect(0, 0, canvas1.width, canvas1.height); // 清除画布内容
                        canvas1.remove(); // 销毁画布
                        //resolve([buffer, filePath]);
                    } else {
                        console.error('软件自带水印_无法获取canvas上下文');
                        return;
                    }
                } catch (error) {
                    console.error('Error:', error);
                }
            }
        }else{
            console.log("不添加软件自带水印图片")
        }
        signStore.CustomWaterMark = getConfig('CustomWaterMark')
        if(signStore.CustomWaterMark != null || signStore.CustomWaterMark != ""){
            console.log("添加自定义水印图片")
            
            const CustomWatermark = new Image();
            readfile(signStore.CustomWaterMark).then(base64 => { 
                CustomWatermark.src = 'data:image/png;base64,'+base64;
            });
            // urlToBase64(signStore.CustomWaterMark).then(base64 => {
            // CustomWatermark.src = 'data:image/png;base64,'+base64;
            // }).catch(err => {
            // console.error('Conversion failed:', err);
            // });
            CustomWatermark.onload = () => {
                console.log("自定义水印图片加载完成")
                try {
                    const canvas2 = document.createElement('canvas');
                    const canvasctx2 = canvas2.getContext('2d');
                    canvas2.width = CustomWatermark.width;
                    canvas2.height = CustomWatermark.height;
                    let data2: Uint8ClampedArray | null = null; // 在适当的作用域内声明data1变量
                    if (canvasctx2) {
                        canvasctx2.drawImage(CustomWatermark, 0, 0);
                        // 获取像素数据
                        const imageData = canvasctx2.getImageData(0, 0, canvas2.width, canvas2.height);
                        data2 = imageData.data; // → Uint8ClampedArray (RGBA)
                        // 确保data存在再继续操作
                        if (!data2) {
                            canvasctx2.clearRect(0, 0, canvas2.width, canvas2.height); // 清除画布内容
                            canvas2.remove(); // 销毁画布
                            return;
                        }
                            // 创建图层对象
                        const CustomWaterMarkLayer = {
                            name: 'CustomWaterMark', //自定义水印图层
                            left: 0,
                            top: 0,
                            right: canvas2.width,
                            bottom: canvas2.height,
                            opacity: 255,
                            visible: true,
                            blendingMode: 'normal',
                            imageData: 
                                {
                                    data: data2,
                                    width: canvas2.width,
                                    height: canvas2.height
                                }
                        };
                        // 保证 children 字段存在
                        if (!psd.children) {
                            canvasctx2.clearRect(0, 0, canvas2.width, canvas2.height); // 清除画布内容
                            canvas2.remove(); // 销毁画布
                            psd.children = [];
                        }
                        console.log("写入自定义水印...");
                        psd.children.push(CustomWaterMarkLayer);
                        //psd.children.splice(-1,0,WatermarkLayer);
                        //const buffer = writePsd(psd);
                        console.log("自定义水印写入完成");
                        customWatermarkIsLoaded = true;
                        canvasctx2.clearRect(0, 0, canvas2.width, canvas2.height); // 清除画布内容
                        canvas2.remove(); // 销毁画布
                        //resolve([buffer, filePath]);
                    } else {
                        console.error('自定义水印_无法获取canvas上下文');
                        return;
                    }
                } catch (error) {
                    console.error('Error:', error);
                }
            }
        }else{
            console.log("不添加自定义水印图片")
        }
            //防伪码写入操作 - 开始
            const img = new Image();
            img.src = 'data:image/png;base64,'+pngBase64Str; // 或 URL
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const canvasctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    let data: Uint8ClampedArray | null = null; // 在适当的作用域内声明data变量
                    
                    if (canvasctx) {
                        canvasctx.drawImage(img, 0, 0);

                        // 获取像素数据
                        const imageData = canvasctx.getImageData(0, 0, canvas.width, canvas.height);
                        data = imageData.data; // → Uint8ClampedArray (RGBA)
                        // console.log('data:', data);
                        // // 检查第一个像素的颜色
                        // console.log('First pixel:');
                        // console.log('R:', data[0]);   // 红
                        // console.log('G:', data[1]);   // 绿
                        // console.log('B:', data[2]);   // 蓝
                        // console.log('A:', data[3]);   // 透明度
                    } else {
                        console.error('无法获取canvas上下文');
                        reject(new Error('无法获取canvas上下文'));
                        return;
                    }
                    
                    // 确保data存在再继续操作
                    if (!data) {
                        canvasctx.clearRect(0, 0, canvas.width, canvas.height); // 清除画布内容
                        canvas.remove(); // 销毁画布
                        reject(new Error("无法从图像获取像素数据"));
                        return;
                    }
                    // 读取 PSD 文件
                    console.log("开始读取PSD文件...");
                   
                    console.log("canvas.width:", canvas.width)
                    console.log("canvas.height:", canvas.height)
                    // 创建图层对象
                    const SignLayer = {
                        name: 'Sign Layer', //防伪码图层
                        left: 0,
                        top: 0,
                        right: canvas.width,
                        bottom: canvas.height,
                        opacity: 255,
                        visible: true,
                        blendingMode: 'normal',
                        imageData: 
                            {
                                data: data,
                                width: canvas.width,
                                height: canvas.height
                            }
                    };
                    // 保证 children 字段存在
                    if (!psd.children) {
                        canvasctx.clearRect(0, 0, canvas.width, canvas.height); // 清除画布内容
                        canvas.remove(); // 销毁画布
                        reject(new Error("psd.children不存在！"));
                        psd.children = [];
                    }
                    
                
                    if(!watermarkIsLoaded || !customWatermarkIsLoaded){
                        // 等待水印加载完成，最多等待1秒
                        let waitTime = 0;
                        const maxWaitTime = 1000*10; // 最多等待10秒
                        const checkInterval = 50; // 每50毫秒检查一次
                        
                        const checkWatermark = (psd, SignLayer, canvas, canvasctx, filePath, resolve) => {
                            if((watermarkIsLoaded && customWatermarkIsLoaded) || waitTime >= maxWaitTime) {
                                // 水印已加载完成或超时，继续执行后续操作
                                psd.children.push(SignLayer);
                                console.log("PSD文件读取完成:", psd);
                                // 导出修改后的 PSD 文件
                                console.log("开始写入PSD文件...");
                                const buffer = writePsd(psd);
                                console.log("PSD文件写入完成");
                                resolve([buffer, filePath]);
                                canvasctx.clearRect(0, 0, canvas.width, canvas.height); // 清除画布内容
                                canvas.remove(); // 销毁画布
                            } else {
                                // 继续等待
                                waitTime += checkInterval;
                                setTimeout(() => checkWatermark(psd, SignLayer, canvas, canvasctx, filePath, resolve), checkInterval);
                            }
                        };
                        
                        checkWatermark(psd, SignLayer, canvas, canvasctx, filePath, resolve);
                        return; // 提前返回，避免继续执行下面的代码
                    }
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = () => {
                reject(new Error("图片加载失败"));
            };
        });
        //防伪码写入操作 - 结束
    } catch (error) {
        console.error("处理PSD文件时出错:", error);
        throw error;
    }
}