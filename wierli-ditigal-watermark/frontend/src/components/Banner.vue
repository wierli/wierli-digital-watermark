<script setup>
import { ref, watch } from 'vue'
import { useMessage } from 'naive-ui'

const message = useMessage()
const data = ref({
  playStatus: false
})
const audioElement = ref(null)
const voicePath = ref('')
const playImg = new URL('../assets/images/play.png', import.meta.url).href
const pauseImg = new URL('../assets/images/pause.png', import.meta.url).href
voicePath.value = new URL('../assets/music/bgm.mp3', import.meta.url).href

watch(() => data.value.playStatus, (newStatus) => {
  message.success(`状态切换为: ${newStatus ? '播放' : '暂停'}`)
  if (newStatus) {
    audioElement.value.play().catch((error) => {
      console.error('播放失败:', error)
      message.error(`播放失败，${error.message}`)
    })
  } else {
    audioElement.value?.pause()
  }
})

</script>
<template>
 <!-- 背景图容器，用于定位按钮 -->
    <div style="position: relative; display: block; margin: auto; width: 100%;">
      <img src="../assets/images/background.jpg" alt="background" style="display: block; margin: auto; width: 100%;">
      <!-- 播放/暂停按钮 -->
       <audio :src="voicePath" ref="audioElement" id="audio"></audio>
    <audio ref="audioPlayer" ></audio>
      <img   
        :src="data.playStatus ? pauseImg : playImg" 
        alt="play" 
        @click="data.playStatus = !data.playStatus"
        style="
          position: absolute;
          bottom: 20px;
          right: 20px;
          width: 40px;
          height: 40px;
          cursor: pointer;
          opacity: 0.8;
          transition: opacity 0.3s ease;
        "
      />
    </div>
</template>