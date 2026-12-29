<template>
    <AntdModel
        v-model:open="open"
        :title="`数据字典项-${dictName}`"
        enableDrag
		width="80%"
		height="calc(100vh - 400px)"
		maxHeight="100vh"
        @init="init"
    >
		<div class="dict-dialog-content">
			<!-- 操作区域 -->
	        <LSTableOperator
	            enableRefresh
	            :btnRightSize="'small'"
	            v-model:tableColumns="tableColumns"
	            @handleRefresh="loadList"
	        >
	            <template #btnGroup>
	                <a-button
                    v-permission="'lspk:ls:dataDict:item:add'"
	                    type="primary"
	                    @click="handleEdit('add', null)"
	                ><PlusOutlined />新建</a-button>
	            </template>
	        </LSTableOperator>

	        <div ref="tableContainerRef" class="dict-table-container ls-ant-table-100">
		        <!-- 添加 row-key 优化渲染性能，确保行状态不丢失 -->
		        <AntdTable
		            row-key="id"
					v-model:wrapperRef="tableRef"
		            bordered
		            size="small"
		            :columns="tableColumns"
		            :data-source="renderTableData"
		            :pagination="false"
		            :loading="loading"
		            :scroll="{
		                x: 100,
						y: tableHeight
		            }">
		            <template #action="{ record }">
		            	<LSActionCell>
							<template v-if="isEditing(record)">
			                    <a-button
			                        type="link"
			                        size="small"
			                        :loading="saving"
			                        @click="handleSave"
			                    ><SaveOutlined />{{ editType === 'add' ? '新增' : '保存' }}</a-button>
			                    <a-button
			                        type="link"
			                        size="small"
			                        :loading="saving"
			                        @click="handleCancel"
			                    >取消</a-button>
			                </template>
			                <template v-else>
								<a-button
				                    v-permission="'lspk:ls:dataDict:item:update'"
				                    type="link"
				                    size="small"
				                    title="编辑"
				                    @click="handleEdit('edit', record)"
				                ><EditOutlined /></a-button>
				                <a-popconfirm title="确定删除该项？" @confirm="handleDelete(record.id)" @cancel="" ok-text="确定" cancel-text="取消">
				                    <a-button
				                        v-permission="'lspk:ls:dataDict:item:delete'"
				                        type="link"
				                        size="small"
				                        title="删除"
				                        style="color: #f5222d;"
				                    ><DeleteOutlined /></a-button>
				                </a-popconfirm>
							</template>
		            	</LSActionCell>
		            </template>
					<!-- ID -->
		            <template #id="{ value }">
		                <span v-if="value === '__NEW_ROW__'"></span>
		                <span v-else>{{ value }}</span>
		            </template>
					<!-- 名称 -->
		            <template #name="{ record }">
		                <a-input
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.name"
		                    placeholder="请输入名称"
		                    size="small"
		                    :maxlength="100"
		                />
		                <span v-else>{{ record.name }}</span>
		            </template>
					<!-- 值 -->
		            <template #value="{ record }">
		                <a-input
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.value"
		                    placeholder="请输入值"
		                    size="small"
		                    :maxlength="200"
		                />
		                <span v-else>{{ record.value }}</span>
		            </template>
					<!-- 是否启用 -->
		            <template #isEnable="{ record }">
		                <a-select
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.isEnable"
		                    size="small"
		                    style="width: 100%"
		                    :options="[
		                        { label: '是', value: '1' },
		                        { label: '否', value: '0' }
		                    ]"
		                />
		                <a-tag v-else-if="record.isEnable === '1'" color="green">是</a-tag>
		                <a-tag v-else color="red">否</a-tag>
		            </template>
					<!-- 排序 -->
		            <template #sort="{ record }">
		                <a-input-number
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.sort"
		                    size="small"
		                    :min="0"
		                    style="width: 100%"
		                />
		                <span v-else>{{ record.sort }}</span>
		            </template>
		            <!-- 备注 -->
		            <template #memo="{ record }">
		                <a-input
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.memo"
		                    placeholder="请输入备注"
		                    size="small"
		                    :maxlength="500"
		                />
		                <span v-else>{{ record.memo }}</span>
		            </template>
					<!-- 备注 -->
		            <template #expansion="{ record }">
		                <a-input
		                    v-if="isEditing(record)"
		                    v-model:value="editForm.expansion"
		                    placeholder="请输入扩展属性"
		                    size="small"
		                    :maxlength="500"
		                />
		                <span v-else>{{ record.expansion }}</span>
		            </template>
		        </AntdTable>
			</div>
		</div>
    </AntdModel>
