<template>
	<LSWangEditor
		v-model:value="value"
		@upload="handleUpload"
	/>
</template>

<script setup>
import { ref } from 'vue'

// 接口
import { upload } from '@/api/backend/_ls/common'

// 组件
import LSWangEditor from '@/components/_ls/common/LSWangEditor.vue'

const value = ref('<p>欢迎使用富文本编辑器！</p>')

// 上传文件
const handleUpload = async (file, insertFn) => {
	const res = await upload({
		file: file
	})
	insertFn(res.data)
}
</script>
