<template>
    <div class="container">
		<div
			class="container-left"
			:class="{ 'is-mobile-collapsed': !deptPanelCollapsed }"
			:style="{ width: deptPanelCollapsed ? '300px' : '40px' }"
		>
			<div class="container-header">
				<ApartmentOutlined style="margin-right: 10px;" />
				<span v-if="showTree">部门</span>
			</div>
			<div v-if="showTree" class="container-content">
				<a-tree
					:treeData="deptTreeData"
					:fieldNames="{
						key: 'id',
						title: 'deptName',
						children: 'children',
					}"
					v-model:expandedKeys="expandedKeys"
					v-model:selectedKeys="selectedKeys"
					@select="handleNodeSelected"
				></a-tree>
			</div>
			<!-- 部门面板收缩展开控制按钮 -->
	        <div
				class="container-collapse-btn"
				@click="deptPanelCollapsed = !deptPanelCollapsed" :title="deptPanelCollapsed ? '展开部门面板' : '收起部门面板'"
			>
	            <LeftOutlined v-if="deptPanelCollapsed" />
	            <RightOutlined v-else />
	        </div>
		</div>
		<div class="container-right">
			<!-- 搜索区域 -->
	        <a-row :gutter="20" class="search-row">
	            <a-col>
	                <a-input-group compact style="width: 400px;">
	                    <a-select v-model:value="searchConfig.field" style="width: 30%;">
	                        <a-select-option value="id">ID</a-select-option>
	        				<a-select-option value="name">名称</a-select-option>
	        				<a-select-option value="account">账号</a-select-option>
	        				<a-select-option value="phone">手机号</a-select-option>
	        				<a-select-option value="email">电子邮箱</a-select-option>
	        				<a-select-option value="realName">真实姓名</a-select-option>
	        				<a-select-option value="idcard">身份证号</a-select-option>
	                    </a-select>
	                    <a-select v-model:value="searchConfig.isEqual" style="width: 18%;">
	                        <a-select-option value="0">包含</a-select-option>
	                        <a-select-option value="1">等于</a-select-option>
	                    </a-select>
	                    <a-input v-model:value="searchConfig.searchKey" style="width: 50%" />
	                </a-input-group>
	            </a-col>
	            <a-col>
	                <a-form-item label="禁用">
	                    <a-select v-model:value="searchConfig.model.isDisable" placeholder="全部" allowClear style="width: 80px">
	        				<a-select-option value="1">是</a-select-option>
	        				<a-select-option value="0">否</a-select-option>
	        			</a-select>
	                </a-form-item>
	            </a-col>
				<a-col>
	                <a-form-item label="角色">
	                    <a-select
						    v-model:value="searchConfig.model.roleId"
							placeholder="全部"
						    style="width: 180px"
						    :options="[...roleList]"
							showSearch
							allowClear
							:filterOption="false"
							@search="(search) => {
								rolePagination.pageNum = 1
								roleSearchParams.roleName = search
								loadRoleList()
							}"
					  	>
							<!-- 自定义下拉选项渲染 -->
							<template #dropdownRender="{ menuNode }">
								<component :is="menuNode" />

								<div class="pagination" @mousedown.prevent>
									<a-pagination
										v-model:current="rolePagination.pageNum"
										v-model:pageSize="rolePagination.pageSize"
										:total="rolePagination.total"
										size="small"
										:show-size-changer="false"
										@change="loadRoleList"
							    	/>
								</div>
							</template>
						</a-select>
	                </a-form-item>
	            </a-col>
				 <a-col>
	                <a-form-item label="岗位">
	                    <a-select
	                        v-model:value="searchConfig.model.postId"
							showSearch
							allowClear
	                        style="width: 150px"
	                    >
	                        <a-select-option v-for="item in postList" :value="item.id">{{ item.postName }}</a-select-option>
	                    </a-select>
	                </a-form-item>
	            </a-col>
	            <a-col>
					<a-form-item>
						<a-button type="primary" @click="handleSearch" :loading="loading"><template #icon><SearchOutlined/></template>搜索</a-button>
			        	<a-button @click="handleReset" style="margin-left: 10px"><template #icon><ReloadOutlined/></template>重置</a-button>
					</a-form-item>
	            </a-col>
	        </a-row>

			<!-- 操作区域 -->
	        <LSTableOperator
				enableRefresh
				enableFullScreen
				enableColumnDisplay
				:btnRightSize="'small'"
				v-model:tableColumns="tableColumns"
				@handleRefresh="loadList"
			>
	            <template #btnGroup>
	                <a-button
						v-permission="'lspk:ls:user:add'"
						type="primary"
						@click="handleEdit('add', null)"
					><PlusOutlined/>新建</a-button>
					<a-button
						v-permission="'lspk:ls:user:delete'"
						type="primary"
						danger
						@click="handleBatchDelete"
						:disabled="tableSelectedRowKeys.length === 0"
					><DeleteOutlined/>批量删除</a-button>
	            </template>
	        </LSTableOperator>

			<!-- 表格区域 -->
	        <a-table
				row-key="id"
				ref="tableRef"
	            bordered
	            size="small"
	            :columns="tableColumnsConfig"
	            :data-source="tableData"
	            :pagination="pagination"
	            :loading="loading"
	            @change="handleTableChange"
	            :scroll="{
					// x: 'max-content',
					x: 100,
					y: tableHeight,
				}"
				:rowSelection="rowSelection"
				class="ls-antd-table"
	        >
	            <template #bodyCell="{ column: { key, dataIndex }, record, value }">
	                <template v-if="key === 'action'">
						<LSActionCell>
		                    <a-button
								v-permission.disable="'lspk:ls:user:get'"
								type="link"
								size="small"
								title="查看"
								@click="handleEdit('view', record)"
							><EyeOutlined/></a-button>
		        			<a-button
								v-permission.disable="'lspk:ls:user:update'"
								v-if="record.id !== '1'"
								type="link"
								size="small"
								title="编辑"
								@click="handleEdit('update', record)"
							><EditOutlined/></a-button>
		        			<a-popconfirm
								v-if="record.id !== '1'"
								title="确定删除该项？"
								@confirm="handleDelete(record.id)"
								@cancel=""
								ok-text="确定"
								cancel-text="取消"
							>
		        				<a-button
									v-permission.disable="'lspk:ls:user:delete'"
									type="link"
									size="small"
									title="删除"
									danger
								><DeleteOutlined/></a-button>
		        			</a-popconfirm>
							<a-popover
								v-if="record.id !== '1'"
								trigger="click"
							>
							    <template #content>
									<a-input-password v-model:value="password" placeholder="请输入新密码" size="small" style="width: 130px;" />
							      	<a-button type="link" @click="handleResetPwdSave(record.id)" size="small">保存</a-button>
							    </template>
		        				<a-button
									v-permission.disable="'lspk:ls:user:update:resetPwd'"
									type="link"
									size="small"
									@click="handleResetPwd(record)"
								>[重置密码]</a-button>
							</a-popover>
						</LSActionCell>
	                </template>
	                <template v-else-if="dataIndex === 'avatar'">
						<a-image v-if="value" :width="32" :src="value" />
	                </template>
	                <template v-else-if="dataIndex === 'sex'">
	                    <a-tag v-if="record.sex == '1'" color="blue"><AntdIcon type="ManOutlined"/></a-tag>
	        			<a-tag v-else-if="record.sex == '2'" color="red"><AntdIcon type="WomanOutlined"/></a-tag>
	        			<template v-else color="gray">未知</template>
	                </template>
					<template v-else-if="dataIndex === 'isDisable'">
						<template v-if="record.id === '1'">/</template>
	                    <a-switch
							v-permission.disable="'lspk:ls:user:update:isDisable'"
							v-else
							v-model:checked="record.isDisable"
							size="small"
	                        checkedValue="1"
	                        unCheckedValue="0"
							@change="handleUpdateIsDisable(record)"
						/>
	                </template>
	            </template>
	        </a-table>
		</div>
    </div>
	<Edit
		:id="currentRow?.id"
		:type="editType"
		v-model:open="editOpen"
		@refresh="handleSearch"
	/>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'

