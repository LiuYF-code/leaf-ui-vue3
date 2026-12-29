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
        key: 'name',
        title: '任务名称',
        visible: true,
        align: 'left',
        ellipsis: false,
        width: 200,
        sorter: true,
    },
    {
        key: 'taskGroupDesc',
        title: '任务分组',
        visible: true,
        align: 'left',
        ellipsis: false,
        width: 150,
        sorter: true,
    },
    {
        key: 'methodPath',
        title: '方法路径',
        visible: true,
        align: 'left',
        ellipsis: true,
        width: 200,
        sorter: true,
    },
    {
        key: 'cronExpression',
        title: 'Cron表达式',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 120,
        sorter: true,
    },
    {
        key: 'status',
        title: '状态',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 60,
        sorter: false,
    },
    {
        key: 'misfirePolicy',
        title: '故障策略',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
        sorter: false,
    },
    {
        key: 'concurrentExecute',
        title: '并发执行',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
        sorter: false,
    },
    {
        key: 'isLog',
        title: '是否记录日志',
        visible: true,
        align: 'center',
        ellipsis: false,
        width: 80,
        sorter: false,
    },
    {
        key: 'action',
        className: 'ls-action-column',
        title: '操作',
        visible: true,
        align: 'center',
        ellipsis: true,
        width: 220,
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
