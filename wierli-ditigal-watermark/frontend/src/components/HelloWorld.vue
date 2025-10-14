<script setup>
import {reactive} from 'vue'
import {Greet, QRCodeGenerate} from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { BrowserOpenURL } from '../../wailsjs/runtime/runtime'
//import { ArchiveOutline as ArchiveIcon } from '@vicons/ionicons5'

const message = useMessage()

const data = reactive({
  name: "",
  authorQQ: "",
  resultText: "在下方输入打标信息 👇",
  companyQQ: ""
})

// function greet() {
//   Greet(data.name).then(result => {
//     // 尝试使用完整的配置对象
//     message.info(result)
//   })
// }
function qrcodegenerate() {
  QRCodeGenerate(data.name,data.authorQQ,data.companyQQ).then(result => {
    // 尝试使用完整的配置对象
    message.info(result)
  })
}

function openBilibiliLink() {
  BrowserOpenURL('https://space.bilibili.com/1823778')
}


</script>

<template>
  <main>
    <div class="result">{{ data.resultText }}</div>
  
    <n-space vertical>
      <n-input placeholder="模板名称" v-model:value="data.name"/>
      <n-input placeholder="打标老师QQ" v-model:value="data.authorQQ"/>
      <n-input
      v-model:value="data.companyQQ"
      type="textarea"
      placeholder="粘贴商用老师的接龙QQ列表，每行一个QQ号"
      />
      <n-button type="info" @click="qrcodegenerate" style="margin-top: 10px;">
        开始打标
      </n-button>
      
      <a href="#" @click.prevent="openBilibiliLink" style="text-align: center; display: block; margin-top: 10px; color: #00a1d6; text-decoration: none; cursor: pointer;">
        开发者：唯灵wierli
      </a>
      <span style="text-align: center; display: block; margin-top: 10px;">
        beta v1.0.0
      </span>
    </n-space>
  </main>
</template>

<style scoped>
.result {
  height: 20px;
  line-height: 20px;
  margin: 1.5rem auto;
}
.input-box {
  text-align: center;
}
.input {
  width: 200px;
  margin-right: 10px;
}
</style>
