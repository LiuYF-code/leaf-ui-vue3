<template>
	<div class="home-container">
		<!-- 头部 -->
		<div class="home-header">
			<a-page-header :title="greetingText + '，' + userInfo.name">
				<template #subTitle>
					<a-typography-text
						type="secondary"
						style="margin-left: 20px"
					>
						所属部门：{{ userInfo.dept }}
					</a-typography-text>
				</template>
				<template #extra>
					<a-typography-text type="secondary">{{ dayInfo }}</a-typography-text>
				</template>
				<a-row class="content">
					<p class="last-login-info"><AlertOutlined />上次登录时间：{{ userInfo.loginTime }} | IP：{{ userInfo.loginIp }}</p>
				</a-row>
			</a-page-header>
		</div>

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
				<a-card
					title="更新日志"
					:bordered="false"
					class="home-card"
				>
					<template #extra>
						<a-button
							type="link"
							size="small"
							@click="handleViewMoreLog"
							>更多</a-button
						>
					</template>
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
				</a-card>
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
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useBackendStore } from '@/store/_ls/store'
import { useMessageStore } from '@/store/_ls/message'

// 接口
import { getPage as getLogPage } from '@/api/backend/_ls/systemManage/updateLog'

// 组件
import MessageCard from './components/MessageCard.vue'

// 图标
import {
	BellOutlined,
	FileTextOutlined,
	CheckCircleOutlined,
	ClockCircleOutlined,
} from '@ant-design/icons-vue'

const router = useRouter()

// 问候语
const greetingText = computed(() => {
	const hour = new Date().getHours()
	if (hour < 6) return '凌晨好'
	if (hour < 9) return '早上好'
	if (hour < 12) return '上午好'
	if (hour < 14) return '中午好'
	if (hour < 18) return '下午好'
	return '晚上好'
})

// 日期信息
const dayInfo = computed(() => {
	// 创建Date对象
	const date = new Date();
	// 获取年份
	const year = date.getFullYear(); // 返回四位数年份，例如2026
	// 获取月份（注意：0表示1月，所以需要加1）
	const month = date.getMonth() + 1; // 返回1-12
	// 获取日期
	const day = date.getDate(); // 返回1-31
	// 获取星期几（0-6，0表示星期日）
	const weekDayNumber = date.getDay();
	// 将数字映射为中文星期
	const weekDays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
	const weekDay = weekDays[weekDayNumber];

	return `${year}-${month}-${day} 星期${weekDay}`;
})

// 用户信息
const userInfo = ref({})
const backendStore = useBackendStore()
const messageStore = useMessageStore()

// ref
const announcementRef = ref()
const systemRef = ref()

onMounted(async () => {
	// 获取用户信息
	const user = await backendStore.getUserInfo()
	userInfo.value = user.data

	loadLogList()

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

// 更新日志
const logList = ref([])
const logDetailOpen = ref(false)
const selectedLog = ref(null)

const loadLogList = async () => {
    const params = {
		isReleased: 1,
        pageNum: 1,
        pageSize: 100,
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
.home-container {
	padding: 16px;
	height: 100%;
	overflow-y: auto;
	background: #f5f7fa;
}

/* 顶部 */
.home-header {
	background: #fff;
	border-radius: 8px;
}

.home-header .last-login-info {
  font-size: 13px;
  color: #333;
  overflow-wrap: break-word;
  padding: 0;
  margin: 1px 0 0 0;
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

/* 待办 */
.todo-list {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.todo-item {
	display: flex;
	gap: 8px;
	padding: 8px;
	border-radius: 6px;
	cursor: pointer;
	transition: background 0.2s;
}

.todo-item:hover {
	background: #f7f9fc;
}

.todo-item-title {
	font-size: 13px;
	color: #262626;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.todo-item-time {
	margin-top: 2px;
	font-size: 12px;
	color: #999;
}

/* 更新日志 */
.log-timeline {
	padding-top: 4px;
	max-height: 400px;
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
