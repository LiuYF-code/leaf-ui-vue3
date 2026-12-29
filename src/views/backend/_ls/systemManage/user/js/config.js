import { ref, computed } from 'vue'

// 表格字段
export const tableColumns = ref([
    {
        title: 'ID',
        key: 'id',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
        fixed: "left",
    },
    {
        title: '名称',
        key: 'name',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 120,
    },
    {
        title: '账号',
        key: 'account',
		visible: true,
        align: 'center',
        width: 100,
    },
    {
        title: '头像',
        key: 'avatar',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 50,
    },
    {
        title: '生日',
        key: 'birthday',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 120,
        sorter: true,
    },
	{
        title: '性别',
        key: 'sex',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
        // filters: [{ text: '男', value: '1' }, { text: '女', value: '2' }, { text: '未知', value: '3' }],
    },
    {
        title: '角色',
        key: 'role',
		visible: true,
        align: 'left',
        ellipsis: true,
        width: 150,
    },
	{
        title: '岗位',
        key: 'post',
		visible: true,
        align: 'left',
        ellipsis: true,
        width: 100,
    },
	{
        title: '部门',
        key: 'dept',
		visible: true,
        align: 'left',
        ellipsis: true,
        width: 100,
    },
    {
        title: '手机号',
        key: 'phone',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 100,
        sorter: true,
    },
    {
        title: '电子邮箱',
        key: 'email',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 150,
        sorter: true,
    },
    {
        title: '真实姓名',
        key: 'realName',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 80,
    },
    {
        title: '身份证号',
        key: 'idcard',
		visible: true,
        align: 'center',
        sorter: true,
        ellipsis: true,
        width: 150,
    },
    {
        title: '登录IP',
        key: 'loginIp',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 120,
        sorter: true,
    },
    {
        title: '登录时间',
        key: 'loginTime',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 150,
        sorter: true,
    },
    {
        title: '禁用',
        key: 'isDisable',
		visible: true,
        align: 'center',
        ellipsis: true,
        width: 70,
        sorter: true,
        fixed: "right",
    },
	{
        title: '操作',
        key: 'action',
        className: 'ls-action-column',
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
