
<template>
    <a-popover
        v-model:open="visible"
        trigger="click"
        placement="bottomRight"
        overlay-class-name="system-message-popover"
		:overlay-style="{ maxWidth: 'calc(100vw - 24px)' }"
        :arrow="false"
        @openChange="handleOpenChange"
    >
		<!-- 铃铛按钮 -->
        <a-tooltip title="系统消息">
			<a-badge
				:count="unreadCount"
				:overflow-count="99"
			>
	            <a-button type="text" shape="circle"><template #icon><BellOutlined /></template></a-button>
			</a-badge>
        </a-tooltip>
        <template #content>
            <div class="message-container">
                <!-- 顶部 -->
                <div class="message-header">
                    <div class="message-title">
                        系统消息
                        <a-badge
                            v-if="unreadCount > 0"
                            :count="unreadCount"
                            :overflow-count="99"
                        />
                    </div>
                    <a-button type="link" size="small" @click="handleRefresh">刷新</a-button>
                </div>
                <!-- 消息列表 -->
                <div class="message-list">
                    <template v-if="list.length">
                        <div
                            v-for="item in list"
                            :key="item.id"
                            class="message-item"
                            @click="handleMessageClick(item)"
                        >
                            <div class="message-item-header">
                                <div class="message-item-title">
                                    <a-tag :color="getTypeColor(item.type)">{{ item.typeName }}</a-tag>
									<a-badge :dot="!isRead(item)"><span class="title-text">{{ item.title }}</span></a-badge>
                                </div>
                                <div class="message-item-right">
                                    <span class="message-time">{{ item.sendTime }}</span>
                                    <a-popconfirm
                                        title="确定删除这条消息吗？"
                                        ok-text="删除"
                                        cancel-text="取消"
                                        @confirm="handleDelete(item)"
                                    >
                                        <a-button
                                            class="delete-btn"
                                            type="text"
                                            size="small"
                                            danger
                                            @click.stop
											:loading="btnLoading"
                                        >
                                            <template #icon><DeleteOutlined /></template>
                                        </a-button>
                                    </a-popconfirm>
                                </div>
                            </div>
							<div class="message-sub">
                                <span>发送人：{{ item.senderName }}</span>
                                <span v-if="isRead(item)">已读</span>
                            </div>
                            <div class="message-content" v-html="item.content"></div>
                        </div>
                        <!-- 加载状态 -->
                        <div class="load-status">
                            <a-spin v-if="loading" size="small" />
							<a-button v-else-if="hasMore" type="link" size="small" @click="loadData(false)">点击加载更多</a-button>
                            <span v-else>没有更多消息了</span>
                        </div>
                    </template>
                    <a-empty v-else-if="!loading" description="暂无系统消息" />
                    <div v-if="loading && !list.length" class="initial-loading"><a-spin /></div>
                </div>
            </div>
        </template>
    </a-popover>
</template>

<script setup>
import { onMounted, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { storeToRefs } from 'pinia'

// 接口
import { getMyMessageList, deleteMyMessage } from '@/api/backend/_ls/systemManage/message'

// Store
import { useMessageStore } from '@/store/_ls/message'

// 样式
import '@wangeditor/editor/dist/css/style.css'

// 路由
const router = useRouter()

const visible = ref(false)

const pageSize = 10

const loading = ref(false)
const btnLoading = ref(false)
const hasMore = ref(true)
const list = ref([])

const messageStore = useMessageStore()
const { unreadCount } = storeToRefs(messageStore)

onMounted(() => {
	loadData()
	loadCount()
})

const loadData = async (refresh = false) => {
    if (loading.value) return
    if (!refresh && !hasMore.value) return

    if (refresh) {
        list.value = []
        hasMore.value = true
    }

    loading.value = true

    try {
		const lastId = list.value[list.value.length - 1]?.id || 0
        const resp = await getMyMessageList({
            lastId: lastId,
            pageSize,
        })

		if (!resp.success) {
			if (resp.code !== "401") {
				message.error(resp.msg)
			}
			return
		}

        const data = resp.data || []

        list.value = refresh ? data : [...list.value, ...data]
        hasMore.value = data.length > 0
    } finally {
        loading.value = false
    }
}

const loadCount = async () => {
	const resp = await messageStore.fetchUnreadCount()

	if (!resp.success) {
		if (resp.code !== "401") {
			message.error(resp.msg)
		}
	}
}

// 打开弹窗
const handleOpenChange = (open) => {
    if (!open) return

	if (!list.value.length) {
		loadData()
	}

	loadCount()
}

// 刷新
const handleRefresh = () => {
    loadData(true)
	loadCount()
}

// 删除
const handleDelete = async (item) => {
	btnLoading.value = true
	try {
		const resp = await deleteMyMessage(item.id)

		if (resp.success) {
			// 需要移除的索引
			const index = list.value.findIndex(obj => obj.id === item.id)

			if (index !== -1) {
				list.value.splice(index, 1)
			}

			await loadCount()
		}
	} finally {
		btnLoading.value = false
	}
}

const isRead = (item) => {
	return item.userReadCount > 0 || messageStore.readIds.includes(String(item.id))
}

// 点击消息
const handleMessageClick = (item) => {
	router.push({
		path: `/backend/ls-redirect/backend/message/detail/${item.id}`
	})
}

// 消息类型颜色
const getTypeColor = (type) => {
    const colorMap = {
        SYSTEM: 'blue',
        ANNOUNCEMENT: 'green',
        APPROVAL: 'yellow',
        TASK: 'orange'
    }

    return colorMap[type] || 'default'
}
</script>

<style scoped>
.message-container {
	width: min(430px, calc(100vw - 48px));
    background: #fff;
}

.message-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 4px 12px;
    border-bottom: 1px solid #f0f0f0;
}

.message-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
    font-weight: 600;
}

.message-item-right {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
}

.message-list {
	height: min(430px, calc(100dvh - 230px));
    overflow-y: auto;
    overflow-x: hidden;
}

.message-item {
    padding: 14px 8px;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;
    transition: background .2s;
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

.message-item-title {
    display: flex;
    align-items: center;
    min-width: 0;
}

.title-text {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-weight: 600;
}

.message-time {
    flex-shrink: 0;
    color: #999;
    font-size: 11px;
}

.message-content {
    margin-top: 8px;
	padding: 10px;
	max-height: 60px;
	border: 1px solid rgba(153, 153, 153, 0.2);
	border-radius: 10px;
    overflow: hidden;
}

.message-content :deep(p) {
    margin-bottom: 4px;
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

.message-detail h3 {
    font-size: 18px;
    font-weight: 600;
}

.detail-info {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    color: #999;
    font-size: 12px;
}

.detail-content {
    min-height: 100px;
    line-height: 1.8;
    overflow-wrap: anywhere;
}

.detail-content :deep(img) {
    max-width: 100%;
}

@media (max-width: 576px) {
	.message-item {
		padding: 12px 4px;
	}

	.message-time {
		display: none;
	}

	.message-content {
		max-height: 76px;
	}
}
</style>
