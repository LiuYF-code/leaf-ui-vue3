<template>
	<!-- a-config-provider 用于全局化配置 -->
	<GlobalLoading v-if="loading" />
	<a-config-provider
		v-else
		:locale="antdLocale"
		:theme="themeConfig"
		:component-size="config.componentSize"
	>
		<LayoutDefault
			v-if="config.menuMode === 'Default'"
			:systemInfo="systemInfo"
			:userInfo="userInfo"
			:menu-click="handleMenuClick"
			@handleLogout="handleLogout"
		/>
		<LayoutTop
			v-if="config.menuMode === 'Top'"
			:systemInfo="systemInfo"
			:userInfo="userInfo"
			:menu-click="handleMenuClick"
			@handleLogout="handleLogout"
		/>
		<LayoutMix
			v-if="config.menuMode === 'Grouped'"
			:systemInfo="systemInfo"
			:userInfo="userInfo"
			:menu-click="handleMenuClick"
			@handleLogout="handleLogout"
		/>
	</a-config-provider>
</template>

<script setup>
import { reactive, computed, provide, onMounted, ref  } from 'vue'
import router, { initRouter } from '@/router'
import { Modal } from 'ant-design-vue'
import { themeColors } from '@/utils/_ls/theme/color'
import { messages } from '@/i18n'
import { useBackendStore } from '@/store/_ls/store'

// 常量
import { LOCAL_STORAGE_KEY } from '@/constants/storage'

// 接口
import { logout } from '@/api/backend/_ls/auth'

// 组件
import GlobalLoading from './GlobalLoading.vue'
import LayoutDefault from './LayoutDefault.vue'
import LayoutTop from './LayoutTop.vue'
import LayoutMix from './LayoutMix.vue'

// 样式
import '@/styles/backend/index.css'

const config = reactive({
	// 语言
	language: 'zh_CN',
	// 主题颜色索引
	colorIndex: 1,
	// 圆角
	borderRadius: 6,
	// 字体大小
	fontSize: 14,
	// 组件大小
	componentSize: 'middle',
	// 菜单模式
	menuMode: 'Default',
	// 菜单主题
	menuTheme: 'dark',
	// 顶部主题
	topTheme: 'light',
	// 菜单宽度
	menuWidth: 210,
	// 是否只展开当前菜单
	isOnlyOpenCurrentMenu: true,
	// 固定头部
	isHeaderFixed: true,
	// 启动多页签
	enableMultiTab: true,
	// 显示页脚
	footerVisible: true,
})

// 全局初始化 Promise
let resolveGlobalInit
const globalInitPromise = new Promise(resolve => {
    resolveGlobalInit = resolve
})

// 组件语言
const antdLocale = computed(() => messages[config.language].antdLocale)

// 全局加载状态
const loading = ref(true)

const backendStore = useBackendStore()

// 主题配置对象
const themeConfig = computed(() => {
	return {
		token: {
			// 主题颜色
			colorPrimary: themeColors[config.colorIndex].primaryColor,
	        colorLink: themeColors[config.colorIndex].primaryColor,
	        colorIcon: themeColors[config.colorIndex].primaryColor,
			// 圆角（组件默认为 8）
			borderRadius: config.borderRadius,
			// 字体大小
			fontSize: config.fontSize,
		},
		components: {
	        Button: {
	          colorLink: themeColors[config.colorIndex].primaryColor,
	          colorLinkActive: themeColors[config.colorIndex].activeColor,
	          colorLinkHover: themeColors[config.colorIndex].hoverColor,
	        },
	        Icon: {
	          colorIcon: themeColors[config.colorIndex].primaryColor,
	        },
	      },
	}
})

// 系统信息
const systemInfo = ref({})
const userInfo = ref({})

onMounted(async () => {
	try {
        await init()
    } finally {
        loading.value = false
        resolveGlobalInit()
    }
})

// 初始化
const init = async () => {
	await initUserInfo()

	// 系统配置相关
	const systemConfig = await backendStore.getSystemConfig()

	// 切换浏览器logo
	const link = document.querySelector("link[rel*='icon']")
    link.href = systemConfig['ls-backendLogo']

	// 加载默认系统全局配置
	// 查询本地数据库
	let globalConfig = localStorage.getItem(LOCAL_STORAGE_KEY.LS_SYSTEM_GLOBAL_CONFIG)

	if (!globalConfig || globalConfig === '') {
		globalConfig = systemConfig['ls-defaultSystemGlobalConfig']
	}

	if (globalConfig && globalConfig !== '') {
		Object.assign(config, JSON.parse(globalConfig))
	}

	// 系统信息
	systemInfo.value.backendFooterContent = systemConfig['ls-backendFooterContent']
	systemInfo.value.backendName = systemConfig['ls-backendName']
	systemInfo.value.backendLogo = systemConfig['ls-backendLogo']
}

// 初始化用户信息
const initUserInfo = async () => {
	// 登录验证
	const user = await backendStore.getUserInfo()

	if (!user.isLogin) {
		loading.value = false
		router.push({
	        path: '/backend/login',
	    })
	}

	userInfo.value = user.data
}

// 刷新用户信息
const refreshUserInfo = () => {
	backendStore.clearUserInfo()
	initUserInfo()

}

// 退出登录
const handleLogout = () => {
	Modal.confirm({
    	title: '提示',
    	content: '将会退出登录',
    	okText: '确定',
    	okType: 'danger',
    	cancelText: '取消',
    	async onOk() {
			const resp = await logout()

			if (resp.success) {
				// 重置动态路由
				await initRouter()
				router.push({
			        path: '/backend/login',
			    })
			}
    	},
  	})
}

// 菜单点击
const handleMenuClick = (item) => {
	switch (item.type) {
		// 菜单项 / iframe
		case '2':
		case '3':
			const queryString = item.url.split('?')[1] || ''
			const params = Object.fromEntries(new URLSearchParams(queryString))

		    router.push({
		        path: item.url,
				query: params
		    })
			break
		// 此页面
		case '4':
			location.href = item.link && item.link !== '' ? item.link : item.url
			break
		// 新页面
		case '5':
			window.open(item.link && item.link !== '' ? item.link : item.url, "_blank")
			break
	}
}

// 提供给子组件
provide('lsGlobalConfig', config)
provide('lsGlobalInitPromise', globalInitPromise)
provide('ls.index.refreshUserInfo', refreshUserInfo)
</script>
