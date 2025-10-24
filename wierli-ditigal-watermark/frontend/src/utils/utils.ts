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
export function savePSD(uint8Array:ArrayBuffer,signPixelArray:Uint8Array,filePath:string) { 

    // 读取 PSD 文件
    const psd = readPsd(uint8Array,
        {
            useImageData: true // 启用 ImageData
        });

    // 安全地处理 children 数组
    if (!psd.children) {
        psd.children = [];
    }

    // 添加新图层到 children 数组
    psd.children.push({
        name: 'Sign Layer', //防伪码图层
        imageData: {
            data: signPixelArray,
            width: 100,
            height: 100
        }
    });

    // 导出修改后的 PSD 文件
    const buffer = writePsd(psd);
    //const blob = new Blob([buffer], { type: 'application/octet-stream' });
    return [buffer,filePath]
}