// 表格配置
import { tableColumns, tableColumnsConfig, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'
import { confirmModal } from '@/utils/_ls/antd'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'

// 接口
import { getPage, del, updateIsDisable, resetPwd, batchDel } from '@/api/backend/_ls/systemManage/user'
import { getPage as getRolePage } from '@/api/backend/_ls/systemManage/role'
import { getTree as getDeptTree } from '@/api/backend/_ls/systemManage/dept'
import { getList as getPostList } from '@/api/backend/_ls/systemManage/post'

// 组件
import { AntdIcon, LSTableOperator } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import Edit from './components/Edit.vue'

// 组件显示开关
const editOpen = ref(false)

// 加载
const loading = ref(false)

// ref
const tableRef = ref()
const { tableHeight } = useTableHeight(tableRef, {
	bottom: 50,
})

// 当前行
const currentRow = ref({})

// 编辑页类型
const editType = ref('view')

// 分页
const pageSize = 20
const pagination = ref({
    // 当前页码
	current: 1,
	// 每页条数
  	pageSize: pageSize,
  	// 数据总数
	total: 0,
	// 是否显示 pageSize 切换器
  	showSizeChanger: true,
	// 是否显示快速跳转
  	showQuickJumper: true,
	// 指定每页可以显示多少条
  	pageSizeOptions: ['10', '20', '30', '50'],
	// 显示总数
  	showTotal: (total, range) => `共 ${total} 条，当前显示 ${range[0]}-${range[1]} 条`,
	// 默认的每页条数
  	defaultPageSize: pageSize,
	// 指定分页显示的位置，可选值：'topLeft' | 'topCenter' | 'topRight' | 'bottomLeft' | 'bottomCenter' | 'bottomRight'
  	position: ['bottomRight'],
	// 可选 'default' 或 'small'
  	size: 'default',
	// 是否展示为简单分页
  	simple: false,
	// 只有一页时是否隐藏分页器
  	hideOnSinglePage: false,
	// 是否显示较少的页面数量
  	showLessItems: false,
})

const rolePagination = ref({
	// 当前页码
	pageNum: 1,
	// 每页条数
  	pageSize: 100,
	// 数据总数
  	total: 0,
})

// 排序
const sorter = ref({
    sortColum: '',
    sortOrder: '',
})

// 搜索条件
const getSearchConfig = () => ({
    // 搜索字段
    field: 'name',
    // 搜索关键字
    searchKey: '',
    // 是否等于
    isEqual: '0',
    model: {},
})
const searchConfig = ref(getSearchConfig())
const roleSearchParams = ref({})

// 表格数据
const tableData = ref([])

// 密码
const password = ref('')

// 部门收缩
const deptPanelCollapsed = ref(true)

// 初始化
onMounted(() => {
    loadList()
	loadRoleList()
	loadDeptTree()
	loadPost()
})

// 加载表格数据
const loadList = async () => {
    loading.value = true
	tableSelectedRowKeys.value = []
    const params = {
        isEqual: searchConfig.value.isEqual,
        ...searchConfig.value.model,
        ...{
            PageNum: pagination.value.current,
            PageSize: pagination.value.pageSize,
        },
        ...sorter.value,
    }
    params[searchConfig.value.field] = searchConfig.value.searchKey

    const resp = await getPage(params)

    if (!resp.success) {
        message.error(resp.Msg)
        return
    }

    loading.value = false
    pagination.value.total = resp.count
    tableData.value = resp.data
}

// 加载角色
const roleList = ref([])

const loadRoleList = async () => {
	roleList.value = []
	const params = {
		PageNum: rolePagination.value.pageNum,
		PageSize: rolePagination.value.pageSize,
		...roleSearchParams.value
	}
	const resp = await getRolePage(params)

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	rolePagination.value.total = resp.count
	roleList.value = resp.data.map(role => ({
		label: role.roleName,
		value: role.id,
	}))
}

// 加载部门树
const deptTreeData = ref([])
const expandedKeys = ref([])

const loadDeptTree = async () => {
	const resp = await getDeptTree()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	deptTreeData.value = resp.data || []

	// 展开第一级
	expandedKeys.value = deptTreeData.value.map(item => item.id)
}

// 加载岗位列表
const postList = ref([])

const loadPost = async () => {
	const resp = await getPostList()

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	postList.value = resp.data || []
}

// 搜索
const handleSearch = () => {
	tableData.value = []
  	pagination.value.current = 1
	pagination.value.total = 0
    loadList()
}

// 选中节点
const selectedKeys = ref([])

const handleNodeSelected = (keys, { node }) => {
	if (keys && keys.length > 0)
	// 选中节点
	{
		searchConfig.value.model.deptIdPath = node.idPath
		loadList()
	} else
	// 取消选中节点
	{
		searchConfig.value.model.deptIdPath = null
		loadList()
	}
}

// 添加/修改/查看
const handleEdit = (type, record) => {
	currentRow.value = record
	editType.value = type
	editOpen.value = true
}

// 删除
const handleDelete = async (id) => {
	const resp = await del(id)

	if (resp.success) {
		message.success('删除成功')
		loadList()
	} else {
		message.error(resp.msg)
	}
}

// 批量删除
const handleBatchDelete = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: `确定删除该所选的 ${tableSelectedRowKeys.value.length} 项？`,
  	})

	if (!confirmResult) {
		return
	}

	const resp = await batchDel(tableSelectedRowKeys.value)

	if (resp.success) {
		message.success('删除成功')
		loadList()
	} else {
		message.error(resp.msg)
	}
}

