<template>
    <div class="container">
        <!-- 搜索区域 -->
        <a-row :gutter="20">
            <a-col>
                <a-form-item label="配置键">
                    <a-input v-model:value="searchParams.configKey" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="配置值">
                    <a-input v-model:value="searchParams.configValue" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="配置描述">
                    <a-input v-model:value="searchParams.configDesc" />
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="配置类型">
					<a-select v-model:value="searchParams.configType" placeholder="全部" allowClear style="width: 100px;">
        				<a-select-option value="1">文本</a-select-option>
        				<a-select-option value="2">开关</a-select-option>
        				<a-select-option value="3">文件</a-select-option>
        				<a-select-option value="4">图片</a-select-option>
        			</a-select>
                </a-form-item>
            </a-col>
            <a-col>
                <a-form-item label="访问等级">
					<a-select v-model:value="searchParams.accessLevel" placeholder="全部" allowClear style="width: 100px;">
        				<a-select-option value="1">不可访问</a-select-option>
        				<a-select-option value="2">后台</a-select-option>
        				<a-select-option value="3">公开</a-select-option>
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
					v-permission.disable="'lspk:ls:config:add'"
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
            :data-source="tableData"
            :pagination="pagination"
            :loading="loading"
            :scroll="{
                x: 100,
                y: tableHeight
            }"
            :rowClassName="rowClassName"
            @change="handleTableChange"
            @rowClick="handleRowClick">
            <template #action="{ record }">
            	<LSActionCell>
	                <a-button
						v-permission.disable="'lspk:ls:config:get'"
						type="link"
						size="small"
						title="查看"
						@click="handleEdit('view', record.id)"
					><EyeOutlined /></a-button>
	                <a-button
						v-permission.disable="'lspk:ls:config:update'"
						type="link"
						size="small"
						title="编辑"
						@click="handleEdit('update', record.id)"
					><EditOutlined /></a-button>
	                <a-popconfirm title="确定删除该项？" @confirm="handleDelete(record.id)" @cancel="" ok-text="确定" cancel-text="取消">
	                    <a-button
							v-permission.disable="'lspk:ls:config:delete'"
							type="link"
							size="small"
							title="删除"
							danger
						><DeleteOutlined /></a-button>
	                </a-popconfirm>
            	</LSActionCell>
            </template>
			<template #configValue="{ record, value }">
                <template v-if="record.configType === '1'">{{ value }}</template>
                <template v-if="record.configType === '2'">
					<span v-if="value === '1'" style="color: green;">是</span>
					<span v-else style="color: red;">否</span>
				</template>
				<template v-if="record.configType === '3'">
					<a-button type="link" size="small" @click="handleEdit('view', record.id)">点击查看</a-button>
				</template>
				<template v-if="record.configType === '4'">
					<a-image v-if="value && value !== ''" :width="64" :src="value" />
					<template v-else>{{ value }}</template>
				</template>
            </template>
			<template #configType="{ record, value }">
                <a-tag v-if="value === '1'">文本</a-tag>
                <a-tag v-if="value === '2'" color="blue">开关</a-tag>
                <a-tag v-if="value === '3'" color="yellow">文件</a-tag>
                <a-tag v-if="value === '4'" color="green">图片</a-tag>
            </template>
			<template #accessLevel="{ record, value }">
                <span v-if="value === '1'" style="color: red;">不可访问</span>
                <span v-if="value === '2'" style="color: orange;">后台</span>
                <span v-if="value === '3'" style="color: blue;">公开</span>
            </template>
        </AntdTable>
    </div>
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

// 接口
import { getPage, del } from '@/api/backend/_ls/systemManage/config'

// 组件
import { AntdIcon, AntdTable, LSTableOperator } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'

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
	// 获取当前路由最后一级
	const lastPath = route.path.split('/').filter(Boolean).pop()
    router.push({
        path: `./${lastPath}/${type}/${id}`,
    })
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

const getList = (value) => {
	return JSON.parse(value) || []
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