</template>

<script setup>
import { ref, computed, nextTick, onBeforeUnmount, h } from 'vue'
import { AntdModel } from '@/components/_ls/ls-components'
import LSActionCell from '@/components/_ls/antd/LSActionCell.vue'
import { message, Tooltip } from 'ant-design-vue'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'

// hooks
import { useTableHeight } from '@/hooks/_ls/useTableWrapperHeight'

// 接口
import { getList, update, add, del } from '@/api/backend/_ls/systemManage/dataDictItem'

// 组件
import { AntdIcon, AntdTable, LSTableOperator } from '@/components/_ls/ls-components'

const props = defineProps({
    id: {
        type: [String, Number],
        default: ''
    },
    dictName: {
        type: String,
        default: 'view'
    }
})

const emit = defineEmits(['refresh'])

// 打开对话框
const open = defineModel('open')

// 加载
const loading = ref(false)
const saving = ref(false)

// 表格数据
const tableData = ref([])

// ref
const tableRef = ref()

// 表格容器 ref
const tableContainerRef = ref()
const { tableHeight, calcTableHeight } = useTableHeight(tableContainerRef)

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
        sorter: false,
	},
    {
        key: 'name',
		dataIndex: 'name',
        title: '名称',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 150,
        sorter: false,
    },
    {
        key: 'value',
		dataIndex: 'value',
        title: '值',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 150,
        sorter: false,
    },
	{
        key: 'isEnable',
		dataIndex: 'isEnable',
        title: '是否启用',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
        sorter: false,
    },
	{
        key: 'sort',
		dataIndex: 'sort',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
        sorter: false,
		title: () => h('div', { class: 'table-column-title' }, [
	        '排序 ',
	        h(
	            Tooltip,
	            {
	                title: '值越大越靠前',
	                placement: 'top'
	            },
	            {
	                default: () => h(QuestionCircleOutlined, {
	                    class: 'table-column-help'
	                })
	            }
	        )
	    ]),
    },
	{
        key: 'expansion',
		dataIndex: 'expansion',
        title: '扩展属性',
        visible: true,
        align: 'left',
        ellipsis: true,
        width: 150,
        sorter: false,
    },
	{
        key: 'memo',
		dataIndex: 'memo',
        title: '备注',
        visible: true,
        align: 'left',
        ellipsis: true,
        width: 150,
        sorter: false,
    },
	{
		key: 'action',
		className: 'ls-action-column',
		dataIndex: 'action',
		title: '操作',
		align: 'center',
        width: 130,
        fixed: 'right',
	},
])

// 编辑类型：add / edit
const editType = ref('')

// 当前编辑行
const editRow = ref(null)

// 编辑表单
const editForm = ref({})

// 表格展示数据
const renderTableData = computed(() => {
    if (editType.value !== 'add') {
        return tableData.value
    }

    // 新增时，在最前面插入一行
    return [
        ...tableData.value,
		{
            id: '__NEW_ROW__'
        },
    ]
})

// 初始化
const init = async () => {
	await loadList()
	// 计算表格高度
	calcTableHeight()
}