// 重置
const handleReset = () => {
    searchConfig.value = getSearchConfig()
    pagination.value.current = 1
    pagination.value.pageSize = pageSize

	selectedKeys.value = []

	// 重置排序
	sorter.value = {
		sortColum: '',
		sortOrder: '',
	}
	setSorterState({
		columnKey: null,
		order: null,
	})

    loadList()
}

// 表格选择
const tableSelectedRowKeys = ref([])
const rowSelection = {
	selectedRowKeys: tableSelectedRowKeys,
	onChange: (selectedRowKeys, selectedRows) => {
		tableSelectedRowKeys.value = selectedRowKeys
	},
	getCheckboxProps: record => ({
		// 禁用 id 为 1 的用户
    	disabled: record.id === '1',
  }),
}

// 修改分页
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

        setSorterState({
            columnKey: sorters.columnKey,
            order: sorters.order,
        })
    } else {
        sorter.value.sortColum = ''
        sorter.value.sortOrder = ''

        setSorterState({
            columnKey: null,
            order: null,
        })
    }

	loadList()
}

// 重置密码
const handleResetPwd = async (record) => {
	password.value = ''
}

// 重置密码保存
const handleResetPwdSave = async (id) => {
	if (!password.value || password.value.trim() === '') {
		message.error('请输入新密码')
		return
	}

	const resp = await resetPwd({
		id: id,
		password: password.value,
	})

	if (resp.success) {
		Modal.success({
		    title: '重置密码成功',
		})
		password.value = ''
	} else {
		message.error(resp.msg)
	}
}

