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
export function savePSD(uint8Array:ArrayBuffer,signPixelArray:Uint8Array,filePath:string): [ArrayBuffer, string] {
    console.log("执行了savePSD")
    console.log("filePath:",filePath)
    console.log("signPixelArray:",signPixelArray)
     // 验证输入参数
     if (!uint8Array) {
        throw new Error("PSD数据不能为空");
    }
    
    if (!signPixelArray) {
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
        // 读取 PSD 文件
        console.log("开始读取PSD文件...");
        const psd = readPsd(uint8Array, {
            useImageData: true // 启用 ImageData
        });
       
        
        // 安全地处理 children 数组
        if (!psd.children) {
            psd.children = [];
        }
        
        // 确保signPixelArray是正确的RGBA格式 (4 channels * width * height)
        console.log("签名像素数据长度:", signPixelArray.length);
        
        // 检查并处理像素数据格式
        let pixelData = signPixelArray;
        // 如果数据长度是65536，说明是灰度图数据（256*256），需要转换为RGBA
        if (signPixelArray.length === 65536) {
            console.log("检测到灰度图像数据，正在转换为RGBA格式...");
            const rgbaData = new Uint8Array(256 * 256 * 4);
            for (let i = 0; i < signPixelArray.length; i++) {
                // RGBA格式：R=G=B=灰度值，A=255(不透明)
                rgbaData[i * 4] = signPixelArray[i];     // R
                rgbaData[i * 4 + 1] = signPixelArray[i]; // G
                rgbaData[i * 4 + 2] = signPixelArray[i]; // B
                rgbaData[i * 4 + 3] = 255;               // A
            }
            pixelData = rgbaData;
            console.log("转换后的RGBA数据长度:", pixelData.length);
            console.log("转换后的RGBA数据前10个元素:", pixelData.slice(0, 10));
        }
        
        // 验证pixelData是否有效
        if (!pixelData || pixelData.length === 0) {
            throw new Error("像素数据为空或无效");
        }
        
        // 使用正确的构造函数创建Uint8ClampedArray
        let clampedPixelData: Uint8ClampedArray;
        try {
            clampedPixelData = new Uint8ClampedArray(pixelData);
            console.log("创建的Uint8ClampedArray长度:", clampedPixelData.length);
            console.log("创建的Uint8ClampedArray前10个元素:", clampedPixelData.slice(0, 10));
        } catch (e) {
            console.error("创建Uint8ClampedArray失败:", e);
            // 如果创建失败，使用原始数据
            clampedPixelData = new Uint8ClampedArray(pixelData.length);
            clampedPixelData.set(pixelData);
            console.log("通过set方法创建的Uint8ClampedArray长度:", clampedPixelData.length);
        }

      // 创建图层对象
      const newLayer = {
        name: 'Sign Layer', //防伪码图层
        left: 0,
        top: 0,
        right: 256,
        bottom: 256,
        width: 256,
        height: 256,
        opacity: 255,
        visible: true,
        blendingMode: 'normal',
        imageData: 
            {
                data: rgbaData,
                width: 256,
                height: 256
            }
    };
    
    // 添加新图层到 children 数组
    psd.children.push(newLayer);
    console.log("PSD文件读取完成:", psd);
       
        // 导出修改后的 PSD 文件
        console.log("开始写入PSD文件...");
        const buffer = writePsd(psd);
        console.log("PSD文件写入完成");
        
        //const blob = new Blob([buffer], { type: 'application/octet-stream' });
        return [buffer,filePath]
    } catch (error) {
        console.error("处理PSD文件时出错:", error);
        throw error;
    }
}