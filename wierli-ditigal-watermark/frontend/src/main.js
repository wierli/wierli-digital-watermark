import {createApp} from 'vue'
import naive from 'naive-ui'
import { createPinia } from 'pinia'
import 'vue3-perfect-scrollbar/style.css';
import App from './App.vue'
import { initConfig } from './utils/config'
import { LogPrint, EventsOn } from '../wailsjs/runtime/runtime';
import { useSignStore } from './store/signStore';

const app = createApp(App)
const pinia = createPinia()

app.use(naive)
app.use(pinia)

// 初始化配置
initConfig()


app.mount('#app')

// 获取store实例
const signStore = useSignStore();

EventsOn('loopIteration', (data) => {
  LogPrint(`Received loop iteration: ${data}`);
  // 更新进度数据到store
  signStore.setProcessProgress(data);
});

EventsOn('setTotalProcesses', (total) => {
  LogPrint(`Received total processes: ${total}`);
  // 设置总处理数量
  signStore.setTotalProcesses(total);
});

EventsOn('resetProgress', () => {
  LogPrint('Received reset progress event');
  // 重置进度数据
  signStore.resetProgress();
});