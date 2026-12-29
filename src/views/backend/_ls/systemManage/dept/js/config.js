import { ref, computed } from 'vue'

// 表格字段
export const tableColumns = ref([
    {
        key: 'id',
        title: 'ID',
        visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
        fixed: "left",
    },
    {
        key: 'parentId',
        title: '父ID',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 100,
        sorter: false,
    },
    {
        key: 'deptName',
        title: '部门名称',
        visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
        sorter: false,
    },
    {
        key: 'managerName',
        title: '负责人',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 100,
        sorter: false,
    },
    {
        key: 'isDisable',
        title: '是否禁用',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 100,
        sorter: false,
    },
    {
        key: 'sort',
        title: '排序',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 100,
        sorter: false,
    },
    {
        key: 'memo',
        title: '备注',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 150,
        sorter: false,
    },
    {
        key: 'action',
        className: 'ls-action-column',
        title: '操作',
        visible: true,
        align: 'center',
        ellipsis: true,
        width: 200,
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
