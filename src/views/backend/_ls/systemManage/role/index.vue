<template>
    <div class="container">
		<div class="container-left">
			<div class="container-header">
				<div class="container-header-marker"></div>
				角色列表
			</div>
			<div class="container-content">
				<a-row :gutter="20" class="role-search-row">
            		<a-col>
						<a-form-item label="ID">
		                    <a-input v-model:value="searchParams.id" />
		                </a-form-item>
					</a-col>
					<a-col>
						<a-form-item label="角色名称">
		                    <a-input v-model:value="searchParams.roleName" />
		                </a-form-item>
					</a-col>
					<a-col>
						<a-form-item>
							<a-button type="primary" @click="handleSearch" :loading="loading"><template #icon><SearchOutlined /></template>搜索</a-button>
		                	<a-button @click="handleReset" style="margin-left: 10px"><template #icon><ReloadOutlined /></template>重置</a-button>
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
							v-permission="'lspk:ls:role:add'"
							type="primary"
							@click="handleEdit('add')"
						><PlusOutlined />新建</a-button>
						<a-button
							v-permission="'lspk:ls:role:get'"
							type="primary"
							title="查看"
							@click="handleEdit('view')"
							:disabled="!isCheckTableRow()"
						><EyeOutlined />查看</a-button>
		                <a-button
							v-permission="'lspk:ls:role:update'"
							type="primary"
							title="编辑"
							@click="handleEdit('update')"
							:disabled="!isCheckTableRow()"
						><EditOutlined />编辑</a-button>
	                    <a-button
							v-permission="'lspk:ls:role:delete'"
							type="primary"
							danger
							@click="handleDelete()"
							:disabled="!isCheckTableRow()"
						><DeleteOutlined />删除</a-button>
		                <a-button
							v-permission="'lspk:ls:role:addUser'"
							type="primary"
							@click="handleUser()"
							:disabled="!isCheckTableRow()"
						><UserOutlined />分配用户</a-button>
		            </template>
		        </LSTableOperator>

				<!-- 添加 row-key 优化渲染性能，确保行状态不丢失 -->
		        <AntdTable
		            row-key="id"
		            v-model:wrapperRef="tableRef"
		            bordered
		            size="small"
		            :columns="tableColumnsConfig"
		            :data-source="tableData"
		            :pagination="pagination"
		            :loading="loading"
		            :scroll="{
		                x: 100,
						y: tableHeight
		            }"
		            :rowClassName="rowClassName"
		            @change="handleTableChange"
		            @rowClick="handleRowClick"
		        >
					<template #bodyCell="{ column: { key, dataIndex }, record, text }">
				        <template
							v-if="dataIndex === 'roleName'"
				          	v-for="(fragment, i) in text.toString().split(new RegExp(`(?<=${searchParams[dataIndex]})|(?=${searchParams[dataIndex]})`, 'i'))"
				        >
				          	<mark
				            	v-if="fragment === searchParams[dataIndex]"
				            	:key="i"
				            	class="highlight"
				          	>
				            	{{ fragment }}
				          	</mark>
			          		<template v-else>{{ fragment }}</template>
				        </template>
					</template>
					<template #dataScope="{ value }">
						<template v-if="value === '1'">全部</template>
						<template v-if="value === '2'">本部门及以下</template>
						<template v-if="value === '3'">本部门</template>
						<template v-if="value === '4'">本人</template>
		            </template>
					<template #isAllowLoginBackend="{ record }">
						<a-tag v-if="record.isAllowLoginBackend === '1'" color="blue">是</a-tag>
						<a-tag v-else color="red">否</a-tag>
		            </template>
					<template #isDisable="{ record }">
						<a-tag v-if="record.isDisable === '1'" color="blue">是</a-tag>
						<a-tag v-else color="red">否</a-tag>
		            </template>
		        </AntdTable>
			</div>
		</div>

		<div class="container-right">
			<div class="container-right-top">
				<div class="container-header">
					<div class="container-header-marker"></div>
					<span>权限</span>
					<div class="container-header-btn">
						<a-input
							placeholder="输入菜单名称进行搜索"
							@search="() => {}"
							size="small"
							style="margin-left: 25px;width: 200px;"
						>
							<template #suffix>
								<SearchOutlined />
					      </template>
						</a-input>
						<a-button
							type="primary"
							size="small"
							:loading="permissionLoading"
							@click="loadMenuTree()"
							style="margin-left: 10px"
						>
							<template #icon><ReloadOutlined /></template>刷新
						</a-button>
						<a-button
							v-permission="'lspk:ls:role:permission'"
							type="primary"
							size="small"
							:loading="permissionLoading"
							:disabled="!isCheckTableRow() || currentRow?.id === '1'"
							@click="handleSaveRoleMenu"
							style="margin-left: 10px"
						>
							<template #icon><SaveOutlined /></template>保存
						</a-button>
					</div>
				</div>
				<div class="container-content">
					<a-tree
					    checkable
						checkStrictly
						:disabled="!isCheckTableRow() || currentRow?.id === '1'"
						:fieldNames="fieldNames"
					    :treeData="treeData"
						v-model:expandedKeys="expandedKeys"
					    v-model:selectedKeys="selectedKeys"
					    v-model:checkedKeys="checkedKeys"
						@check="handleTreeCheck"
					  >
					    <!-- <template #title="{ title, key }">
					      <span v-if="key === '0-0-1-0'" style="color: #1890ff">{{ title }}</span>
					      <template v-else>{{ title }}</template>
					    </template> -->
					</a-tree>
				</div>
			</div>
			<div class="container-right-bottom">
				<div class="container-header">
					<div class="container-header-marker"></div>
					<span>用户列表</span>
					<span class="container-header-desc">(共 {{ userPagination.total }} 条，已选择 {{ userTableSelectedRowKeys.length }} 条)</span>
					<div class="container-header-btn">
						<a-button
							type="link"
							size="small"
							:loading="userLoading"
							:disabled="userTableSelectedRowKeys.length === 0"
							@click="() => {
								userTableSelectedRowKeys = []
							}"
							style="margin-left: 10px"
						>
							<template #icon><ClearOutlined /></template>清空选择
						</a-button>
						<a-button
							v-permission="'lspk:ls:role:deleteUser'"
							size="small"
							danger
							:loading="userLoading"
							:disabled="userTableSelectedRowKeys.length === 0"
							@click="handleBatchDeleteUserRole"
							style="margin-left: 20px"
						>
							<template #icon><DeleteOutlined /></template>批量移除
						</a-button>
					</div>
				</div>
				<div class="container-content container-content-wrapper">
					<div ref="bottomTableWrapper" class="container-content-wrapper-table">
						<AntdTable
							row-key="id"
				            bordered
				            size="small"
				            :columns="userTableColumns"
				            :dataSource="userTableData"
				            :pagination="userPagination"
				            :loading="userLoading"
				            :scroll="{
				                x: 100,
								y: bottomTableScrollY
				            }"
				            @change="handleUserTableChange"
			            	rowClassName="table-row-user"
							:rowSelection="rowSelection"
			            	@rowClick="handleUserRowClick"
				        >
							<template #bodyCell="{ column: { key, dataIndex }, record, text }">
						        <template v-if="dataIndex === 'name' || dataIndex === 'account'">
									<template
							          	v-for="(fragment, i) in text.toString().split(new RegExp(`(?<=${userSearchParams[dataIndex]})|(?=${userSearchParams[dataIndex]})`, 'i'))"
							        >
							          	<mark
							            	v-if="fragment === userSearchParams[dataIndex]"
							            	:key="i"
							            	class="highlight"
							          	>
							            	{{ fragment }}
							          	</mark>
						          		<template v-else>{{ fragment }}</template>
							        </template>
								</template>
								<template v-else-if="dataIndex === 'action'">
									<LSActionCell>
										<a-button type="link" size="small" title="查看" @click.stop="handleUserView(record)"><EyeOutlined /></a-button>
									</LSActionCell>
								</template>
							</template>
							<template #customFilterDropdown="{ setSelectedKeys, selectedKeys, column }">
								<div style="padding: 8px">
									<a-input
										ref="searchInput"
						          		:placeholder="`搜索 ${column.title}`"
						          		:value="selectedKeys[0]"
										@change="e => setSelectedKeys(e.target.value ? [e.target.value] : [])"
										size="small"
						          		style="width: 188px; margin-bottom: 8px; display: block"
						        	/>
							        <a-button
							          	type="primary"
							          	size="small"
										@click="handleUserSearch(selectedKeys, column.dataIndex)"
							          	style="width: 90px; margin-right: 8px"
							        ><template #icon><SearchOutlined /></template>搜索</a-button>
					        		<a-button size="small" style="width: 90px" @click="handleUserReset(selectedKeys, column.dataIndex)">重置</a-button>
								</div>
							</template>
							<template #customFilterIcon="{ filtered }">
								<SearchOutlined :style="{ color: filtered ? '#108ee9' : '#666' }" />
							</template>
				        </AntdTable>
					</div>
				</div>
			</div>
		</div>
    </div>
    <Edit
        :id="currentRow?.id"
        :roleName="currentRow?.name"
        :type="editType"
        v-model:open="editOpen"
        @refresh="handleSearch"
    />
	<UserModel
        :id="currentRow?.id"
        :roleName="currentRow?.roleName"
        v-model:open="userOpen"
        @refresh="loadUserListByRoleId"
    />
	<UserEdit
        :id="currentUserId"
        type="view"
        v-model:open="userEditOpen"
        @refresh="() => {}"
    />
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount, onActivated, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 表格配置
import { tableColumns, tableColumnsConfig, getColumnByKey, sorterState, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'
import { confirmModal } from '@/utils/_ls/antd'
import { getParentKeys } from '@/utils/_ls/tree'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'

// 接口
import { getPage, del } from '@/api/backend/_ls/systemManage/role'
import { getPage as getUserPage } from '@/api/backend/_ls/systemManage/user'
import { batchDelete } from '@/api/backend/_ls/systemManage/userRole'
import { getTree } from '@/api/backend/_ls/systemManage/menu'
import { getMenuIdListByRoleId, saveRoleMenuByRoleId } from '@/api/backend/_ls/systemManage/roleMenu'

// 组件
import { AntdTable, LSTableOperator } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import Edit from './components/Edit.vue'
import UserModel from './components/UserModel.vue'
import UserEdit from '../user/components/Edit.vue'

// 路由
const route = useRoute()
const router = useRouter()

// 加载
const loading = ref(false)
const userLoading = ref(false)
const permissionLoading = ref(false)

// ref
const tableRef = ref()
const { tableHeight } = useTableHeight(tableRef, {
	bottom: 50 + 12,
})
const searchInput = ref()

// 当前id
const currentUserId = ref()

// 组件显示开关
const editOpen = ref(false)
const userOpen = ref(false)
const userEditOpen = ref(false)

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
})

