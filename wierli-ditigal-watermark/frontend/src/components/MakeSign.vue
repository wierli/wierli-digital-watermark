<script setup>
import { reactive, watch, onMounted } from 'vue'
import { QRCodeGenerate } from '../../wailsjs/go/main/App'
import { useMessage } from 'naive-ui'
import { getAuthorQQ, setAuthorQQ, getRememberAuthorQQ, initConfig } from '../utils/config'


const message = useMessage()

const data = reactive({
  name: "",
  authorQQ: "",
  companyQQ: "",
  psdFilePath: ""
})

// 监听authorQQ变化，当记住选项开启时自动保存
watch(
  () => data.authorQQ,
  (newValue) => {
    if (getRememberAuthorQQ() && newValue) {
      setAuthorQQ(newValue)
    }
  }
)

// 组件挂载时初始化配置并加载保存的QQ号
onMounted(() => {
  initConfig()
  if (getRememberAuthorQQ()) {
    const savedQQ = getAuthorQQ()
    if (savedQQ) {
      data.authorQQ = savedQQ
    }
  }
})




function qrcodegenerate() {
  QRCodeGenerate(data.name,data.authorQQ,data.companyQQ).then(result => {
    // 尝试使用完整的配置对象
    message.info(result)
  })
}

</script>

<template>
  <main>
    <div class="result">👇 在下方输入打标信息 👇</div>
  
    <n-space vertical>
      <n-input placeholder="模板名称" v-model:value="data.name"/>
      <n-input placeholder="打标老师QQ" v-model:value="data.authorQQ"/>
      <n-input
      v-model:value="data.companyQQ"
      type="textarea"
      placeholder="粘贴商用老师的接龙QQ列表，每行一个QQ号"
      />
     
      <n-button type="tertiary" @click="qrcodegenerate" style="margin-top: 10px;">
        开始打标
      </n-button>
      
      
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
