<template>
	<a-card title="更新日志" :bordered="false">
		<template #extra>
			<a-button
				type="link"
				size="small"
				@click="handleViewMoreLog"
				>更多</a-button
			>
		</template>
		<div class="update-log-list"">
			<a-timeline v-if="logList.length" class="log-timeline">
				<a-timeline-item
					v-for="item in logList"
					:key="item.id"
					:color="getLogColor(item.type)"
				>
					<div class="log-item" @click="handleLogClick(item)">
						<div class="log-item-title">
							{{ item.version }} {{ getLogTypeName(item.type) }}
						</div>
						<div class="log-item-desc">{{ item.content }}</div>
						<div class="log-item-time">{{ item.releaseDate }}</div>
					</div>
				</a-timeline-item>
			</a-timeline>
			<a-empty v-else description="暂无更新日志" />
		</div>
	</a-card>
	<a-modal
		v-model:open="logDetailOpen"
		title="更新日志详情"
		:footer="null"
		width="640px"
	>
		<div v-if="selectedLog" class="log-detail">
			<div class="log-detail-header">
				<span class="log-detail-version">
					{{ selectedLog.version }} {{ getLogTypeName(selectedLog.type) }}
				</span>
				<span class="log-detail-time">{{ selectedLog.releaseDate }}</span>
			</div>
			<div class="log-detail-content">{{ selectedLog.content || '暂无内容' }}</div>
		</div>
	</a-modal>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 接口
import { getPage as getLogPage } from '@/api/backend/_ls/systemManage/updateLog'

const router = useRouter()

// 更新日志
const logList = ref([])
const logDetailOpen = ref(false)
const selectedLog = ref(null)

onMounted(() => {
	loadLogList()
})

const loadLogList = async () => {
    const params = {
		isReleased: 1,
        pageNum: 1,
        pageSize: 20,
		sortColum: 'releaseDate',
		sortOrder: 'desc',
    }

    const resp = await getLogPage(params)

    if (!resp.success) {
        message.error(resp.msg)
    }

    logList.value = resp.data
}

const handleViewMoreLog = () => {
	// 跳转更新日志列表
	router.push('/backend/ls/systemManage/updateLog')
}

const handleLogClick = (item) => {
	selectedLog.value = item
	logDetailOpen.value = true
}

const getLogColor = (type) => {
	switch (type) {
		case '1':
			return 'orange'
		case '2':
			return 'blue'
		case '3':
			return 'red'
		case '4':
			return 'green'
	}
}

const getLogTypeName = (type) => {
	switch (type) {
		case '1':
			return '重大更新'
		case '2':
			return '功能更新'
		case '3':
			return 'bug修改'
		case '4':
			return '优化'
	}
}
</script>

<style scoped>
.update-log-list {
	height: 400px;
	overflow-y: auto;
	overflow-x: hidden;
	scrollbar-width: thin;
	scrollbar-color: transparent transparent;
}

.log-timeline:hover {
	scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.log-timeline::-webkit-scrollbar {
	width: 6px;
}

.log-timeline::-webkit-scrollbar-track {
	background: transparent;
}

.log-timeline::-webkit-scrollbar-thumb {
	background: transparent;
	border-radius: 3px;
	transition: background-color 0.2s;
}

.log-timeline:hover::-webkit-scrollbar-thumb {
	background: rgba(0, 0, 0, 0.2);
}

.log-item-title {
	font-size: 13px;
	font-weight: 600;
	color: #262626;
}

.log-item-desc {
	margin-top: 2px;
	font-size: 12px;
	line-height: 1.5;
	color: #595959;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	text-overflow: ellipsis;
	word-break: break-word;
	max-height: 3em;
}

.log-item-time {
	margin-top: 2px;
	font-size: 12px;
	color: #999;
}

.log-item {
	padding: 4px 6px;
	margin-left: -6px;
	border-radius: 4px;
	cursor: pointer;
	transition: background-color 0.2s;
}

.log-item:hover {
	background: #f7f9fc;
}

.log-detail-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	padding-bottom: 12px;
	margin-bottom: 12px;
	border-bottom: 1px solid #f0f0f0;
}

.log-detail-version {
	font-size: 15px;
	font-weight: 600;
	color: #262626;
}

.log-detail-time {
	flex-shrink: 0;
	font-size: 12px;
	color: #999;
}

.log-detail-content {
	max-height: 60vh;
	overflow-y: auto;
	color: #595959;
	font-size: 14px;
	line-height: 1.8;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
</style>