// 修改是否禁用
const handleUpdateIsDisable = async (record) => {
	const resp = await updateIsDisable({
		id: record.id,
		isDisable: record.isDisable
	})

	if (!resp.success) {
		loadList()
		message.error(resp.msg)
		return
	}

	message.success('操作成功')
}

// 是否渲染部门树（等面板完全展开后再渲染，避免过渡期间内容被挤压）
const showTree = ref(true)

// 监听展开状态变化：收起时立即隐藏树，展开时先不渲染，等 transitionend 再渲染
watch(deptPanelCollapsed, (collapsed) => {
	if (!collapsed) {
		// 收起：立即隐藏树，避免收起过程中树还占着宽度被压缩
		showTree.value = false
	} else {
		// 动画过渡完后再渲染数据
		setTimeout(() => {
			showTree.value = true
		}, 300);
	}
})
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 5px);
	display: flex;
}

.container-left, .container-right {
	background-color: #fff;
	border-radius: 5px;
	border: 1px solid #dfe2e8;
}

.container-left {
	margin-right: 15px;
	height: 100%;
	position: relative;
	transition: width 0.5s ease;
}

.container-right {
	padding: 10px;
	width: 510px;
	height: 100%;
	position: relative;
	flex: 1;
	min-width: 0;
}

.container-header {
	padding: 0 10px;
	width: 100%;
	height: 40px;
	border-bottom: 1px solid #dfe2e8;
	font-size: 18px;
	line-height: 40px;
	color: #484848;
	display: flex;
  	align-items: center;
}

