import permission from '@/directives/_ls/permission'

// 注册wangEditor自定义菜单
import '@/utils/_ls/wangEditor/registerSourceMode'

const initLs = (app) => {
	// 注册自定义指令
	app.directive('permission', permission)
}

export default initLs
