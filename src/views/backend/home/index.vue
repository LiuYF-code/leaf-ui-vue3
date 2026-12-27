<template>
	<div class="home-container">
		<!-- 头部 -->
		<Header />

		<!-- 作者信息 -->
		<Author />

		<!-- 数据看板 -->
		<div class="home-dashboard">
			<a-row :gutter="16">
				<a-col v-for="item in dashboardList" :key="item.key" :xs="12" :sm="12" :md="6">
					<div class="dashboard-card">
						<div class="dashboard-card-icon" :style="{ background: item.bg, color: item.color }">
							<component :is="item.icon" />
						</div>
						<div class="dashboard-card-info">
							<div class="dashboard-card-value">{{ item.value }}</div>
							<div class="dashboard-card-title">{{ item.title }}</div>
						</div>
					</div>
				</a-col>
			</a-row>
		</div>

		<!-- 待办 / 系统通知 / 公告 / 更新日志 -->
		<a-row :gutter="16">
			<!-- 公告 -->
			<a-col :xs="24" :lg="8">
				<MessageCard
					ref="announcementRef"
					title="公告"
					type="ANNOUNCEMENT"
				/>
			</a-col>
			<!-- 系统通知 -->
			<a-col :xs="24" :lg="8">
				<MessageCard
					ref="systemRef"
					title="系统通知"
					type="SYSTEM"
				/>
			</a-col>
			<!-- 更新日志 -->
			<a-col :xs="24" :lg="8">
				<UpdateLogCard />
			</a-col>
		</a-row>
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
	</div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useMessageStore } from '@/store/_ls/message'

// 组件
import Header from './components/Header.vue'
import Author from './components/Author.vue'
import MessageCard from './components/MessageCard.vue'
import UpdateLogCard from './components/UpdateLogCard.vue'

// 图标
import {
	BellOutlined,
	FileTextOutlined,
	CheckCircleOutlined,
	ClockCircleOutlined,
} from '@ant-design/icons-vue'

const messageStore = useMessageStore()

// ref
const announcementRef = ref()
const systemRef = ref()

onMounted(async () => {
	await nextTick()
	announcementRef.value?.init()
	systemRef.value?.init()
})

// 数据看板（预留）
const dashboardList = computed(() => [
	{
		key: '1',
		title: '消息总数',
		value: messageStore.totalCount,
		icon: FileTextOutlined,
		bg: '#f9f0ff',
		color: '#722ed1',
	},
	{
		key: '2',
		title: '未读消息',
		value: messageStore.unreadCount,
		icon: BellOutlined,
		bg: '#fff7e6',
		color: '#fa8c16',
	},
	{
		key: '3',
		title: '今日待办',
		value: 8,
		icon: ClockCircleOutlined,
		bg: '#e6f4ff',
		color: '#1677ff',
	},
	{
		key: '4',
		title: '已完成',
		value: 26,
		icon: CheckCircleOutlined,
		bg: '#f6ffed',
		color: '#52c41a',
	},
])
</script>

<style scoped>
.home-container {
	padding: 16px;
	height: 100%;
	overflow-y: auto;
	background: #f5f7fa;
}

/* 数据看板 */
.home-dashboard {
	margin-top: 16px;
}

.dashboard-card {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 16px;
	background: #fff;
	border-radius: 8px;
	margin-bottom: 16px;
}

.dashboard-card-icon {
	width: 48px;
	height: 48px;
	border-radius: 8px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22px;
}

.dashboard-card-value {
	font-size: 22px;
	font-weight: 600;
	color: #262626;
}

.dashboard-card-title {
	font-size: 13px;
	color: #8c8c8c;
}

.home-card {
	margin-bottom: 16px;
	border-radius: 8px;
}

.home-card :deep(.ant-card-body) {
	padding: 5px;
}
</style>
