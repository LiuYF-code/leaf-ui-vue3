import { createRouter, createWebHistory } from 'vue-router'

import { initBackendRoute } from './routes/backend'
import { initBackendGuard } from './guard/backend'

const staticRoutes = [
    {
        path: '/',
        redirect: '/index',
    },
	{
        path: '/index',
        component: () => import('@/views/index.vue')
    },
]

// 创建路由
let router = createRouter({
	history: createWebHistory(),
	routes: staticRoutes,
})

// 初始化路由
export const initRouter = async () => {
	// 移除非静态路由
   	const routes = router.getRoutes()
    routes.forEach(route => {
        const isStatic = staticRoutes.some(sr => sr.path === route.path)
        if (
			(!isStatic || route.meta.isBackend) &&
			router.hasRoute(route.name)
		) {
            router.removeRoute(route.name)
        }
    })

	// 动态构建后台路由
	await initBackendRoute(router)

	// console.log('创建路由', router.getRoutes())
	// 路由守卫
	// 后台
	initBackendGuard(router)
}

await initRouter()

export default router
