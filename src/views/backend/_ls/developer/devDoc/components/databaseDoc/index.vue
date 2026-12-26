<template>
	<div class="database-doc">
		<div class="doc-toolbar">
			<div>
				<div class="doc-title">数据库文档</div>
				<div class="doc-desc">查看数据库中的表结构、字段类型、键约束和字段说明。</div>
			</div>
			<a-button type="primary">
				<template #icon><DownloadOutlined /></template>
				导出
			</a-button>
		</div>

		<div v-if="loading" class="state-box">
			<a-spin tip="正在加载数据库信息..." />
		</div>

		<a-result
			v-else-if="errorMessage"
			status="warning"
			title="数据库信息加载失败"
			:sub-title="errorMessage"
		>
			<template #extra>
				<a-button type="primary" @click="loadDatabaseList">重新加载</a-button>
			</template>
		</a-result>

		<div v-else-if="databaseList.length" class="database-layout">
			<aside class="table-sidebar">
				<div class="sidebar-title">
					<span>数据表</span>
					<a-tag color="blue">{{ databaseList.length }}</a-tag>
				</div>
				<div class="table-list">
					<div
						v-for="table in databaseList"
						:key="table.tableName"
						class="table-item"
						:class="{ active: table.tableName === activeTableName }"
						@click="scrollToTable(table.tableName)"
					>
						<div class="table-item-main">
							<TableOutlined />
							<div class="table-item-info">
								<div class="table-name">{{ table.tableName }}</div>
								<div class="table-comment">{{ table.tableComment || '暂无表说明' }}</div>
							</div>
						</div>
					</div>
				</div>
			</aside>

			<main class="table-documents">
				<section
					v-for="(table, index) in databaseList"
					:key="table.tableName"
					:ref="(element) => setTableDocumentRef(table.tableName, element)"
					class="table-detail"
				>
					<div class="detail-header">
						<div>
							<div class="detail-title">
								<span class="detail-index">{{ index + 1 }}</span>
								{{ table.tableName }}
							</div>
							<div class="detail-comment">{{ table.tableComment || '暂无表说明' }}</div>
						</div>
						<a-tag color="blue">{{ table.columnList?.length || 0 }} 个字段</a-tag>
					</div>

					<a-table
						:columns="columnColumns"
						:data-source="table.columnList || []"
						:pagination="false"
						:scroll="{ x: 900 }"
						row-key="columnName"
						size="small"
						bordered
					>
						<template #bodyCell="{ column, record }">
							<template v-if="column.key === 'columnName'">
								<span class="column-name">{{ record.columnName }}</span>
							</template>
							<template v-else-if="column.key === 'columnType'">
								{{ record.columnType }}
							</template>
							<template v-else-if="column.key === 'columnKey'">
								{{ record.columnKey }}
							</template>
							<template v-else-if="column.key === 'isNullable'">
								<a-tag :color="record.isNullable === 'NO' ? 'red' : 'green'">
									{{ record.isNullable === 'NO' ? '否' : '式' }}
								</a-tag>
							</template>
							<template v-else-if="column.key === 'columnRemark'">
								{{ record.columnRemark }}
							</template>
						</template>
					</a-table>
				</section>
			</main>
		</div>

		<a-empty v-else description="暂无数据库文档" />
	</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 接口
import { getDBInfo } from '@/api/backend/_ls/developer/databaseDoc'

const loading = ref(true)
const errorMessage = ref('')
const databaseList = ref([])
const activeTableName = ref('')
const tableDocumentRefs = new Map()

const columnColumns = [
	{ title: '字段名', key: 'columnName', dataIndex: 'columnName', width: 150 },
	{ title: '字段类型', key: 'columnType', dataIndex: 'columnType', width: 120 },
	{ title: '键约束', key: 'columnKey', dataIndex: 'columnKey', width: 80, align: 'center' },
	{ title: '允许为空', key: 'isNullable', dataIndex: 'isNullable', width: 80, align: 'center' },
	{ title: '字段说明', key: 'columnComment', dataIndex: 'columnComment', width: 150 },
	{ title: '备注', key: 'columnRemark', dataIndex: 'columnRemark', width: 180 },
]