const userPagination = ref({
    // 当前页码
    current: 1,
    // 每页条数
    pageSize: 10,
    // 数据总数
    total: 0,
	showSizeChanger: true,
	showQuickJumper: false,
	// 显示总数
	showTotal: (total, range) => ``,
})

// 排序
const sorter = ref({
    sortColum: '',
    sortOrder: '',
})

const userSorter = ref({
    sortColum: '',
    sortOrder: '',
})

// 搜索条件
const searchParams = ref({})
const userSearchParams = ref({})

// 表格数据
const tableData = ref([])
const userTableData = ref([])

// 当前行
const currentRow = ref({})

// 菜单树字段名称名
const fieldNames = {
	key: 'id',
	title: 'menuName',
	children: 'children',
}

// 菜单树数据
const treeData = ref([])
const expandedKeys = ref([])
const selectedKeys = ref([])
const checkedKeys = ref({})

// 用户表格配置
const userTableColumns = computed(() => [
    {
        key: 'id',
		dataIndex: 'id',
        title: 'ID',
        visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
		sortOrder: userSorter.value.sortColum === 'id' ? (userSorter.value.sortOrder === 'asc' ? 'ascend' : 'descend') : null,
	},
    {
        key: 'name',
		dataIndex: 'name',
        title: '名称',
        visible: true,
        align: 'center',
        ellipsis: false,
        sorter: false,
		customFilterDropdown: true,
		onFilter: (value, record) => {},
		onFilterDropdownOpenChange: visible => {
	      	if (visible) {
	        	setTimeout(() => {
	          		searchInput.value.focus()
	        	}, 100);
	      	}
	    },
		filtered: userSearchParams.value.name ? [userSearchParams.value.name] : null,
    },
    {
        key: 'account',
		dataIndex: 'account',
        title: '账号',
        visible: true,
        align: 'center',
        ellipsis: false,
        sorter: false,
		customFilterDropdown: true,
		onFilter: (value, record) => {},
		onFilterDropdownOpenChange: visible => {
	      	if (visible) {
	        	setTimeout(() => {
	          		searchInput.value.focus()
	        	}, 100);
	      	}
	    },
		filtered: userSearchParams.value.account ? [userSearchParams.value.account] : null,
    },
	{
		key: 'action',
		className: 'ls-action-column',
		dataIndex: 'action',
		title: '查看',
		align: 'center',
        width: 50,
	},
])