.container-content {
	padding: 10px;
	height: calc(100% - 40px);
	overflow-y: scroll;
}

/* 收缩控制按钮样式 */
.container-collapse-btn {
	width: 12px;
	height: 48px;
	position: absolute;
	top: 50%;
	right: -12px;
	transform: translateY(-50%);
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #fff;
	border: 1px solid #dfe2e8;
	border-left: none;
	border-radius: 0 4px 4px 0;
	color: #8c8c8c;
	cursor: pointer;
	z-index: 10;
	transition: left 0.2s ease, color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
	user-select: none;
	box-shadow: 2px 0 4px rgba(0, 0, 0, 0.04);
}

.container-collapse-btn.is-collapsed {
	left: 10px;
}

.container-collapse-btn:hover {
	color: #2f54eb;
	border-color: #2f54eb;
	background-color: #f0f5ff;
}

/* 修改滚动条样式 */
.ls-antd-table :deep(.ant-table-body),
.ls-antd-table :deep(.ant-table-content) {
	scrollbar-color: auto;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar {
	width: 6px;
	height: 6px;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar-track,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar-track {
	background: transparent;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar-thumb,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar-thumb {
	background: transparent;
	border-radius: 3px;
	transition: background-color 0.2s;
}

.ls-antd-table:hover :deep(.ant-table-body)::-webkit-scrollbar-thumb,
.ls-antd-table:hover :deep(.ant-table-content)::-webkit-scrollbar-thumb {
	background: rgba(0, 0, 0, 0.2);
}

/* Firefox 不改变滚动条宽度，避免表头与表体的宽度补偿不一致 */
@supports (-moz-appearance: none) {
	.ls-antd-table :deep(.ant-table-body),
	.ls-antd-table :deep(.ant-table-content) {
		scrollbar-color: transparent transparent;
	}

	.ls-antd-table:hover :deep(.ant-table-body),
	.ls-antd-table:hover :deep(.ant-table-content) {
		scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
	}
}

@media (max-width: 768px) {
	.container {
		padding: 8px;
		height: auto;
		min-height: calc(100% - 5px);
		flex-direction: column;
		box-sizing: border-box;
	}

	.container-left {
		width: 100% !important;
		height: auto !important;
		max-height: 250px;
		margin-right: 0;
		margin-bottom: 10px;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		overflow: hidden;
		box-sizing: border-box;
		transition: max-height 0.25s ease;
	}

	.container-left.is-mobile-collapsed {
		max-height: 40px;
	}

	.container-header {
		height: 40px;
		padding: 0 48px 0 10px;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.container-content {
		height: auto;
		max-height: 210px;
		overflow-y: auto;
		box-sizing: border-box;
	}

	.container-collapse-btn {
		top: 20px;
		right: 8px;
		width: 28px;
		height: 28px;
		border: 1px solid #dfe2e8;
		border-radius: 50%;
		transform: translateY(-50%);
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
	}

	.container-right {
		width: 100% !important;
		height: auto;
		min-height: 0;
		padding: 8px;
		flex: none;
		overflow: visible;
		box-sizing: border-box;
	}

	.search-row {
		margin-right: 0 !important;
		margin-left: 0 !important;
		row-gap: 8px;
	}

	.search-row > :deep(.ant-col) {
		flex: 0 0 100%;
		max-width: 100%;
		padding-right: 0 !important;
		padding-left: 0 !important;
	}

	.search-row :deep(.ant-input-group-wrapper) {
		width: 100% !important;
	}

	.search-row :deep(.ant-form-item) {
		margin-bottom: 0;
	}

	.search-row :deep(.ant-form-item-row) {
		flex-wrap: nowrap;
	}

	.search-row :deep(.ant-form-item-control) {
		min-width: 0;
	}

	.search-row :deep(.ant-form-item-control .ant-select) {
		width: 100% !important;
	}

	.container-right > :deep(.ant-table-wrapper) {
		width: 100%;
		max-width: 100%;
	}

	.container-right :deep(.ant-pagination) {
		justify-content: flex-end;
		flex-wrap: wrap;
		row-gap: 8px;
	}
}
</style>
