<script setup>
import { useMessage } from 'naive-ui'
import { ref, onMounted } from 'vue'
import { setRememberAuthorQQ, getRememberAuthorQQ } from '../utils/config'

const checkedRef = ref(false)
const message = useMessage()

// 组件挂载时加载配置
onMounted(() => {
  checkedRef.value = getRememberAuthorQQ()
})

// 处理复选框状态变化
const handleCheckedChange = (checked) => {
  checkedRef.value = checked
  setRememberAuthorQQ(checked)
  message.success('设置已保存')
}

</script>
<template>
    <n-collapse :default-expanded-names="['MakeSign', 'Exporter']">
        <n-collapse-item title="打标相关" name="MakeSign">
            <n-space justify="start">
                <n-checkbox :checked="checkedRef" label="记住打标老师QQ" @update:checked="handleCheckedChange" />
            </n-space>
        </n-collapse-item>
        <n-collapse-item title="导出相关" name="Exporter">
            <n-space justify="start">
                功能正在开发中...
            </n-space>
        </n-collapse-item>
    </n-collapse>
</template>

