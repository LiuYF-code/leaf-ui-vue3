import { ref, computed } from 'vue'

// 表格字段
export const tableColumns = ref([
	{
		key: 'columnName',
		title: '字段名称',
		visible: true,
		align: 'left',
		ellipsis: false,
		width: 150,
        fixed: 'left',
	},
	{
	    title: '字段信息',
		children: [
			{
				key: 'columnComment',
				title: '字段注释',
				visible: true,
				align: 'left',
				ellipsis: false,
				width: 150,
			},
			{
				key: 'columnRemark',
				title: '字段备注',
				visible: true,
				align: 'left',
				ellipsis: false,
				width: 150,
			},
			{
				key: 'columnType',
				title: '类型',
				visible: true,
				align: 'left',
				ellipsis: true,
				width: 150,
			},
			{
				key: 'isNullable',
				title: '允许为空',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 80,
			},
			{
				key: 'columnDefault',
				title: '默认值',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 100,
			},
			{
				key: 'columnKey',
				title: '字段建',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 100,
			},
		]
	},
	{
	    title: '前后端',
		children: [
			{
				key: 'search',
				title: '搜索',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
			{
				key: 'sort',
				title: '排序',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
			{
				key: 'edit',
				title: '编辑',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
			{
				key: 'notNull',
				title: '必填',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
		]
	},
	{
	    title: '后端',
		children: [
			{
				key: 'primaryKey',
				title: '主键',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
			{
				key: 'publicField',
				title: '公共字段',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 60,
			},
		]
	},
	{
	    title: '前端',
		children: [
			{
				key: 'title',
				title: '标题',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 150,
			},
			{
				key: 'visible',
				title: '显示',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 50,
			},
			{
				key: 'width',
				title: '宽度',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 100,
			},
			{
				key: 'align',
				title: '对齐',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 100,
			},
			{
				key: 'controlType',
				title: '控件类型',
				visible: true,
				align: 'center',
				ellipsis: false,
				width: 160,
			},
		]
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
	/**
	 * 递归处理列配置
	 * @param {Array} columns - 列配置数组
	 * @returns {Array} 处理后的列配置数组
	 */
	const processColumns = (columns) => {
		if (!Array.isArray(columns)) return []

		return columns
			.filter(col => {
				// 如果有子列，递归处理子列
				if (col.children && Array.isArray(col.children)) {
					col.children = processColumns(col.children)
					// 如果子列过滤后为空，则移除该父列
					return col.children.length > 0
				}
				// 叶子节点：检查 visible 属性
				return col.visible !== false
			})
			.map(col => {
				// 复制列对象，避免修改原始数据
				const processedCol = { ...col }

				// 设置 dataIndex（如果未设置）
				if (!processedCol.dataIndex && processedCol.key) {
					processedCol.dataIndex = processedCol.key
				}

				// 如果是叶子节点（没有 children），设置排序状态
				if (!processedCol.children || processedCol.children.length === 0) {
					processedCol.sortOrder =
						sorterState.value.columnKey === processedCol.dataIndex
							? sorterState.value.order
							: null
				}

				return processedCol
			})
	}
	return processColumns(tableColumns.value)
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
