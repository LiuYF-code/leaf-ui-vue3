import { ref, computed } from 'vue'

// 表格字段
export const tableColumns = ref([
	{
        key: 'tableSchema',
        title: '数据库',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
        sorter: false,
    },
    {
        key: 'tableName',
        title: '表名称',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
		sorter: true,
    },
    {
        key: 'tableComment',
        title: '表注释',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
    },
    {
        key: 'tableRows',
        title: '表行数',
		visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
    },
    {
        key: 'autoIncrement',
        title: '自增',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 80,
    },
    {
        key: 'createTime',
        title: '创建时间',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 160,
		sorter: true,
    },
    {
        key: 'updateTime',
        title: '更新时间',
		visible: true,
        align: 'center',
        ellipsis: false,
        width: 150,
		sorter: true,
    },
	{
        key: 'action',
        className: 'ls-action-column',
        title: '操作',
		visible: true,
        align: 'center',
        ellipsis: false,
        width: 50,
        fixed: 'right',
    },
])

/**
 * 表格排序状态
 * columnKey: 当前排序的字段
 * order: 排序方式 'ascend' | 'descend' | null
 */
export const sorterState = ref({
	columnKey: null,
	order: null,
})

/**
 * 计算属性：表格列配置
 */
export const tableColumnsConfig = computed(() => {
  	return tableColumns.value.filter(col => {
		if (col.visible === false) {
			return false
		}

		col.dataIndex = col.dataIndex || col.key

		// 表格排序状态字段
		col.sortOrder = sorterState.value.columnKey === col.dataIndex ?
			sorterState.value.order : null

		return true
	})
})

export const getColumnByKey = (key) => {
	return tableColumns.value.find(col => col.key === key)
}

/**
 * 设置排序字段
 */
export const setSorterState = (item) => {
	sorterState.value = item
}
