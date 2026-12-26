import { getRoleMenuTree } from '@/api/backend/_ls/systemManage/menu'
import router from '../index'
import { StringUtils } from '@/utils/_ls/index'

// 接口返回的菜单树
let menuTree = []

// 根路由（为此页面/新页面添加路由）
let rootRoutes = []

// 获取所有vue组件引用地址 用于构建路由
const modules = import.meta.glob('@/views/backend/**/**.vue')

/**
 * 获取菜单树
 */
const fetchMenuTree = async () => {
	const resp = await getRoleMenuTree()
	if (resp.success) {
		menuTree = resp.data || []
		console.log('菜单树 => ', menuTree)
	}
}

const initBackendRoute = async (router) => {
	await fetchMenuTree()

	// 动态路由
	const dynamicRoutes = [
		{
			name: 'LSLogin',
			path: '/backend/login',
			component: () => import('@/views/backend/login.vue'),
			meta: {
				key: 'LSLogin',
				type: '4',
			},
		},
		{
			name: 'LSBackend',
			path: '/backend',
			redirect: '/backend/index',
		},
		{
			name: 'LSBackendIndex',
			path: '/backend/index',
			component: () => import('@/layout/backend/index.vue'),
			redirect: '/backend/ls-redirect',
			children: [
				// 后台菜单
				...createBackendRoutes(menuTree),
				// 个人中心
				{
					name: 'LSPersonal',
					path: '/backend/personal',
					component: () => import('@/views/backend/_ls/personal/index.vue'),
					meta: {
						key: 'BACKEND_PERSONAL',
						type: '2',
						url: '/backend/personal',
						title: '个人中心',
						isBackend: true,
					},
				},
				// 消息详情
				// 个人中心
				{
					name: 'LSMessageDetail',
					path: '/backend/message/detail/:id',
					component: () => import('@/views/backend/_ls/systemManage/message/detail.vue'),
					meta: {
						key: 'BACKEND_MESSAGE_DETAIL',
						type: '2',
						url: '/backend/message/detail/:id',
						title: '消息详情',
						isBackend: true,
					},
				},
				// 重定向（用于局部刷新）
				{
					name: 'LSRedirect',
					path: '/backend/ls-redirect:path(.*)',
					component: () =>
						import('@/views/backend/_ls/lsRedirect.vue'),
					meta: {
						type: '2',
						isBackend: true,
					},
				},
				// 异常页
				{
					name: 'LSError403',
					path: '/backend/ls/error/403',
					component: () =>
						import('@/views/backend/_ls/error/403.vue'),
					meta: {
						key: 'BACKEND_ERROR_403',
						type: '2',
						url: '/backend/ls/error/403',
						title: '403',
						isBackend: true,
					},
				},
				{
					name: 'LSError500',
					path: '/backend/ls/error/500',
					component: () =>
						import('@/views/backend/_ls/error/500.vue'),
					meta: {
						key: 'BACKEND_ERROR_500',
						type: '2',
						url: '/backend/ls/error/500',
						title: '500',
						isBackend: true,
					},
				},
				{
					name: 'LSError404',
					path: '/backend/:pathMatch(.*)*',
					component: () =>
						import('@/views/backend/_ls/error/404.vue'),
					meta: {
						key: 'BACKEND_ERROR_404',
						type: '2',
						url: '/backend/ls/error/404',
						title: '404',
						isBackend: true,
					},
				},
			],
		},
	]
	dynamicRoutes.push(...rootRoutes)
	console.log('动态路由 => ', dynamicRoutes)
	dynamicRoutes.forEach(route => router.addRoute(route))
}

/**
 * 根据菜单树生成后台路由
 *
 * @param {*} menuTree
 */
const createBackendRoutes = (menuTree) => {
	if (!menuTree) return
	const routes = []
	for (const item of menuTree) {
		// 菜单目录 / 菜单项 / iframe
		if (item.type === '1' || item.type === '2' || item.type === '3') {
			// 菜单项路由
			if (item.type === '2') {
				if (item.component && item.component !== '') {
					// 路由
					routes.push(buildRoute(item))
				}
			}
			// iframe路由
			else if (item.type === '3') {
				// 路由
				routes.push(buildRoute(item, '/backend/_ls/lsIframe.vue'))
			}

			routes.push(...createBackendRoutes(item.children || []))
		}
		// 此页面/新页面
		else if (item.type === '4' || item.type === '5') {
			// 如果有配置组件和url，则添加路由
			if (item.component && item.component !== '' && item.url && item.url !== '') {
				rootRoutes.push(buildRoute(item))
			}
		}
	}
	return routes
}

// 获取激活菜单
const getActiveMenuId = (menu) => {
	// 激活菜单
	let activeMenuId = menu.id
	if (menu.isShow !== '1') {
		if (StringUtils.isNotEmpty(menu.activeMenuId)) {
			activeMenuId = menu.activeMenuId
		} else {
			activeMenuId = menu.parentMenuId || menu.id
		}
	}
	return activeMenuId
}

const buildRoute = (item, component) => {
	return {
		name: `LSBackendRoute-${item.id}`,
		path: item.url.split('?')[0], // 去掉参数部分
		// component: modules[`/src/views${item.component}`],
		// 使用这种方式才能命中缓存
		component: async () => {
			let mod

			if (!modules[`/src/views${component ? component : item.component}`]) {
				console.error(
					`未找到组件：/src/views${item.component}`,
					modules
				)
				router.push({
					path: '/backend/ls/error/404',
				})
				return mod
			}

			mod = await modules[`/src/views${component ? component : item.component}`]()

			// 动态注入 name（核心）
			if (!mod.default.name) {
				mod.default.name = `LSBackendRoute-${item.id}`
			}

			return mod
		},
		// component: (resolve) => require([`/views/${item.component}`], resolve),
		meta: {
			key: item.id,
			activeKey: getActiveMenuId(item),
			type: item.type,
			url: item.url,
			link: item.link && item.link !== '' ? item.link : item.url,
			title: item.menuName,
			isBackend: true,
			// 页面缓存
			pageCache: item.pageCachable === '1',
		},
	}
}

export { menuTree, initBackendRoute }
