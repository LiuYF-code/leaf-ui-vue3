<template>
	<div class="container">
		<h3>{{ data.title }}</h3>
	    <div class="detail-info">
	        <span>{{ data.typeName }}</span>
	        <span>发送人：{{ data.senderName }}</span>
	        <span>{{ data.sendTime }}</span>
	    </div>
	    <a-divider />
	    <div class="detail-content w-e-text-container">
			<div v-html="data.content" data-slate-editor></div>
		</div>
	</div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'

// 接口
import { getMyMessage } from '@/api/backend/_ls/systemManage/message'

// Store
import { useMessageStore } from '@/store/_ls/message'

// 路由
const route = useRoute()
const messageStore = useMessageStore()

// ID
const id = route.params.id

const data = ref({})

onMounted(() => {
	if (id != null) {
		loadData()
	}
})

const loadData = async () => {
	const resp = await getMyMessage(id)

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	data.value = resp.data || {}

	try {
		const countResp = await messageStore.confirmRead(id)

		if (!countResp?.success && countResp?.code !== '401') {
			message.error(countResp?.msg || '获取未读消息数量失败')
		}
	} catch (error) {
		console.error('同步未读消息数量失败', error)
	}
}
</script>

<style scoped>
.container {
    margin: 5px 5px 0;
    padding: 10px;
    background-color: #fff;
    border-radius: 5px;
}
</style>
