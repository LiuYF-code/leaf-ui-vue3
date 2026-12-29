<template>
    <div class="container">
        <!-- 搜索区域 -->
        <a-row :gutter="20">
            <a-col>
                <a-form-item label="方法路径">
                    <a-input v-model:value="searchParams.methodPath" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="开始时间">
					<a-range-picker
						v-model:value="startTimeRange"
						format="YYYY月MM日DD"
						valueFormat="YYYY-MM-DD"
					/>
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="结束时间">
					<a-range-picker
						v-model:value="endTimeRange"
						format="YYYY月MM日DD"
						valueFormat="YYYY-MM-DD"
					/>
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="状态">
					<a-select
                        v-model:value="searchParams.status"
						allowClear
                        style="width: 100px;"
                    >
                        <a-select-option value="1">成功</a-select-option>
                        <a-select-option value="0">失败</a-select-option>
                    </a-select>
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="类型">
					<a-select
                        v-model:value="searchParams.type"
						allowClear
                        style="width: 100px;"
                    >
                        <a-select-option value="1">自动</a-select-option>
                        <a-select-option value="2">手动</a-select-option>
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
               		v-permission="'lspk:ls:timedTask:log:delete'"
					type="primary"
					:disabled="tableSelectedRowKeys.length === 0 || batchDeleting"
					:loading="batchDeleting"
					@click="handleBatchDelete"
				>批量删除</a-button>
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
            :rowSelection="rowSelection"
            :rowClassName="rowClassName"
            @change="handleTableChange"
            @rowClick="handleRowClick"
        >
            <template #action="{ record }">
            	<LSActionCell>
	                <a-button
	               		v-permission.disable="'lspk:ls:timedTask:log:get'"
						type="link"
						size="small"
						title="查看"
						@click="handleEdit('view', record.id)"
					><EyeOutlined /></a-button>
	                <a-popconfirm title="确定删除该项？" @confirm="handleDelete(record.id)" @cancel="" ok-text="确定" cancel-text="取消">
	                    <a-button
	               			v-permission.disable="'lspk:ls:timedTask:log:delete'"
							type="link"
							size="small"
							title="删除"
							danger
						><DeleteOutlined /></a-button>
	                </a-popconfirm>
            	</LSActionCell>
            </template>
			<template #status="{ value }">
				<template v-if="value === '0'">失败</template>
				<template v-if="value === '1'">成功</template>
			</template>
			<template #type="{ value }">
				<template v-if="value === '1'">自动</template>
				<template v-if="value === '2'">手动</template>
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
import { ref, computed, onMounted, onBeforeUnmount, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 表格配置
import { tableColumns, tableColumnsConfig, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'
import { confirmModal } from '@/utils/_ls/antd'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableHeight'

// 接口
import { getPage, batchDelete } from '@/api/backend/_ls/systemManage/timedTaskLog'

// 组件
import { AntdTable, LSTableOperator } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import Edit from './components/Edit.vue'

// 路由
const route = useRoute()
const router = useRouter()

const id = route.params.id

// 加载
const loading = ref(false)
const batchDeleting = ref(false)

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

// 当前行
const currentRow = ref({})

// 表格勾选
const tableSelectedRowKeys = ref([])
const rowSelection = computed(() => ({
    selectedRowKeys: tableSelectedRowKeys.value,
    onChange: (selectedRowKeys) => {
        tableSelectedRowKeys.value = selectedRowKeys
    }
}))

const startTimeRange = ref([])
const endTimeRange = ref([])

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
		timedTaskId: id,
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...sorter.value,
    }

	if (startTimeRange.value.length === 2) {
		params.startTimeStart = startTimeRange.value[0]
		params.startTimeEnd = startTimeRange.value[1]
	}

	if (endTimeRange.value.length === 2) {
		params.endTimeStart = endTimeRange.value[0]
		params.endTimeEnd = endTimeRange.value[1]
	}

    const resp = await getPage(params)

    if (!resp.success) {
        message.error(resp.msg)
    }

    loading.value = false
    pagination.value.total = Number(resp.count) || 0
    tableData.value = resp.data
    currentRow.value = {}
    tableSelectedRowKeys.value = []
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
    const resp = await batchDelete([id])

    if (resp.success) {
        message.success('删除成功')
        loadList()
    } else {
        message.error(resp.msg)
    }
}

// 批量删除
const handleBatchDelete = async () => {
    const ids = [...tableSelectedRowKeys.value]

    if (!ids.length) {
        return
    }

    const confirmResult = await confirmModal({
        title: '提示',
        content: `确定删除选中的 ${ids.length} 条日志吗？`,
    })

    if (!confirmResult) {
        return
    }

    batchDeleting.value = true

    try {
        const resp = await batchDelete(ids)

        if (!resp.success) {
            message.error(resp.msg)
            return
        }

        message.success('删除成功')
        tableSelectedRowKeys.value = []

        // 当前页数据全部删除后返回上一页
        if (tableData.value.length === ids.length && pagination.value.current > 1) {
            pagination.value.current--
        }

        await loadList()
    } finally {
        batchDeleting.value = false
    }
}

// 重置
const handleReset = () => {
    // 重置搜索字段
    searchParams.value = {}
	startTimeRange.value = []
	endTimeRange.value = []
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
