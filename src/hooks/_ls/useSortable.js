import { nextTick } from 'vue'
import Sortable from 'sortablejs'

export function useSortable(domSelector, handleEnd, handleFilter) {
	// ========== 表格拖拽排序逻辑 ==========
	// 1. 用于存放 Sortable 实例
	let sortableInstance = null

	// 2. 初始化拖拽的核心方法
	const init = async () => {
		console.log('初始化拖拽排序')
	  	// 等待下一次DOM更新周期，确保表格渲染完毕
	  	await nextTick()

	  	const tbody = document.querySelector(domSelector)
	  	if (!tbody) {
	  	  	console.warn('未找到表格 tbody 元素，可能是表格数据为空或组件未渲染')
	  	  	return
	  	}

	  	// 如果已有实例，先销毁再创建，避免在热更新等场景下重复绑定
	  	if (sortableInstance) {
	  	  	sortableInstance.destroy()
	  	}

	  	sortableInstance = Sortable.create(tbody, {
	  	  	// 动画时长
			animation: 200,
			// // 拖拽手柄，设置为整行
	  	  	// handle: '.ant-table-row',
			// 仅通过专用手柄拖拽，避免拦截表格触摸滚动
	  	  	handle: '.row-drag-handle',
			// 触摸移动超过阈值后才进入拖拽
			touchStartThreshold: 5,
			fallbackTolerance: 8,
			// 拖拽时的占位符样式类名
	  	  	ghostClass: 'sortable-ghost',
			// 被选中的项的样式类名
	  	  	chosenClass: 'sortable-chosen',
	  	  	// 拖拽过程中的样式类名
			dragClass: 'sortable-drag',
	    	filter: () => {
	    	  	// 如果正在排序，则所有行都不可拖拽
				if (handleFilter) {
					if (handleFilter()) {
						// 返回 true 表示过滤掉，不可拖拽
						return true
		    	  	}
					return false
				}
	    	  	return false
	    	},
			// 拖拽开始时的回调
			onStart: (evt) => {},
	  	  	// 拖拽结束时的回调
	  	  	onEnd: (evt) => {
	  	  	  	// 在 Vue 3 中，Sortable 的索引是基于 DOM 顺序的，直接使用即可
	  	  	  	const { oldIndex, newIndex } = evt;

	  	  	  	if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) {
	  	  	  	  	return
	  	  	  	}

	  	  	  	// 调用排序逻辑
	  	  	  	console.log('拖拽结束 => ', oldIndex - 1, newIndex - 1)
				if (handleEnd) {
					handleEnd(oldIndex, newIndex)
				}
	  	  	},
	  	})
	}

	return {
		sortableInstance,
		init,
	}
}
