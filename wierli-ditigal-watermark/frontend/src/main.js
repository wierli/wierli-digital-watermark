import {createApp} from 'vue'
import naive from 'naive-ui'
import App from './App.vue'
import { initConfig } from './utils/config'
import { LogPrint } from '../wailsjs/runtime/runtime'

const app = createApp(App)

app.use(naive)

// 初始化配置
initConfig()
LogPrint('应用配置初始化完成')

app.mount('#app')