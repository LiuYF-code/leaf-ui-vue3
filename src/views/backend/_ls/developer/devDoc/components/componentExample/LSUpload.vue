<template>
	<LSUpload
		v-model:urlList="fileList"
		:multiple="true"
		uploadText="上传附件"
		@upload="handleUpload"
	/>
</template>

<script setup>
import { ref } from 'vue'

// 接口
import { upload } from '@/api/backend/_ls/common'

// 组件
import LSUpload from '@/components/_ls/common/LSUpload.vue'

// 配置值list
const fileList = ref([])

// 上传文件
const handleUpload = async (options) => {
	const { file, onSuccess, onError, onProgress } = options
	const resp = await upload({
		isOldName: false,
		file: file,
	})

	if (resp.success) {
		onSuccess(resp.data)
	} else {
		onError(new Error(resp.msg))
	}
}
</script>
