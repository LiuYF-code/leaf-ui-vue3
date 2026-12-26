import { ref, nextTick, onMounted, onActivated, onBeforeUnmount, inject } from 'vue'
import { debounce } from '@/utils/_ls/index'

/**
 * 表格高度自适应
 *
 * 根据表格距离页面顶部的位置，
 * 动态计算表格滚动区域高度。
 *
 * @param {Object} tableRef 表格ref
 * @param {Object} options 配置
 * @param {number} options.bottom 表格底部预留高度
 */
export function useTableHeight(tableRef, options = {}) {
    const tableHeight = ref(500)
    const bottom = options.bottom || 100

	// 分页高度
	const paginationHeight = 64

	// 获取全局初始化 Promise
    const globalInitPromise = inject('lsGlobalInitPromise', Promise.resolve())

	// 表格布局观察器
    let layoutObserver = null

	/**
     * 获取表格 DOM
     */
    const getTableElement = () => {
        return tableRef.value?.$el || tableRef.$el
    }

    /**
     * 获取表头 DOM
     */
    const getHeaderElement = () => {
        const tableEl = getTableElement()
        return tableEl?.querySelector('.ant-table-thead')
    }

    /**
     * 计算表格高度
     */
    const calcTableHeight = async () => {
        await nextTick()

        const tableEl = getTableElement()

        if (!tableEl) {
            return
        }

		// 表头高度
		let headerHeight = getHeaderElement()?.getBoundingClientRect().height
		if (headerHeight) {
			headerHeight = headerHeight + 2
		} else {
			headerHeight = 40
		}

		// 表格距离顶部位置
        const tableTop = tableEl.getBoundingClientRect().top

		// 视图(浏览器)窗口高度
        const clientHeight = document.documentElement.clientHeight

		// 窗口高度 - 表头高度 - 表格距离顶部位置 - 底部距离(分页高度、底部高度)
        const height = clientHeight - headerHeight - tableTop - (paginationHeight + bottom)

        // 防止出现负数
        tableHeight.value = Math.max(height, 100)
    }

	// 视图大小发生变化
	const resizeHandler = debounce(() => {
	    calcTableHeight()
	}, 300)

    /**
     * 监听表格及周围布局尺寸变化
     */
    const observeTableLayout = () => {
        const tableEl = getTableElement()
        const targets = [
			tableEl,
			tableEl?.parentElement,
			getHeaderElement(),
		].filter(Boolean)

        if (!targets.length || !window.ResizeObserver) {
            return
        }

        layoutObserver?.disconnect()
        layoutObserver = new ResizeObserver(() => {
            resizeHandler()
        })

        new Set(targets).forEach(target => layoutObserver.observe(target))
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

		// 监听表格及父容器尺寸变化
        observeTableLayout()

        window.addEventListener('resize', resizeHandler)
    })

    /**
     * 缓存页面重新激活后重新计算
     */
    onActivated(() => {
        nextTick(() => {
            resizeHandler()
        })
    })

    /**
     * 销毁
     */
    onBeforeUnmount(() => {
        window.removeEventListener('resize', resizeHandler)
		layoutObserver?.disconnect()
        layoutObserver = null
    })

    return {
        tableRef,
        tableHeight,
        calcTableHeight,
    }
}
