<script setup lang="ts">
import MakeSign from './components/MakeSign.vue'
import CopyRight from './components/CopyRight.vue'
import Exporter from './components/Exporter.vue'
import Preferences from './components/Preferences.vue'
import WaterMark from './components/WaterMark.vue'
import LayerParser from './components/LayerParser.vue'

import Banner from './components/Banner.vue'
import { darkTheme, NConfigProvider } from 'naive-ui'
import type { TabsInst } from 'naive-ui'
import { nextTick,ref } from 'vue'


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


const tabsInstRef = ref<TabsInst | null>(null)

const valueRef = ref('MakeSign')

// function handleClick() {
//   valueRef.value = 'MakeSign'
//   nextTick(() => tabsInstRef.value?.syncBarPosition())
// }

const value = valueRef

// tab配置和状态管理
//const activeTab = ref('MakeSign')
const tabs = ['MakeSign', 'WaterMark','LayerParser','Exporter', 'Preferences']

// 切换到上一个tab
function goToPrevTab() {
  const currentIndex = tabs.indexOf(valueRef.value)
  const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length
  valueRef.value = tabs[prevIndex]
  nextTick(() => tabsInstRef.value?.syncBarPosition())
}

// 切换到下一个tab
function goToNextTab() {
  const currentIndex = tabs.indexOf(valueRef.value)
  const nextIndex = (currentIndex + 1) % tabs.length
  valueRef.value = tabs[nextIndex]
  nextTick(() => tabsInstRef.value?.syncBarPosition())
}

</script>

<template>
  <n-config-provider  :theme-overrides="themeOverrides" :theme="darkTheme">
    <div class="content" style="background-color: #18181c;">
      <n-message-provider>
        <n-scrollbar trigger="hover" style="max-height: 700px">
          <Banner/>
          <n-card>
            <n-tabs default-value="MakeSign" justify-content="start" type="line" placement="top" ref="tabsInstRef" v-model:value="value" animate-in-view="fade-in-left" animated>
              <template #prefix>
                  <span class="clickable" @click="goToPrevTab">⬅️</span>
              </template>
              <n-tab-pane name="MakeSign" tab="打标工具">
                <keep-alive>
                  <MakeSign/>
                </keep-alive>
              </n-tab-pane>
              <n-tab-pane name="WaterMark" tab="水印添加">
                <keep-alive>
                  <WaterMark/>
                </keep-alive>
              </n-tab-pane>
              <n-tab-pane name="LayerParser" tab="图层解析">
                <keep-alive>
                  <LayerParser/>
                </keep-alive>
              </n-tab-pane>
              <n-tab-pane name="Exporter" tab="PSD解包">
                <keep-alive>
                  <Exporter/>
                </keep-alive>  
              </n-tab-pane>
              <n-tab-pane name="Preferences" tab="偏好设置">
                <keep-alive>
                  <Preferences/>
                </keep-alive>
              </n-tab-pane>
              <template #suffix>
                  <span class="clickable" @click="goToNextTab">➡️</span>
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
  .clickable:hover {
    cursor: pointer; /* 鼠标变成手指 */
  }
  body{
    background-color: #18181c;
    scrollbar-width: thin; /* 选项为 auto | thin | none */
    overflow: auto; /* 保持可滚动 */
  }

  /* 隐藏滚动条但可滚动 */
  html {
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE 和 Edge */
  }

  html::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Edge */
  }

</style>