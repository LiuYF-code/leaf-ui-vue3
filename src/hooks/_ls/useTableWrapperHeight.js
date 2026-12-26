import { ref, nextTick, onMounted, onBeforeUnmount, inject } from 'vue'
import { debounce } from '@/utils/_ls/index'

/**
 * 表格高度自适应
 *
 * 根据表格容器高度计算表格高度
 *
 * @param {Object} wrapperRef 表格容器ref
 * @param {Number} other 其他高度 例如分页
 */
export function useTableHeight(wrapperRef, other) {
	// 表格高度
	const tableHeight = ref(300)

	// 获取全局初始化 Promise
    const globalInitPromise = inject('lsGlobalInitPromise', Promise.resolve())

	// 表头观察器
    let headerObserver = null

	/**
     * 获取 DOM
     */
    const getElement = () => {
        return wrapperRef.value
    }

	/**
	 * 计算表格内部滚动区域高度
	 */
	const calcTableHeight = async () => {
		await nextTick()

	    const container = getElement()

	    if (!container) {
	        return
	    }

	    // 表格容器总高度
	    const containerHeight = container.clientHeight - (other || 0)

	    // 表头高度
	    const header = container.querySelector('.ant-table-thead')
	    const headerHeight = header?.offsetHeight || 39

	    // 计算表格主体滚动高度
	    tableHeight.value = Math.max(100, containerHeight - headerHeight)
	}

	// 视图大小发生变化
	const resizeHandler = debounce(() => {
		calcTableHeight()
	}, 300)

	/**
	 * 监听表头高度变化
	 */
	const observeTableHeader = () => {
		const headerEl = getElement()

		if (!headerEl || !window.ResizeObserver) {
			return
		}

		headerObserver?.disconnect()
		headerObserver = new ResizeObserver(() => {
			resizeHandler()
		})
		headerObserver?.observe(headerEl)
	}

	/**
	 * 初始化
	 */
	onMounted(async () => {
		// 等待父组件初始化完成
		await globalInitPromise

		await nextTick()

		// 初始化计算
		resizeHandler()

		// 监听表头高度变化
		observeTableHeader()

		window.addEventListener('resize', resizeHandler)
	})

	/**
	 * 销毁
	 */
	onBeforeUnmount(() => {
		window.removeEventListener('resize', resizeHandler)
		headerObserver?.disconnect()
		headerObserver = null
	})

	return {
		wrapperRef,
		tableHeight,
		calcTableHeight,
	}
}
