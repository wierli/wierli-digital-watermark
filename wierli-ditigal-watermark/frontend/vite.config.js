import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'


// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  
  // 配置服务器和构建选项
  server: {
    fs: {
      // 允许从node_modules读取文件
      allow: ['..']
    }
  },
  build: {
    // 启用代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          // 将大型依赖单独打包
            vendor: ['vue', 'naive-ui', 'pinia'],
          // 可以根据需要添加更多分割
        },
      },
      // 配置处理psd模块的规则
      external: [],
      plugins: []
    },
    // 压缩选项
    minify: 'terser',
    terserOptions: {
      // 混淆配置
      compress: {
        drop_console: true, // 生产环境移除console
        drop_debugger: true, // 生产环境移除debugger
        pure_funcs: ['console.log', 'console.info', 'console.warn'], // 移除这些函数调用
      },
      // 代码混淆选项
      mangle: {
        keep_classnames: false, // 是否保留类名
        keep_fnames: false, // 是否保留函数名
        toplevel: true, // 混淆顶层变量和函数名
        safari10: true, // 兼容Safari 10
      },
      format: {
        comments: false, // 移除注释
        beautify: false, // 不美化输出
      }
    },
    // 构建目标
    target: 'modules',
    // 启用sourcemap（可选，生产环境通常禁用）
    sourcemap: false,
    // 启用CSS代码分割
    cssCodeSplit: true,
    // 开启brotli压缩
    brotliSize: true,
    // 控制chunk大小警告阈值（默认500kb）
    chunkSizeWarningLimit: 1000,
  }
})
