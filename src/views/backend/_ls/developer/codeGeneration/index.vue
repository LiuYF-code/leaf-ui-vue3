<template>
    <div class="container">
		<!-- 搜索区域 -->
        <a-row :gutter="20">
			<a-col>
				<a-form-item label="表名称">
					<a-input v-model:value="searchParams.tableName" />
				</a-form-item>
			</a-col>
			<a-col>
				<a-form-item label="表注释">
					<a-input v-model:value="searchParams.tableComment" />
				</a-form-item>
			</a-col>
            <a-col>
                <a-button type="primary" @click="handleSearch" :loading="loading"><template #icon><SearchOutlined /></template>搜索</a-button>
		        <a-button @click="handleReset" style="margin-left: 10px"><template #icon><ReloadOutlined /></template>重置</a-button>
            </a-col>
        </a-row>

		<!-- 添加 row-key 优化渲染性能，确保行状态不丢失 -->
        <AntdTable
			ref="tableRef"
            size="small"
            :columns="tableColumnsConfig"
            :data-source="tableData"
			:pagination="false"
            :loading="loading"
            :scroll="{
				x: 100,
			}"
			:rowClassName="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
            @change="handleTableChange"
			class="ls-antd-table table-striped"
        >
			<template #action="{ record }">
				<LSActionCell>
    				<a-button type="link" size="small" title="编辑" @click="handleEdit(record)"><EditOutlined /></a-button>
				</LSActionCell>
			</template>
        </AntdTable>
    </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

// 表格配置
import { tableColumnsConfig, setSorterState } from './js/config'

// 工具类
import { ObjectUtils } from '@/utils/_ls/index'

// 接口
import { getDBTableInfo } from '@/api/backend/_ls/developer/codeGeneration.js'

// 组件
import { AntdTable } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'

// 路由
const route = useRoute()
const router = useRouter()

// 加载
const loading = ref(false)

// ref
const tableRef = ref(null)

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

// 加载表格数据
const loadList = async () => {
    loading.value = true
    const params = {
        ...searchParams.value,
		...sorter.value,
    }

    const resp = await getDBTableInfo(params)

    if (!resp.success) {
        message.error(resp.msg)
    }

    loading.value = false
    tableData.value = resp.data
	currentRow.value = {}
}

// 搜索
const handleSearch = () => {
    loadList()
}

// 添加/修改/查看
const handleEdit = (model) => {
	router.push({
		path: `/backend/ls/developer/codeGeneration/${model.tableName}`,
		query: {
			tableComment: model.tableComment
		},
	})
}

// 重置
const handleReset = () => {
	// 重置搜索字段
    searchParams.value = {}
	loadList()
}

// 表格变换：分页/筛选/排序
const handleTableChange = (paginations, filters, sorters) => {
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
</script>

<style scoped>
.container {
    margin: 3px 5px 0;
    padding: 10px;
    background-color: #fff;
    border-radius: 5px;
}

.ls-antd-table.table-striped :deep(.table-striped) td {
  background-color: #fafafa;
}
</style>
