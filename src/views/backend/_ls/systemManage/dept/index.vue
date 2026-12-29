<template>
    <div class="container">
        <!-- 搜索区域 -->
        <a-row :gutter="20">
            <a-col>
                <a-form-item label="部门名称">
                    <a-input v-model:value="searchParams.deptName" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="负责人">
                    <a-select
					    v-model:value="searchParams.managerId"
					    style="width: 200px"
						showSearch
						allowClear
						:autoClearSearchValue="false"
						:filterOption="false"
						@search="(search) => {
							userPagination.pageNum = 1
							userSearchParams.name = search
							loadUserList()
						}"
				  	>
						<a-select-option v-for="value in userList" :value="value.value">{{ value.label }}({{value.value}})</a-select-option>
						<!-- 自定义下拉选项渲染 -->
						<template #dropdownRender="{ menuNode }">
							<component :is="menuNode" />

							<div class="pagination" @mousedown.prevent>
								<a-pagination
									v-model:current="userPagination.pageNum"
									v-model:pageSize="userPagination.pageSize"
									:total="userPagination.total"
									size="small"
									:show-size-changer="false"
									@change="loadUserList"
						    	/>
							</div>
						</template>
					</a-select>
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
                    v-permission="'lspk:ls:dept:add'"
                    type="primary"
                    @click="handleEdit('add', null)"
                ><PlusOutlined />新建</a-button>
            </template>
        </LSTableOperator>

        <!-- 添加 row-key 优化渲染性能，确保行状态不丢失 -->
        <AntdTable
            row-key="id"
			v-model:wrapperRef="tableRef"
            bordered
            size="small"
            :columns="tableColumnsConfig"
            :data-source="filterTableData"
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
            <template #action="{ record }">
            	<LSActionCell>
	                <a-button
	                    v-permission.disable="'lspk:ls:dept:get'"
	                    type="link"
	                    size="small"
	                    title="查看"
	                    @click="handleEdit('view', record.id)"
	                ><EyeOutlined /></a-button>
	                <a-button
	                    v-permission.disable="'lspk:ls:dept:update'"
	                    type="link"
	                    size="small"
	                    title="编辑"
	                    @click="handleEdit('update', record.id)"
	                ><EditOutlined /></a-button>
	                <a-popconfirm title="确定删除该项？" @confirm="handleDelete(record.id)" @cancel="" ok-text="确定" cancel-text="取消">
	                    <a-button
	                        v-permission.disable="'lspk:ls:dept:delete'"
	                        type="link"
	                        size="small"
	                        title="删除"
	                        danger
	                    ><DeleteOutlined /></a-button>
	                </a-popconfirm>
					<a-button
	                    v-permission.disable="'lspk:ls:dept:add'"
	                    type="link"
	                    size="small"
	                    @click="handleEdit('add', record.id)"
	                >[添加下级]</a-button>
            	</LSActionCell>
            </template>
            <template #isDisable="{ record, value }">
                <a-tag v-if="value === '1'" color="green">是</a-tag>
                <a-tag v-else color="red">否</a-tag>
            </template>
        </AntdTable>
    </div>
    <Edit
        :id="currentId"
        :type="editType"
		:parentId="parentId"
        v-model:open="editOpen"
        @refresh="handleSearch"
    />
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount, onActivated } from 'vue'
import { message } from 'ant-design-vue'

// 表格配置
import { tableColumns, tableColumnsConfig, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'

// 接口
import { getTree, del } from '@/api/backend/_ls/systemManage/dept'
import { getPage as getUserPage } from '@/api/backend/_ls/systemManage/user'

// 组件
import { AntdTable, LSTableOperator } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import Edit from './components/Edit.vue'

// 加载
const loading = ref(false)

// ref
const tableRef = ref(null)
let { tableHeight } = useTableHeight(tableRef, {
	bottom: 50,
})

// 当前id
const currentId = ref()

// 组件显示开关
const editOpen = ref(false)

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

// 排序
const sorter = ref({
    sortColum: '',
    sortOrder: '',
})

// 搜索条件
const searchParams = ref({})

// 表格数据
const tableData = ref([])
const filterTableData = ref([])

// 当前行
const currentRow = ref({})

// 父ID
const parentId = ref()

// 初始化
onActivated(() => {
    loadList()
	loadUserList()
})

onMounted(() => {
    loadList()
	loadUserList()
})

// 卸载组件
onBeforeUnmount(() => {})

// 加载表格数据
const loadList = async () => {
    loading.value = true
    const params = {
        // ...searchParams.value,
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...sorter.value,
    }

    const resp = await getTree(params)

    if (!resp.success) {
        message.error(resp.msg)
    }

    loading.value = false
    pagination.value.total = Number(resp.count) || 0
    tableData.value = resp.data

	// 过滤
	filterTableData.value = filterTree(tableData.value, searchParams.value.deptName, searchParams.value.managerId)

    currentRow.value = {}
}

/**
 * 树结构模糊搜索
 * 规则：
 * 1. 当前节点命中 → 保留
 * 2. 子节点命中 → 父节点保留
 * 3. 未命中且无命中子节点 → 丢弃
 */
const filterTree = (treeData, deptName, managerId) => {
  	const dfs = (nodes) => {
  	  const result = []

  	  for (const node of nodes || []) {
  	    // 当前节点是否匹配
  	    let selfMatched = true

		if (deptName && deptName !== '') {
			selfMatched = node.deptName?.toLowerCase().includes(deptName)
		}

		if (managerId && managerId !== null) {
			selfMatched = node.managerId === managerId
		}

  	    // 继续查找匹配的子节点
  	    let children = dfs(node.children || [])

  	    if (selfMatched || children.length > 0) {
  	      	result.push({
  	      	  	...node,
  	      	  	children,
  	      	})
  	    }
  	  }
  	  return result
  	}

  	return dfs(treeData)
}

// 加载用户列表
const userList = ref([])
const userPagination = ref({
	// 当前页码
	pageNum: 1,
	// 每页条数
  	pageSize: 50,
	// 数据总数
  	total: 0,
})
const userSearchParams = ref({})

const loadUserList = async () => {
	userList.value = []
	const params = {
		PageNum: userPagination.value.pageNum,
		PageSize: userPagination.value.pageSize,
		...userSearchParams.value
	}
	const resp = await getUserPage(params)

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	userPagination.value.total = resp.count
	userList.value = resp.data.map(item => ({
		label: item.name,
		value: item.id,
	}))
}

// 搜索
const handleSearch = () => {
    pagination.value.current = 1
    loadList()
}

// 添加/修改/查看
const handleEdit = (type, id) => {
    currentId.value = id
    editType.value = type

	if (type === 'add') {
		if (id) {
			parentId.value = id
		} else {
			parentId.value = null
		}
	}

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

// 表格行点击事件
const handleRowClick = (record, index) => {
    currentRow.value = record
}
</script>

<style scoped>
.container {
    margin: 3px 5px 0;
    padding: 10px;
    background-color: #fff;
    border-radius: 5px;
}
</style>