// 加载数据
const loadList = async () => {
	handleCancel()
    loading.value = true
	tableData.value = []
	const resp = await getList({
		dictId: props.id,
	})

	if (!resp.success) {
		message.error(resp.msg)
		loading.value = false
		return
	}

	tableData.value = resp.data || []
	loading.value = false
}

// 判断当前行是否处于编辑状态
const isEditing = (record) => {
    return !!editRow.value && record.id === editRow.value
}

// 初始化编辑表单
const createEditForm = (record = {}) => ({
    name: record.name ?? '',
    value: record.value ?? '',
    isEnable: record.isEnable ?? '1',
    sort: record.sort ?? 0,
    memo: record.memo ?? ''
})

// 滚动表格到底部
const scrollTableToBottom = async () => {
    await nextTick()

    const scrollBody = tableContainerRef.value?.querySelector('.ant-table-body')

    if (!scrollBody) {
        return
    }

    scrollBody.scrollTo({
        top: scrollBody.scrollHeight,
        behavior: 'smooth'
    })
}

// 开始新增或编辑
const handleEdit = async (type, record = null) => {
    if (editRow.value) {
        return
    }

    editType.value = type

    if (type === 'add') {
        editRow.value = '__NEW_ROW__'
        editForm.value = createEditForm()

		// 等待新增行渲染后滚动到底部
        await scrollTableToBottom()
    } else {
        editRow.value = record.id
        editForm.value = createEditForm(record)
    }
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

// 保存
const handleSave = async () => {
	if (!editForm.value.name.trim()) {
        message.warning('请输入名称')
        return
    }

    saving.value = true

    try {
        const params = {
            ...editForm.value,
            dictId: props.id
        }

        let resp

        if (editType.value === 'add') {
            resp = await add(params)
        } else {
            params.id = editRow.value
            resp = await update(params)
        }

        if (!resp.success) {
            message.error(resp.msg)
            return
        }

        message.success(editType.value === 'add' ? '新增成功' : '保存成功')
        await loadList()
    } finally {
        saving.value = false
    }
}

// 取消编辑
const handleCancel = () => {
    editRow.value = null
    editType.value = ''
    editForm.value = {}
}
</script>

<style scoped>
/* 弹窗内容：纵向布局 */
.dict-dialog-content {
	width: calc(100% - 10px);
    height: 100%;
    min-height: 0;
    overflow: hidden;
    display: flex;
	flex-direction: column;
}

/* 操作区域：不参与高度压缩 */
.dict-table-operator {
    flex-shrink: 0;
}

/* 表格区域：占据剩余空间 */
.dict-table-container {
    flex: 1;
    overflow: hidden;
}

/* antd 表格高度100% */
/* 设置包裹表格的所有层的高度为100% */
.ls-ant-table-100 :deep(.ant-table-wrapper) {
    height: 100%;
}

/* 设置加载动画容器的高度为100%，确保在数据加载时显示的动画能覆盖整个表格区域 */
.ls-ant-table-100 :deep(.ant-spin-nested-loading) {
    height: 100%;
}

/* 这个类通常用于包裹实际内容，在这里也设置了高度为100%，以保证内容区域正确地占据其容器的全部空间 */
.ls-ant-table-100 :deep(.ant-spin-container) {
    height: 100%;
}

/* 表格的具体容器高度，含实际表格内容的部分，包括表头、表格主体 */
.ls-ant-table-100 :deep(.ant-table-container) {
    height: 100%;
}

/* 设置表格本身的高度为100%，使其充满.ant-table-container提供的空间 */
.ls-ant-table-100 :deep(.ant-table) {
    height: 100%;
}

/* 表格主体部分，包含所有行和单元格的数据，不包含表头因此需要减去表头高度，具体数值看表头高度决定 */
.ls-ant-table-100 :deep(.ant-table-body) {
    background-color: white;
    height: calc(100%);
	/* overflow-y: auto !important; */
}
</style>