// 初始化
onActivated(() => {
    loadList()
    loadMenuTree()
})

onMounted(() => {
    loadList()
    loadMenuTree()
})

// 卸载组件
onBeforeUnmount(() => {})

// 加载表格数据
const loadList = async () => {
    loading.value = true
    const params = {
        ...searchParams.value,
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...sorter.value,
    }

    const resp = await getPage(params)

    if (!resp.success) {
        message.error(resp.msg)
    }

    loading.value = false
    pagination.value.total = Number(resp.count) || 0
    tableData.value = resp.data
    currentRow.value = {}
	checkedKeys.value.checked = []
	userTableData.value = []
	userTableSelectedRowKeys.value = []
	userPagination.value.total = 0
}

// 加载菜单树
const loadMenuTree = async () => {
	permissionLoading.value = true
	const resp = await getTree()

	if (!resp.success) {
		message.error(resp.msg)
	}

	treeData.value = resp.data
	permissionLoading.value = false
}

// 加载角色菜单
const loadMenuIdListByRoleId = async (roleId) => {
	if (roleId === '1') {
		checkedKeys.value.checked = []
		return
	}

	permissionLoading.value = true
	const resp = await getMenuIdListByRoleId(roleId)

	if (!resp.success) {
		message.error(resp.msg)
	}

	checkedKeys.value.checked = resp.data || []
	permissionLoading.value = false
}

