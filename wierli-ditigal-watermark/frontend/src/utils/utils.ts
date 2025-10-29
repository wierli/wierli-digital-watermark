// src/utils/utils.js

/**
 * 工具函数集合
 */

// 读取 PSD 文件
import { readPsd, writePsd } from 'ag-psd';

// interface BufferLike {
//     buffer: ArrayBufferLike;
//     byteOffset: number;
//     byteLength: number;
// }
export function savePSD(uint8Array:ArrayBuffer,pngBase64Str:string,filePath:string): Promise<[ArrayBuffer, string]> {
    console.log("执行了savePSD")
    console.log("filePath:",filePath)
    console.log("pngBase64Str:",pngBase64Str)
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
                        reject(new Error("无法从图像获取像素数据"));
                        return;
                    }
                    // 读取 PSD 文件
                    console.log("开始读取PSD文件...");
                    const psd = readPsd(uint8Array, {
                        useImageData: true // 启用 ImageData
                    });
                    console.log("canvas.width:", canvas.width)
                    console.log("canvas.height:", canvas.height)
                    // 创建图层对象
                    const newLayer = {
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
                        reject(new Error("psd.children不存在！"));
                        psd.children = [];
                    }
                    psd.children.push(newLayer);
                    console.log("PSD文件读取完成:", psd);
                    
                    // 导出修改后的 PSD 文件
                    console.log("开始写入PSD文件...");
                    const buffer = writePsd(psd);
                    console.log("PSD文件写入完成");
                    
                    resolve([buffer, filePath]);
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = () => {
                reject(new Error("图片加载失败"));
            };
        });
    } catch (error) {
        console.error("处理PSD文件时出错:", error);
        throw error;
    }
}