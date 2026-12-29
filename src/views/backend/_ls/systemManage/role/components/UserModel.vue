<template>
    <AntdModel
        v-model:open="open"
        :title="`${roleName}-分配用户`"
        enableDrag
		top="50px"
		width="900px"
		maxHeight="70vh"
        @init="init"
    >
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
			<div class="selection-info">
	        	<span>已选择 {{ userTableSelectedRowKeys.length }} 项</span>
	        	<a-button
					type="link"
					:disabled="userTableSelectedRowKeys.length === 0"
					@click="() => {
						userTableSelectedRowKeys = []
					}"
					style="margin-left: 10px"
	        	>清空选择</a-button>
	      </div>
			<div ref="tableContainerRef" class="container-bottom">
				<AntdTable
					row-key="id"
		            bordered
		            size="small"
		            :columns="tableColumns"
		            :dataSource="tableData"
		            :pagination="pagination"
		            :loading="loading"
		            :scroll="{
		                x: 100,
						y: tableHeight
		            }"
		            @change="handleTableChange"
		        	rowClassName="table-row-user"
					:rowSelection="rowSelection"
		        	@rowClick="handleUserRowClick">
					<template #isDisable="{ record }">
						<span v-if="record.isDisable === '1'" style="color: red;">是</span>
						<span v-else style="color: green;">否</span>
					</template>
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
		</div>
		<template #footer>
            <a-button type="primary" @click="handleSave" :loading="loading">保存</a-button>
            <a-button @click="handleBack">返回</a-button>
        </template>
    </AntdModel>
</template>

<script setup>
import { ref, computed, defineEmits } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import { message } from 'ant-design-vue'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'
import { confirmModal } from '@/utils/_ls/antd'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableWrapperHeight'

// 接口
import { getPage as getUserPage } from '@/api/backend/_ls/systemManage/user'
import { batchAdd } from '@/api/backend/_ls/systemManage/userRole'

// 组件
import { AntdTable } from '@/components/_ls/ls-components'
import UserEdit from '../../user/components/Edit.vue'

const props = defineProps({
    id: {
        type: [String, Number],
        default: ''
    },
    roleName: {
        type: String,
        default: ''
    },
})

const emit = defineEmits(['refresh'])

// 打开对话框
const open = defineModel('open')

// 加载
const loading = ref(false)

// 表格数据
const tableData = ref([])

// 分页
const pageSize = 20
const pagination = ref({
    // 当前页码
    current: 1,
    // 每页条数
    pageSize: pageSize,
    // 数据总数
    total: 0,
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

// 用户弹窗
const userEditOpen = ref(false)
const currentUserId = ref()

// 初始化
const init = async () => {
	userTableSelectedRowKeys.value = []
	loadUserList()
	// 计算表格高度
	calcTableHeight()
}

// 加载用户
const loadUserList = async () => {
	loading.value = true
	const resp = await getUserPage({
		notRoleId: props.id,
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
	tableData.value = resp.data || []
	loading.value = false
}

// 搜索
const handleSearch = () => {
	tableData.value = []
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

// 用户表格选择
const userTableSelectedRowKeys = ref([])
const rowSelection = {
	selectedRowKeys: userTableSelectedRowKeys,
	// 保留当前页以外的选中记录
    preserveSelectedRowKeys: true,
	onChange: (selectedRowKeys, selectedRows) => {
		userTableSelectedRowKeys.value = selectedRowKeys
	},
	getCheckboxProps: record => ({
		// 禁用 id 为 1 的用户
    	disabled: record.id === '1',
  	}),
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

const handleUserRowClick = (record, index) => {
	if (record.id === '1') return

	// 获取元素索引
	let tableIndex = userTableSelectedRowKeys.value.indexOf(record.id)

	// 存在则删除，不存在则添加
    if (tableIndex !== -1) {
		userTableSelectedRowKeys.value.splice(tableIndex, 1)
	} else {
		userTableSelectedRowKeys.value.push(record.id)
	}
}

// 用户表格行点击事件
const handleUserView = (record) => {
	currentUserId.value = record.id
	userEditOpen.value = true
}

// 保存
const handleSave = async () => {
	if (userTableSelectedRowKeys.value.length === 0) {
		message.warning('请先勾选')
	}

	const confirmResult = await confirmModal({
		title: '提示',
	    content: `确定将勾选的 ${userTableSelectedRowKeys.value.length} 个用户分配给角色“${props.roleName}”？`,
  	})

	if (!confirmResult) {
		return
	}

    loading.value = true

	const resp = await batchAdd({
		roleId: props.id,
		userIdList: userTableSelectedRowKeys.value,
	})

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

    message.success('分配成功')
    loading.value = false
    emit('refresh')
    handleBack()
}

// 返回
const handleBack = () => {
    open.value = false
}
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
}

.selection-info {
	height: 20px;
	margin-bottom: 16px;
	padding: 8px 10px;
	background-color: #f0f9ff;
	border: 1px solid #e1f5fe;
	border-radius: 5px;
	font-size: 14px;
	color: #56adff;
	display: flex;
	justify-content: space-between;
	align-items: center;
}
</style>