const setTableDocumentRef = (tableName, element) => {
	if (element) {
		tableDocumentRefs.set(tableName, element)
	} else {
		tableDocumentRefs.delete(tableName)
	}
}

const scrollToTable = (tableName) => {
	activeTableName.value = tableName
	tableDocumentRefs.get(tableName)?.scrollIntoView({
		behavior: 'smooth',
		block: 'start',
	})
}

const loadDatabaseList = async () => {
	loading.value = true
	errorMessage.value = ''

	try {
		const resp = await getDBInfo()
		const list = Array.isArray(resp?.data) ? resp.data : []

		databaseList.value = list

		if (!list.some((item) => item.tableName === activeTableName.value)) {
			activeTableName.value = list[0]?.tableName || ''
		}
	} catch (error) {
		console.error('数据库文档加载失败', error)
		errorMessage.value = error?.message || '请稍后重试'
	} finally {
		loading.value = false
	}
}

onMounted(() => {
	loadDatabaseList()
})
</script>

<style scoped>
.database-doc {
	padding: 22px 24px;
}

.doc-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
	padding-bottom: 18px;
	margin-bottom: 18px;
	border-bottom: 1px solid #f0f0f0;
}

.doc-title {
	font-size: 22px;
	font-weight: 600;
	color: #222;
}

.doc-desc {
	margin-top: 7px;
	font-size: 13px;
	color: #888;
}

.state-box {
	padding: 100px 0;
	text-align: center;
}

.database-layout {
	display: flex;
	gap: 18px;
	align-items: flex-start;
}

.table-sidebar {
	position: sticky;
	top: 12px;
	width: 280px;
	max-height: calc(100vh - 190px);
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-self: flex-start;
	border: 1px solid #f0f0f0;
	border-radius: 6px;
	overflow: hidden;
}

.sidebar-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 14px 16px;
	font-size: 15px;
	font-weight: 600;
	background: #fafafa;
	border-bottom: 1px solid #f0f0f0;
	flex-shrink: 0;
}

.table-list {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	padding: 8px;
}

.table-item {
	padding: 11px 12px;
	margin-bottom: 5px;
	border-radius: 6px;
	cursor: pointer;
	transition: background-color 0.2s;
}

.table-item:hover {
	background: #f5f9ff;
}

.table-item.active {
	background: #e6f4ff;
}

.table-item-main {
	display: flex;
	align-items: flex-start;
	gap: 9px;
	min-width: 0;
}

.table-item-main > .anticon {
	margin-top: 3px;
	color: #1677ff;
}

.table-item-info {
	min-width: 0;
}

.table-name {
	overflow: hidden;
	color: #262626;
	font-size: 13px;
	font-weight: 600;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.table-comment {
	margin-top: 4px;
	overflow: hidden;
	color: #999;
	font-size: 12px;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.table-detail {
	width: 100%;
	min-width: 0;
	padding: 18px;
	border: 1px solid #f0f0f0;
	border-radius: 6px;
	scroll-margin-top: 12px;
}

.table-documents {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 18px;
}

.detail-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16px;
	margin-bottom: 18px;
}

.detail-title {
	display: flex;
	align-items: center;
	gap: 8px;
	font-size: 18px;
	font-weight: 600;
	color: #222;
}

.detail-index {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 24px;
	height: 24px;
	border-radius: 50%;
	background: #e6f4ff;
	color: #1677ff;
	font-size: 12px;
}

.detail-comment {
	margin-top: 6px;
	color: #888;
	font-size: 13px;
}

.column-name {
	font-family: Consolas, Monaco, monospace;
	font-weight: 600;
}

.muted {
	color: #bfbfbf;
}

@media (max-width: 900px) {
	.database-layout {
		flex-direction: column;
	}

	.table-sidebar {
		position: static;
		max-height: none;
		width: 100%;
	}

	.table-list {
		max-height: 260px;
	}

}
</style>
