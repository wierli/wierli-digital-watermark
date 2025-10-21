<script setup>
import MakeSign from './components/MakeSign.vue'
import CopyRight from './components/CopyRight.vue'
import Exporter from './components/Exporter.vue'
import Preferences from './components/Preferences.vue'
import Banner from './components/Banner.vue'
import { darkTheme, NConfigProvider } from 'naive-ui'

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
</script>

<template>
  <n-config-provider  :theme-overrides="themeOverrides" :theme="darkTheme">
  <div class="content" style="background-color: #18181c;">
    <n-message-provider>
        <Banner/>
        <n-card>
          <n-tabs  default-value="MakeSign" justify-content="space-evenly" type="line" animated>
            <n-tab-pane display-directive="show" name="MakeSign" tab="批量打标">
                <MakeSign/>
              
            </n-tab-pane>
            <n-tab-pane name="Exporter" tab="导出图层">
          
                <Exporter/>
              
            </n-tab-pane>
            <n-tab-pane name="jay chou" tab="偏好设置">
           
                <Preferences/>
            
            </n-tab-pane>
          </n-tabs>
        </n-card>
        <CopyRight/>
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
 }
</style>
