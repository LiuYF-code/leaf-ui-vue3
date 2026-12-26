import { useBackendStore } from '@/store/_ls/store'

/**
 * 初始化后台路由守卫
 *
 * @param {*} router router
 */
export const initBackendGuard = (router) => {
	router.beforeEach(async (to, from) => {
		const backendStore = useBackendStore()
		const systemConfig = await backendStore.getSystemConfig()

		// 登录
		if (to.meta?.key === 'LSLogin') {
			document.title = `${systemConfig['ls-backendName'] || import.meta.env.VITE_APP_TITLE} - 登录`
			return true
		}

		// 不是后台路由直接放行
		if (!to.meta?.isBackend) {
			// 设置标题
			document.title = `${to.meta?.title || import.meta.env.VITE_APP_TITLE}`
			return true
		}

		// 设置标题
		document.title = `${systemConfig['ls-backendName'] || import.meta.env.VITE_APP_TITLE} - ${to.meta?.title}`
	})
}
