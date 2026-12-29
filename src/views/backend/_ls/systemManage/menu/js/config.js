import { ref, computed } from 'vue'

// 表格字段
export const tableColumns = ref([
    {
        key: 'id',
        title: 'ID',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 80,
        sorter: true,
        fixed: "left",
    },
    {
        key: 'menuName',
        title: '菜单名称',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
		sorter: true,
    },
    {
        key: 'parentMenuId',
        title: '父菜单ID',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 80,
		sorter: true,
    },
    {
        key: 'parentMenuName',
        title: '父菜单名称',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
    },
    {
        key: 'icon',
        title: '图标',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 60,
        sorter: false,
    },
	{
        key: 'type',
        title: '类型',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
    },
    {
        key: 'url',
        title: 'URL',
		visible: true,
        align: 'left',
        ellipsis: true,
        width: 150,
        minWidth: 100,
		maxWidth: 300,
		resizable: true,
    },
    {
        key: 'permissionKey',
        title: '权限键',
		visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
        minWidth: 100,
		maxWidth: 300,
        sorter: true,
		resizable: true,
    },
    {
        key: 'isShow',
        title: '是否显示',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 90,
		sorter: true,
    },
    {
        key: 'pageCachable',
        title: '页面缓存',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 90,
        sorter: true,
    },
    {
        key: 'sort',
        title: '排序',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 70,
        sorter: true,
    },
	{
        key: 'action',
        className: 'ls-action-column',
        title: '操作',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 130,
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
