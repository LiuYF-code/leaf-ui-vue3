<template>
	<a-card :title="title" :bordered="false" class="home-card">
		<template #extra>
			<a-button
				type="link"
				size="small"
				@click="handleRefreshMessage"
			>刷新</a-button>
		</template>
		<div
			ref="messageListRef"
			class="message-list"
			@scroll="handleMessageScroll"
		>
			<template v-if="messageList.length">
				<div
					v-for="item in messageList"
					:key="item.id"
					class="message-item"
					@click="handleMessageClick(item)"
				>
					<div class="message-item-header">
						<div class="message-item-title">
							<span class="title-text">{{ item.title }}</span>
						</div>
						<div class="message-item-right">
							<span class="message-time">{{ item.sendTime }}</span>
						</div>
					</div>
					<div class="message-sub">
						<span>发送人：{{ item.senderName }}</span>
						<span v-if="isRead(item)">已读</span>
					</div>
				</div>
				<div class="load-status">
					<a-spin v-if="messageLoading" size="small"/>
					<span v-else-if="messageHasMore">向下滚动加载更多</span>
					<span v-else>没有更多消息了</span>
				</div>
			</template>
			<a-empty v-else-if="!messageLoading" :description="'暂无' + title" />
			<div v-if="messageLoading && !messageList.length" class="initial-loading">
				<a-spin />
			</div>
		</div>
	</a-card>
</template>

<script setup>
import { ref, nextTick, defineProps, defineExpose } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

// 接口
import { getMyMessageList } from '@/api/backend/_ls/systemManage/message'

// Store
import { useMessageStore } from '@/store/_ls/message'

const router = useRouter()
const messageStore = useMessageStore()

const props = defineProps({
	title: {
		type: String,
		default: '公告',
	},
	type: {
		type: String,
		default: 'ANNOUNCEMENT',
	}
})

const messageLoading = ref(false)
const messageHasMore = ref(true)
const messageList = ref([])

const init = () => {
	loadMessageData()
}

const loadMessageData = async (refresh = false) => {
	if (messageLoading.value) return
	if (!refresh && !messageHasMore.value) return

	if (refresh) {
		messageList.value = []
		messageHasMore.value = true
	}

	messageLoading.value = true

	try {
		const lastId = messageList.value[messageList.value.length - 1]?.id || 0
		const resp = await getMyMessageList({
			type: props.type,
			lastId,
			pageSize: 10,
		})

		if (!resp.success) {
			if (resp.code !== '401') {
				message.error(resp.msg)
			}
			return
		}

		const data = resp.data || []
		messageList.value = refresh ? data : [...messageList.value, ...data]
		messageHasMore.value = data.length > 0

		// 数据渲染后检测是否需要继续加载
		messageLoading.value = false  // 先解锁
		await nextTick()
		checkNeedLoadMore()
	} finally {
		messageLoading.value = false
	}
}

// 滚动加载
const handleMessageScroll = (e) => {
	const target = e.target
	const isBottom =
		target.scrollHeight - target.scrollTop - target.clientHeight <= 30

	if (isBottom && !messageLoading.value && messageHasMore.value) {
		loadMessageData()
	}
}

// 检测容器是否未填满 若未填满且还有更多数据则继续加载
const messageListRef = ref()

const checkNeedLoadMore = () => {
	const el = messageListRef.value
	if (!el) return
	if (!messageHasMore.value) return

	// 未出现滚动条（内容高度 <= 容器高度），说明还没填满，继续加载
	if (el.scrollHeight <= el.clientHeight) {
		loadMessageData()
	}
}

// 刷新
const handleRefreshMessage = () => {
	loadMessageData(true)
}

const isRead = (item) => {
	return item.userReadCount > 0 || messageStore.readIds.includes(String(item.id))
}

// 点击消息跳转
const handleMessageClick = (item) => {
	router.push({
		path: `/backend/ls-redirect/backend/message/detail/${item.id}`,
	})
}

defineExpose({
	init,
})
</script>

<style scoped>
.message-list {
	padding: 5px 20px;
	height: 400px;
	overflow-y: auto;
	overflow-x: hidden;
	scrollbar-width: thin;
	scrollbar-color: transparent transparent;
}

.message-list:hover {
	scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.message-list::-webkit-scrollbar {
	width: 6px;
}

.message-list::-webkit-scrollbar-track {
	background: transparent;
}

.message-list::-webkit-scrollbar-thumb {
	background: transparent;
	border-radius: 3px;
	transition: background-color 0.2s;
}

.message-list:hover::-webkit-scrollbar-thumb {
	background: rgba(0, 0, 0, 0.2);
}

.message-item {
	padding: 14px 8px;
	border-bottom: 1px solid #f0f0f0;
	cursor: pointer;
	transition: background 0.2s;
}

.message-item:hover {
	background: #f7f9fc;
}

.message-item-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.message-time {
	flex-shrink: 0;
	color: #999;
	font-size: 11px;
}

.message-sub {
	display: flex;
	justify-content: space-between;
	margin-top: 8px;
	color: #999;
	font-size: 12px;
}

.load-status {
	padding: 16px;
	text-align: center;
	color: #999;
	font-size: 12px;
}

.initial-loading {
	display: flex;
	justify-content: center;
	padding: 30px;
}
</style>
