<template>
	<div class="container">
		<!-- 搜索区域 -->
        <a-row :gutter="20" class="container-top">
			<a-col>
                <a-form-item label="名称">
                    <a-input v-model:value="searchParams.name" />
                </a-form-item>
            </a-col>
			<a-col>
                <a-form-item label="账号">
                    <a-input v-model:value="searchParams.account" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="禁用">
                    <a-select v-model:value="searchParams.isDisable" allowClear style="width: 80px">
        				<a-select-option value="1">是</a-select-option>
        				<a-select-option value="0">否</a-select-option>
        			</a-select>
                </a-form-item>
            </a-col>
            <a-col>
                <a-button type="primary" @click="handleSearch" :loading="loading"><template #icon><SearchOutlined/></template>搜索</a-button>
		        <a-button @click="handleReset" style="margin-left: 10px"><template #icon><ReloadOutlined/></template>重置</a-button>
            </a-col>
        </a-row>
		<div ref="tableContainerRef" class="container-bottom">
			<!-- 主体区域：左侧表格 + 右侧已选面板 -->
			<div ref="tableContainerRef" class="container-bottom table-left">
				<AntdTable
					row-key="id"
		            bordered
		            size="small"
		            :columns="tableColumns"
		            :dataSource="userTableData"
		            :pagination="pagination"
		            :loading="loading"
		            :scroll="{
		                x: 100,
						y: tableHeight
		            }"
		            @change="handleTableChange"
		        	rowClassName="table-row"
					:rowSelection="{
						selectedRowKeys: selectedRowKeys,
						// 保留当前页以外的选中记录
						preserveSelectedRowKeys: true,
						onSelect: handleTableSelected,
						onSelectAll: handleTableSelectedAll,
					}"
		        	@rowClick="handleRowClick"
		        >
					<template #action="{ record }">
						<LSActionCell>
							<a-button type="link" size="small" title="查看" @click.stop="handleUserView(record)"><EyeOutlined /></a-button>
						</LSActionCell>
					</template>
		        </AntdTable>
				<UserEdit
			        :id="currentUserId"
			        type="view"
			        v-model:open="userEditOpen"
			        @refresh="() => {}"
			    />
			</div>
			<!-- 右侧已选择面板 -->
			<div class="selected-panel">
				<div class="selected-panel-header">
					<span>已选列表 ({{ tableSelectedRows.length }})</span>
					<a-button
						type="link"
						size="small"
						:disabled="tableSelectedRows.length === 0"
						@click="() => {
							tableSelectedRows = []
						}"
					>清空</a-button>
				</div>
				<div class="selected-panel-body">
					<template v-if="tableSelectedRows.length > 0">
						<div
							v-for="item in tableSelectedRows"
							:key="item.receiveId"
							class="selected-item"
						>
							<span class="selected-item-name">{{ item.receiveId }} - {{ item.receiveName }}</span>
							<a-button
								type="link"
								size="small"
								class="selected-item-remove"
								@click="handleTableRemoveSelected(item.receiveId)"
							>
								<template #icon><CloseOutlined /></template>
							</a-button>
						</div>
					</template>
					<div v-else class="selected-empty">暂无选择</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, defineExpose } from 'vue'
import { message } from 'ant-design-vue'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableWrapperHeight'

// 接口
import { getPage as getUserPage } from '@/api/backend/_ls/systemManage/user'

// 组件
import { AntdTable } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import UserEdit from '../../user/components/Edit.vue'

const tableSelectedRows = defineModel('tableSelectedRows', {
	type: Array,
	default: [],
})

// 用户弹窗
const userEditOpen = ref(false)

// 加载
const loading = ref(false)

// 表格数据
const userTableData = ref([])

// 分页
const pageSize = 50
const pagination = ref({
    // 当前页码
    current: 1,
    // 每页条数
    pageSize: pageSize,
    // 数据总数
    total: 0,
	// 是否显示快速跳转
	showQuickJumper: false,
})

// 排序
const sorter = ref({
    sortColum: '',
    sortOrder: '',
})

// 表格容器 ref
const tableContainerRef = ref()
const { tableHeight, calcTableHeight } = useTableHeight(tableContainerRef, 65)

// 表格配置
const tableColumns = computed(() => [
    {
        key: 'id',
		dataIndex: 'id',
        title: 'ID',
        visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
		sortOrder: sorter.value.sortColum === 'id' ? (sorter.value.sortOrder === 'asc' ? 'ascend' : 'descend') : null,
	},
    {
        key: 'name',
		dataIndex: 'name',
        title: '名称',
        visible: true,
        align: 'center',
        ellipsis: false,
        sorter: false,
    },
    {
        key: 'account',
		dataIndex: 'account',
        title: '账号',
        visible: true,
        align: 'center',
        ellipsis: false,
        sorter: false,
    },
	{
        key: 'isDisable',
		dataIndex: 'isDisable',
        title: '禁用',
        visible: true,
        align: 'center',
        ellipsis: false,
        sorter: false,
        width: 80,
    },
	{
		key: 'action',
		className: 'ls-action-column',
		dataIndex: 'action',
		title: '查看',
		align: 'center',
        width: 80,
	},
])

// 搜索条件
const searchParams = ref({})

