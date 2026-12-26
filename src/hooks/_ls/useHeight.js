import { ref, nextTick, onMounted, onBeforeUnmount, inject } from 'vue'
import { debounce } from '@/utils/_ls/index'

/**
 * 高度自适应
 *
 * 动态计算元素高度。
 *
 * @param {Object} wrapperRef 容器元素的 ref
 * @param {Number} other 其他高度
 */
export function useHeight(wrapperRef, other) {
	const height = ref(300)

	// 获取全局初始化 Promise
	const globalInitPromise = inject('lsGlobalInitPromise', Promise.resolve())

	/**
	 * 获取 DOM
	 */
	const getElement = () => {
		return wrapperRef.value?.$el || wrapperRef.$el
	}

	/**
	 * 计算高度
	 */
	const calcHeight = async () => {
		await nextTick()

		const el = getElement()
		console.log(el)

		if (!el) {
			return
		}

		const h = el.clientHeight - (other || 0)
		console.log(h)
		// 防止出现负数
		height.value = Math.max(h, 100)
	}

	// 视图大小发生变化
	const resizeHandler = debounce(() => {
		calcHeight()
	}, 300)

	/**
	 * 初始化
	 */
	onMounted(async () => {
		// 等待父组件初始化完成
		await globalInitPromise

		await nextTick()

		// 初始化计算
		resizeHandler()

		window.addEventListener('resize', resizeHandler)
	})

	/**
	 * 销毁
	 */
	onBeforeUnmount(() => {
		window.removeEventListener('resize', resizeHandler)
	})

	return {
		wrapperRef,
		height,
		calcHeight,
	}
}