// 加载角色用户
const loadUserListByRoleId = async (roleId) => {
	if (!roleId) {
		if (currentRow.value.id) {
			roleId = currentRow.value.id
		} else {
			userTableData.value = []
			userPagination.value.total = 0
			return
		}
	}

	userLoading.value = true
	const resp = await getUserPage({
		roleId: roleId,
		pageNum: userPagination.value.current,
		pageSize: userPagination.value.pageSize,
		...userSearchParams.value,
		...userSorter.value,
	})

	if (!resp.success) {
		userLoading.value = false
		message.error(resp.msg)
	}

	userPagination.value.total = Number(resp.count) || 0
	userTableData.value = resp.data || []
	userLoading.value = false
}

// 搜索
const handleSearch = () => {
    pagination.value.current = 1
    loadList()
}

// 添加/修改/查看
const handleEdit = (type) => {
    editType.value = type
    editOpen.value = true
}

// 删除
const handleDelete = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: '确定删除该项？',
  	})

	if (!confirmResult) {
		return
	}

    const resp = await del(currentRow.value.id)

    if (resp.success) {
        message.success('删除成功')
        loadList()
    } else {
        message.error(resp.msg)
    }
}

// 重置
const handleReset = () => {
    // 重置搜索字段
    searchParams.value = {}
    pagination.value.current = 1
    pagination.value.pageSize = pageSize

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

// 用户搜索
const handleUserSearch = (selectedKeys, dataIndex) => {
	userSearchParams.value[dataIndex] = selectedKeys[0]
	userPagination.value.current = 1
	loadUserListByRoleId(currentRow.value.id)
}

// 用户重置
const handleUserReset = (selectedKeys, dataIndex) => {
	selectedKeys[0] = null
	userSearchParams.value[dataIndex] = null
	userPagination.value.current = 1
	loadUserListByRoleId(currentRow.value.id)
}

// 分配用户
const handleUser = (id) => {
	userOpen.value = true
}

// 保存角色菜单
const handleSaveRoleMenu = async () => {
	permissionLoading.value = true
	const resp = await saveRoleMenuByRoleId({
		roleId: currentRow.value.id,
		menuList: checkedKeys.value.checked || [],
	})

	if (resp.success) {
		message.success('保存成功')
	} else {
		message.error(resp.msg)
	}
	permissionLoading.value = false
}

const rowClassName = (record) => {
    // 设置选中行高亮
    return currentRow.value?.id === record.id
        ? 'ant-table-row-selected'
        : ''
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

const handleUserTableChange = (paginations, filters, sorters) => {
    // 分页
    if (ObjectUtils.isNotEmpty(paginations)) {
        userPagination.value.current = paginations.current
        userPagination.value.pageSize = paginations.pageSize
    } else {
        userPagination.value.current = 1
        userPagination.value.pageSize = pageSize
    }

    // 排序
    if (ObjectUtils.isNotEmpty(sorters) && sorters.order) {
        userSorter.value.sortColum = sorters.columnKey
        userSorter.value.sortOrder = sorters.order === 'ascend' ? 'asc' : 'desc'
    } else {
        userSorter.value.sortColum = ''
        userSorter.value.sortOrder = ''
    }
    loadUserListByRoleId(currentRow.value.id)
}

// 表格行点击事件
const handleRowClick = (record, index) => {
    currentRow.value = record

	loadMenuIdListByRoleId(record.id)
	userPagination.value.current = 1
	userPagination.value.pageSize = 10
	userSorter.value.sortColum = ''
	userSorter.value.sortOrder = ''
	userTableSelectedRowKeys.value = []
	loadUserListByRoleId(record.id)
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

// Tree 勾选事件
const handleTreeCheck = (checked, info) => {
    // checkStrictly 模式下 checked 是对象
    let keys = [...checked.checked]
    const nodeKey = info.node[fieldNames.key]

    // 当前操作是勾选
    if (info.checked) {
        // 获取当前节点的所有父节点
        const parentKeys = getParentKeys(treeData.value, nodeKey, fieldNames)

        // 合并父节点
        keys = [...new Set([...keys, ...parentKeys])]
    }
    checkedKeys.value = {
        checked: keys,
        halfChecked: []
    }
}

// 批量删除用户角色
const handleBatchDeleteUserRole = async () => {
	const confirmResult = await confirmModal({
		title: '提示',
	    content: `确定删除所选的 ${userTableSelectedRowKeys.value.length} 项？`,
  	})

	if (!confirmResult) {
		return
	}

	userLoading.value = true
	const resp = await batchDelete({
		roleId: currentRow.value.id,
		userIdList: userTableSelectedRowKeys.value
	})

	if (!resp.success) {
		userLoading.value = false
		message.error(resp.msg)
		return
	}

	message.success('删除成功')
	await loadUserListByRoleId()
	userLoading.value = false
}

// 用户表格行点击事件
const handleUserView = (record) => {
	currentUserId.value = record.id
	userEditOpen.value = true
}

// 动态高度计算
const bottomTableWrapper = ref(null)
const bottomTableScrollY = ref(200)
let resizeObserver = null

const updateTableScrollY = () => {
	const getScrollY = (wrapper) => {
		if (!wrapper) return 200

		// 获取表格容器的可用高度
		const height = wrapper.clientHeight

		// 预留表头、分页栏等空间
		return Math.max(50, height - 40 - 64)
	}

	bottomTableScrollY.value = getScrollY(bottomTableWrapper.value)
}

onMounted(async () => {
	await initResizeObserver()
})

const initResizeObserver = async () => {
	await nextTick()

	updateTableScrollY()

	resizeObserver = new ResizeObserver(() => {
		updateTableScrollY()
	})


	if (bottomTableWrapper.value) {
		resizeObserver.observe(bottomTableWrapper.value)
	}
}

onBeforeUnmount(() => {
	resizeObserver?.disconnect()
	resizeObserver = null
})

// 操作条件

// 当前行是否选中
const isCheckTableRow = () => {
	return ObjectUtils.isNotEmpty(currentRow.value)
}
</script>

<style scoped>
.container {
	margin: 3px 5px 0;
	padding: 10px;
	height: calc(100% - 5px);
	display: flex;
}

.container-left, .container-right-top, .container-right-bottom {
	background-color: #fff;
	border-radius: 5px;
	border: 1px solid #dfe2e8;
}

.container-left {
	margin-right: 10px;
	height: 100%;
	position: relative;
	flex: 1;
	min-width: 0;
}

.container-right {
	width: 510px;
	height: 100%;
}

.container-right-top {
	height: calc(55%);
	overflow-y: auto;
}

.container-right-bottom {
	margin-top: 10px;
	height: calc(45% - 10px);
	overflow-y: auto;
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

.container-header-desc {
	font-size: 12px;
	color: #999;
	margin-left: 5px;
}

.container-header-marker {
	width: 4px;
    height: 16px;
    background-color: #2f54eb;
    border-radius: 2px;
    margin-right: 8px;
}

.container-header-btn {
	height: 100%;
	/* 垂直居中 */
	align-items: center;
	/* 水平居中 */
	justify-content: center;
	/* 居右 */
	margin-left: auto;
}

.container-content {
	padding: 10px;
	height: calc(100% - 40px);
	overflow-y: scroll;
}

.container-content-wrapper {
	flex: 1;
	min-height: 0;
	display: flex;
	flex-direction: column;

	/* 关键：不让内容区域产生滚动条 */
	overflow: hidden;
	box-sizing: border-box;
}

.container-content-wrapper-table {
	flex: 1;
	min-height: 0;
	overflow: hidden;
}

:deep(.ant-table-tbody > .table-row-user:hover) {
  cursor: pointer;
}

@media (max-width: 768px) {
	.container {
		padding: 8px;
		height: auto;
		min-height: calc(100% - 5px);
		flex-direction: column;
		gap: 10px;
		box-sizing: border-box;
	}

	.container-left {
		width: 100%;
		height: auto;
		margin-right: 0;
		flex: none;
		box-sizing: border-box;
	}

	.container-left > .container-content {
		height: auto;
		overflow: visible;
		box-sizing: border-box;
	}

	.role-search-row {
		margin-right: 0 !important;
		margin-left: 0 !important;
		row-gap: 8px;
	}

	.role-search-row > :deep(.ant-col) {
		flex: 0 0 100%;
		max-width: 100%;
		padding-right: 0 !important;
		padding-left: 0 !important;
	}

	.role-search-row :deep(.ant-form-item) {
		margin-bottom: 0;
	}

	.role-search-row :deep(.ant-form-item-row) {
		flex-wrap: nowrap;
	}

	.container-left :deep(.ant-table-body) {
		max-height: 360px;
	}

	.container-right {
		width: 100%;
		height: auto;
		display: flex;
		flex-direction: column;
		gap: 10px;
		box-sizing: border-box;
	}

	.container-right-top {
		width: 100%;
		height: auto;
		max-height: 420px;
		overflow: hidden;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.container-right-top > .container-header {
		height: auto;
		min-height: 40px;
		padding: 8px 10px;
		flex-wrap: wrap;
		gap: 8px;
		line-height: normal;
		box-sizing: border-box;
	}

	.container-right-top .container-header-btn {
		width: 100%;
		height: auto;
		margin-left: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.container-right-top .container-header-btn :deep(.ant-input-affix-wrapper) {
		width: 100% !important;
		margin-left: 0 !important;
	}

	.container-right-top .container-header-btn :deep(.ant-btn) {
		margin-left: 0 !important;
	}

	.container-right-top > .container-content {
		height: auto;
		max-height: 340px;
		overflow-y: auto;
		box-sizing: border-box;
	}

	.container-right-bottom {
		width: 100%;
		height: 520px;
		margin-top: 0;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		box-sizing: border-box;
	}

	.container-right-bottom > .container-header {
		height: auto;
		min-height: 40px;
		padding: 8px 10px;
		flex-wrap: wrap;
		gap: 6px 8px;
		line-height: normal;
		flex-shrink: 0;
		box-sizing: border-box;
	}

	.container-header-desc {
		margin-left: 0;
	}

	.container-right-bottom .container-header-btn {
		width: 100%;
		height: auto;
		margin-left: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.container-right-bottom .container-header-btn :deep(.ant-btn) {
		margin-left: 0 !important;
	}

	.container-right-bottom > .container-content {
		height: auto;
		min-height: 0;
		flex: 1;
		overflow: hidden;
		box-sizing: border-box;
	}
}
</style>
