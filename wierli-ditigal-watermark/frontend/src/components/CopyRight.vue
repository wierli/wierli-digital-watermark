<script setup>
import { ref } from 'vue'
import { BrowserOpenURL} from '../../wailsjs/runtime/runtime'


const active = ref(false)
function openBilibiliLink() {
  BrowserOpenURL('https://space.bilibili.com/1823778')
}
function openGitee() {
  BrowserOpenURL('https://gitee.com/wierli/wierli-digital-watermark')
}
function openMITLink() {
  active.value = true
}


</script>
<template>
  <main>
    <n-space vertical>
      <a href="#" @click.prevent="openBilibiliLink" class="link" style="margin-top: 10px;">
        唯灵wierli
      </a>
      <a href="#" @click.prevent="openGitee" class="link">
        Gitee开源地址
      </a>
      <a @click="openMITLink" class="link">
        开源协议MIT 
      </a>
      <span class="version">
        beta v1.0.3
      </span>
    </n-space>
    <n-drawer v-model:show="active" width="100%" height="80%" placement="bottom" native-scrollbar="false" > 
    
    <n-drawer-content title="开源协议" closable id="drawer-content" >
    <n-scrollbar trigger="hover">
    <p>MIT License</p>

    <p>Copyright (c) 2025 @Wierli</p>

    <p>Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:</p>

    <p>The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.</p>

    <p>THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.</p>
</n-scrollbar>
    </n-drawer-content>
    
  </n-drawer>
  </main>
</template>
<style scoped>
    p {
        text-align: start;
    }
    .link{
      text-align: center;
      display: block;
      margin-top: 0px;
      color: #00a1d6;
      text-decoration: none;
      cursor: pointer;
    }
    .version{
      margin-top: 0px;
      text-align: center;
      display: block;
    }



</style>