<!-- 表格组件 -->
<template>
	<!-- v-bind 是用于将属性绑定到子组件的 -->
	<a-table
		v-bind="$attrs"
		ref="wrapperRef"
		:rowKey="props.rowKey"
		:pagination="props.pagination === false ? false : {
			...paginationConfig,
			...props.pagination,
		}"
		:customRow="customRow"
		:class="[
			'ls-antd-table',
			fixedHeight ? 'fixed-height' : null,
			props.class
		]"
	 	@resizeColumn="handleResizeColumn"
	>
		<!-- 单元格插槽 -->
		<template #bodyCell="column">
			<slot v-if="column.column?.dataIndex || column.column?.key" :name="column.column.dataIndex || column.column.key" v-bind="column" />
			<slot name="bodyCell" v-bind="column" />
		</template>
		<!-- 自定义过滤器插槽 -->
		<template #customFilterDropdown="column">
			<slot :name="`search-${column.column?.key || column.column?.dataIndex}`" v-bind="column" />
			<slot name="customFilterDropdown" v-bind="column" />
	    </template>
		<!-- 自定义过滤器图标插槽 -->
		<template #customFilterIcon="column">
			<slot name="customFilterIcon" v-bind="column" />
	    </template>
	</a-table>
</template>

<script setup>
import { ref, defineProps, defineEmits, defineExpose, onMounted, useAttrs } from 'vue'

const wrapperRef = defineModel('wrapperRef', { type: Object, default: null })

const props = defineProps({
	rowKey: {
		type: [String, Function],
		default: null,
	},
	// 分页
	pagination: {
		type: [Object, Boolean],
		default: () => ({
			// 当前页码
		    current: 1,
			// 每页条数
		  	pageSize: 20,
			// 数据总数
		  	total: 0,
		}),
	},
	// class
	class: {
		type: String,
		default: '',
	},
	// 是否固定高度
	fixedHeight: {
		type: Boolean,
		default: true,
	},

	// 非表格组件属性
})

const emit = defineEmits([
	// 组件挂载完成事件
	'init',
	// 行点击事件
	'rowClick',
])

// 获取组件属性
const attrs = useAttrs()

// 分页
const paginationConfig = {
	// 是否显示 pageSize 切换器
  	showSizeChanger: true,
	// 是否显示快速跳转
  	showQuickJumper: true,
	// 指定每页可以显示多少条
  	pageSizeOptions: ['10', '20', '30', '50'],
	// 显示总数
  	showTotal: (total, range) => `共 ${total} 条，当前显示 ${range[0]}-${range[1]} 条`,
	// 默认的每页条数
  	defaultPageSize: 10,
	// 指定分页显示的位置，可选值：'topLeft' | 'topCenter' | 'topRight' | 'bottomLeft' | 'bottomCenter' | 'bottomRight'
  	position: ['bottomRight'],
	// 可选 'default' 或 'small'
  	size: 'default',
	// 是否展示为简单分页
  	simple: false,
	// 只有一页时是否隐藏分页器
  	hideOnSinglePage: false,
	// 是否显示较少的页面数量
  	showLessItems: false,
}

onMounted(() => {
	emit('init')
})

/**
 * 设置行属性
 *
 * @param record 当前行数据
 * @param index 当前行索引
 */
const customRow = (record, index) => {
	return {
		// 鼠标单击行
		onClick(event) {
			// 表格行点击事件
			emit('rowClick', record, index, event)
		}
	}
}

/**
 * 修改列宽
 *
 * @param w 新的列宽
 * @param col 列配置项
 */
const handleResizeColumn = (w, col) => {
  	col.width = w
}

// 暴露属性
defineExpose({
	wrapperRef,
})
</script>

<style scoped>
.ls-antd-table :deep(.ant-table-body) {
    border: 1px solid #f0f0f0;
}

.fixed-height :deep(.ant-table-body) {
    height: v-bind('attrs.scroll?.y + "px"');
    /* max-height: none !important; */
    /* overflow-x: auto !important; */
    /* overflow-y: auto !important; */
}

/* 修改滚动条样式 */
.ls-antd-table :deep(.ant-table-body),
.ls-antd-table :deep(.ant-table-content) {
	scrollbar-color: auto;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar {
	width: 6px;
	height: 6px;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar-track,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar-track {
	background: transparent;
}

.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar-thumb,
.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar-thumb {
	background: transparent;
	border-radius: 3px;
	transition: background-color 0.2s;
}

.ls-antd-table:hover :deep(.ant-table-body)::-webkit-scrollbar-thumb,
.ls-antd-table:hover :deep(.ant-table-content)::-webkit-scrollbar-thumb {
	background: rgba(0, 0, 0, 0.2);
}

/* Firefox 不改变滚动条宽度，避免表头与表体的宽度补偿不一致 */
@supports (-moz-appearance: none) {
	.ls-antd-table :deep(.ant-table-body),
	.ls-antd-table :deep(.ant-table-content) {
		scrollbar-color: transparent transparent;
	}

	.ls-antd-table:hover :deep(.ant-table-body),
	.ls-antd-table:hover :deep(.ant-table-content) {
		scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
	}
}

/* 触屏设备没有持续 hover，滚动条保持可见 */
@media (hover: none), (pointer: coarse) {
	.ls-antd-table :deep(.ant-table-body),
	.ls-antd-table :deep(.ant-table-content) {
		scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
	}

	.ls-antd-table :deep(.ant-table-body)::-webkit-scrollbar-thumb,
	.ls-antd-table :deep(.ant-table-content)::-webkit-scrollbar-thumb {
		background: rgba(0, 0, 0, 0.2);
	}
}
</style>
