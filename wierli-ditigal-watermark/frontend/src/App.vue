<script setup>
import MakeSign from './components/MakeSign.vue'
import CopyRight from './components/CopyRight.vue'
import Exporter from './components/Exporter.vue'
import Preferences from './components/Preferences.vue'
import WaterMark from './components/WaterMark.vue'
import LayerParser from './components/LayerParser.vue'

import Banner from './components/Banner.vue'
import { darkTheme, NConfigProvider } from 'naive-ui'
import { ref } from 'vue'

// 主题配置
const themeOverrides = {
    common: {
      primaryColor: '#2080f0',
      primaryColorHover: '#2080f0'
    },
    Button: {
      textColor: '#2080f0'
    }
  }

// tab配置和状态管理
const activeTab = ref('MakeSign')
const tabs = ['MakeSign', 'Exporter', 'WaterMark', 'LayerParser', 'Preferences']

// 切换到上一个tab
function goToPrevTab() {
  const currentIndex = tabs.indexOf(activeTab.value)
  const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length
  activeTab.value = tabs[prevIndex]
}

// 切换到下一个tab
function goToNextTab() {
  const currentIndex = tabs.indexOf(activeTab.value)
  const nextIndex = (currentIndex + 1) % tabs.length
  activeTab.value = tabs[nextIndex]
}
</script>

<template>
  <n-config-provider  :theme-overrides="themeOverrides" :theme="darkTheme">
  <div class="content" style="background-color: #18181c;">
    <n-message-provider>
      <n-scrollbar trigger="hover" style="max-height: 700px">
        <Banner/>
        <n-card>
          <n-tabs v-model:value="activeTab" justify-content="start" type="line" animated placement="top">
            <template #prefix>
              <n-button text @click="goToPrevTab" style="cursor: pointer;">
                ◀️
              </n-button>
            </template>
            <n-tab-pane display-directive="show" name="MakeSign" tab="打标工具">
                <MakeSign/>
            </n-tab-pane>
            <n-tab-pane name="Exporter" tab="PSD解包">
                <Exporter/>
            </n-tab-pane>
            <n-tab-pane name="WaterMark" tab="水印添加">
                <WaterMark/>
            </n-tab-pane>
             <n-tab-pane name="LayerParser" tab="图层解析">
                <LayerParser/>
            </n-tab-pane>
            <n-tab-pane name="Preferences" tab="偏好设置">
                <Preferences/>
            </n-tab-pane>
            <template #suffix>
              <n-button text @click="goToNextTab" style="cursor: pointer;">
                ▶️
              </n-button>
            </template>
          </n-tabs>
        </n-card>
        <CopyRight/>
      </n-scrollbar>
    </n-message-provider>
  </div>
</n-config-provider>
</template>

<style>
/* .content {
  display: block;
  width: 90%;
  height: 60%;
  margin: auto;
  padding: 10% 0 0;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-origin: content-box;
} */
 body{
  background-color: #18181c;
  scrollbar-width: thin; /* 选项为 auto | thin | none */
 }

/* 保留滚动功能但隐藏滚动条 */
/* Chrome, Safari and Opera */
body::-webkit-scrollbar {
  display: none;
}
</style>
