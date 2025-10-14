<script setup>
import HelloWorld from './components/HelloWorld.vue'

</script>

<template>
  <div class="content">
    <n-message-provider>
      <HelloWorld/>
    </n-message-provider>
  </div>

</template>

<style>
.content {
  display: block;
  width: 90%;
  height: 60%;
  margin: auto;
  padding: 10% 0 0;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-origin: content-box;
}
</style>
