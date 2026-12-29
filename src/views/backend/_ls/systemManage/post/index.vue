<template>
    <div class="container">
        <!-- 搜索区域 -->
        <a-row :gutter="20">
            <a-col>
                <a-form-item label="岗位名称">
                    <a-input v-model:value="searchParams.postName" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="是否禁用">
                    <a-select v-model:value="searchParams.isDisable" placeholder="全部" allowClear style="width: 80px;">
                        <a-select-option value="1">是</a-select-option>
                        <a-select-option value="0">否</a-select-option>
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
                    v-permission="'lspk:ls:post:add'"
                    type="primary"
                    @click="handleEdit('add', null)"
                ><PlusOutlined />新建</a-button>
				<a-button
					v-permission="'lspk:ls:post:sort'"
					type="primary"
					@click="handleSort('up')"
				><UpOutlined />上移</a-button>
                <a-button
					v-permission="'lspk:ls:post:sort'"
					type="primary"
					@click="handleSort('down')"
				><DownOutlined />下移</a-button>
				<a-button
					v-permission="'lspk:ls:post:sort'"
					type="primary"
					@click="handleSort('top')"
				><VerticalAlignTopOutlined />移到顶部</a-button>
                <a-button
					v-permission="'lspk:ls:post:sort'"
					type="primary"
					@click="handleSort('bottom')"
				><VerticalAlignBottomOutlined />移到底部</a-button>
            </template>
        </LSTableOperator>

        <!-- 添加 row-key 优化渲染性能，确保行状态不丢失 -->
        <AntdTable
			:key="tableKey"
            row-key="id"
			v-model:wrapperRef="tableRef"
            bordered
            size="small"
			class="sortable-table"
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
			@init="sortable.init()"
        >
            <template #action="{ record }">
                <a-button
                    v-permission.disable="'lspk:ls:post:get'"
                    type="link"
                    size="small"
                    title="查看"
                    @click="handleEdit('view', record.id)"
                ><EyeOutlined /></a-button>
                <a-button
                    v-permission.disable="'lspk:ls:post:update'"
                    type="link"
                    size="small"
                    title="编辑"
                    @click="handleEdit('update', record.id)"
                ><EditOutlined /></a-button>
                <a-popconfirm title="确定删除该项？" @confirm="handleDelete(record.id)" @cancel="" ok-text="确定" cancel-text="取消">
                    <a-button
                        v-permission.disable="'lspk:ls:post:delete'"
                        type="link"
                        size="small"
                        title="删除"
                        danger
                    ><DeleteOutlined /></a-button>
                </a-popconfirm>
				<a-button
					class="row-drag-handle"
					type="text"
					size="small"
					title="按住拖动排序"
					aria-label="拖动排序"
					@click.stop
				><HolderOutlined /></a-button>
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
        v-model:open="editOpen"
        @refresh="handleSearch"
    />
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 表格配置
import { tableColumns, tableColumnsConfig, getColumnByKey, sorterState, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'
import { useSortable } from '@/hooks/_ls/useSortable'

// 接口
import { getPage, del, sort } from '@/api/backend/_ls/systemManage/post'

// 组件
import { AntdIcon, AntdTable, LSTableOperator } from '@/components/_ls/ls-components'
import Edit from './components/Edit.vue'

// 路由
const route = useRoute()
const router = useRouter()

// 加载
const loading = ref(false)

// ref
const tableRef = ref(null)
let { tableHeight } = useTableHeight(tableRef, {
	bottom: 50,
})
const tableKey = ref(0)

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

// 当前行
const currentRow = ref({})

// 拖拽排序
const sortable = useSortable('.sortable-table .ant-table-tbody', (oldIndex, newIndex) => {
	const movedItem = tableData.value[oldIndex - 1]
	const targetItem = tableData.value[newIndex - 1]
	handleUpdateSort(movedItem.id, targetItem.sort)
}, null)

// 初始化
onActivated(() => {
    loadList()
})

onMounted(() => {
    loadList()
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

// 排序
const handleSort = async (type) => {
	const index = currentRow.value ? tableData.value.findIndex(item => item.id === currentRow.value.id) : null
	console.log('handleSort => ', index, type)
	if ((!index && index !== 0) || index === -1) {
		message.warning('请选择表格行')
		return
	}

	let newSort = null
	switch (type) {
        case 'up':
            if (index === 0) {
                if (pagination.value.current === 1) {
                    message.warning('这已经是第一条数据')
                    return
                }
				// 请求上一页数据最后一条数据
				const resp = await getPage({
					...searchParams.value,
					pageNum: pagination.value.current - 1,
					pageSize: pagination.value.pageSize,
				})

				if (!resp.success) {
					message.error(resp.msg)
					return
				}

				newSort = resp.data ? resp.data[resp.data.length - 1].sort : null
            } else {
                newSort = tableData.value[index - 1].sort;
            }
            break
        case 'down':
            if (index === tableData.value.length - 1) {
                if (pagination.value.current === Math.ceil(pagination.value.total / pagination.value.pageSize)) {
                    message.warning('这已经是最后一条数据')
                    return
                }
                // 请求下一页第一条数据
				const resp = await getPage({
					...searchParams.value,
					pageNum: pagination.value.current + 1,
					pageSize: pagination.value.pageSize,
				})

				if (!resp.success) {
					message.error(resp.msg)
					return
				}

				newSort = resp.data ? resp.data[0].sort : null
            } else {
                newSort = tableData.value[index + 1].sort
            }
            break
        case 'top':
            if (index !== 0) {
                newSort = tableData.value[0].sort;
            }
            break
        case 'bottom':
            if (index !== tableData.value.length - 1) {
                newSort = tableData.value[tableData.value.length - 1].sort
            }
            break
    }
	// console.log('处理排序 => ', newSort)

    handleUpdateSort(tableData.value[index].id, newSort)
}

// 更新排序
const handleUpdateSort = async (id, newSort) => {
    if (!id || !newSort) return

	// 记录滚动位置
    const scrollEl = getTableScrollEl()
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0

	const resp = await sort({
		id: id,
		newSort: newSort,
	})

	if (!resp.success) {
		message.error(resp.msg)
		return
	}

	message.success('排序成功')
	await loadList()

	// 如果排序后排序行还存在当前页，则保持选中
	if (tableData.value.some(item => item.id === id)) {
		currentRow.value = tableData.value.find(item => item.id === id)
	}

	// 重建表格，解决拖拽排序后表格渲染顺序和接口响应顺序不符的问题
	tableKey.value++

	// 等 DOM 更新完成后恢复滚动位置
    await nextTick()
    const scrollElAfter = getTableScrollEl()
    if (scrollElAfter) {
        scrollElAfter.scrollTop = savedScrollTop
    }
}

// 获取当前表格滚动容器
const getTableScrollEl = () => {
    return tableRef.value?.$el?.querySelector('.ant-table-body') || document.querySelector('.sortable-table .ant-table-body')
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