// 选中key
const selectedRowKeys = computed(() => tableSelectedRows.value.map(item => item.receiveId))

const currentUserId = ref()

// 初始化
const init = async () => {
	loadUserList()
	// 计算表格高度
	calcTableHeight()
}


// 加载用户
const loadUserList = async () => {
	loading.value = true
	const resp = await getUserPage({
		pageNum: pagination.value.current,
		pageSize: pagination.value.pageSize,
		...sorter.value,
		...searchParams.value,
	})

	if (!resp.success) {
		loading.value = false
		message.error(resp.msg)
	}

	pagination.value.total = Number(resp.count) || 0
	userTableData.value = resp.data || []
	loading.value = false
}

// 搜索
const handleSearch = () => {
	userTableData.value = []
  	pagination.value.current = 1
	pagination.value.total = 0
    loadUserList()
}

// 重置
const handleReset = () => {
	searchParams.value = {}
    pagination.value.current = 1
    pagination.value.pageSize = pageSize
    loadUserList()
}

// 表格选择
const handleTableSelected = (record, selected, selectedRows) => {
	if (selected) {
		tableSelectedRows.value.push({
			id: null,
			messageId: null,
			receiveId: record.id,
			receiveType: '3',
			receiveName: record.name,
		})
	} else {
		handleTableRemoveSelected(record.id)
	}
}

// 全选
const handleTableSelectedAll = (selected, selectedRows, changeRows) => {
	if (selected) {
		changeRows.forEach(item => {
			tableSelectedRows.value.push({
				id: null,
				messageId: null,
				receiveId: item.id,
				receiveType: '3',
				receiveName: item.roleName,
			})
		})
	} else {
		// 移除当前页的所有选择
		changeRows.forEach(item => {
			handleTableRemoveSelected(item.id)
		})
	}
}

// 移除表格选择
const handleTableRemoveSelected = (id) => {
	// 获取元素索引（按 id 匹配）
	let tableIndex = tableSelectedRows.value.findIndex(item => item.receiveId === id)
	tableSelectedRows.value.splice(tableIndex, 1)
}

// 表格变换：分页/筛选/排序
const handleTableChange = (paginations, filters, sorters) => {
    // 分页
    if (ObjectUtils.isNotEmpty(paginations)) {
        pagination.value.current = paginations.current
        pagination.value.pageSize = paginations.pageSize
    } else {
        pagination.value.current = 1
        pagination.value.pageSize = pageSize
    }

    // 排序
    if (ObjectUtils.isNotEmpty(sorters) && sorters.order) {
        sorter.value.sortColum = sorters.columnKey
        sorter.value.sortOrder = sorters.order === 'ascend' ? 'asc' : 'desc'
    } else {
        sorter.value.sortColum = ''
        sorter.value.sortOrder = ''
    }
    loadUserList()
}

const handleRowClick = (record, index) => {
	// 获取元素索引（按 id 匹配）
	let tableIndex = tableSelectedRows.value.findIndex(item => item.receiveId === record.id)

	// 存在则删除，不存在则添加
    if (tableIndex !== -1) {
		tableSelectedRows.value.splice(tableIndex, 1)
	} else {
		tableSelectedRows.value.push({
			id: null,
			messageId: null,
			receiveId: record.id,
			receiveType: '3',
			receiveName: record.name,
		})
	}
}

// 用户表格行点击事件
const handleUserView = (record) => {
	currentUserId.value = record.id
	userEditOpen.value = true
}

// 暴露属性
defineExpose({
	init,
})
</script>

<style scoped>
.container {
	width: calc(100% - 10px);
	height: 100%;
	display: flex;
	/* 让子元素垂直排列 */
	flex-direction: column;
}

.container-bottom {
	flex: 1;
	overflow: hidden;
	display: flex;
	gap: 12px;
}

.table-left {
	flex: 1;
	min-width: 0; /* 防止 flex 子项溢出 */
	overflow-y: auto;
}

/* 右侧已选面板 */
.selected-panel {
	width: 240px;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	border: 1px solid #e8e8e8;
	border-radius: 6px;
	background-color: #fafafa;
	overflow: hidden;
}

.selected-panel-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 8px 12px;
	background-color: #f0f5ff;
	border-bottom: 1px solid #e8e8e8;
	font-size: 13px;
	font-weight: 500;
	color: #333;
}

.selected-panel-body {
	flex: 1;
	overflow-y: auto;
	padding: 8px 0;
}

.selected-item {
	display: flex;
	align-items: center;
	padding: 4px 12px;
	gap: 8px;
	transition: background-color 0.2s;
}

.selected-item:hover {
	background-color: #e6f7ff;
}

.selected-item-name {
	flex: 1;
	min-width: 0;
	font-size: 13px;
	color: #333;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.selected-item-remove {
	margin-left: auto;
	padding: 0;
	width: 20px;
	height: 20px;
	flex-shrink: 0;
	min-width: 20px;
	color: #999;
	transition: opacity 0.2s, color 0.2s;
}

.selected-item-name {
	font-size: 13px;
	color: #333;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.selected-empty {
	text-align: center;
	color: #999;
	font-size: 13px;
	padding: 20px 0;
}
</style>
