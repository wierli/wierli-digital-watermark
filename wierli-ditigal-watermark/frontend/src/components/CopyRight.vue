<script setup>
import { BrowserOpenURL} from '../../wailsjs/runtime/runtime'


function openBilibiliLink() {
  BrowserOpenURL('https://space.bilibili.com/1823778')
}


</script>
<template>
  <main>
    <n-space vertical>
      <a href="#" @click.prevent="openBilibiliLink" style="text-align: center; display: block; margin-top: 10px; color: #00a1d6; text-decoration: none; cursor: pointer;">
        开发者：唯灵wierli
      </a>
      <span style="text-align: center; display: block;">
        beta v1.0.1
      </span>
    </n-space>
  </main>
</template>