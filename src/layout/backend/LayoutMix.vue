<template>
	<a-layout class="layout">
		<!-- 顶部：一级菜单 -->
		<a-layout-header
			class="header"
			:style="{
				color: color.color,
				backgroundColor: color.background
			}"
		>
			<div class="header-left">
				<MobileMenu :system-name="systemInfo.backendName" :menu-click="menuClick" />
				<div
					class="logo"
					:style="{
						borderBottom: topTheme === 'light' ? '1px solid #e8e8e8' : 'none'
					}"
				>
					<img :src="systemInfo.backendLogo" alt="logo" style="height: 32px"/>
					<h1
						class="logo-title"
						:style="{
							color: topTheme === 'light' ? 'rgba(0, 0, 0, 0.85)' : '#fff'
						}"
					>{{ systemInfo.backendName }}</h1>
				</div>

				<div class="menu-wrapper">
					<div ref="menuScrollRef" class="menu-scroll">
						<a-menu
							mode="horizontal"
							:theme="topTheme"
							:selectedKeys="topSelectedKeys"
						>
							<AntdMenu
								:data="topMenuTree"
								:model="topMenuModel"
								@itemClick="handleTopMenuClick"
							/>
						</a-menu>
					</div>

					<!-- 左右滚动按钮 -->
					<div class="menu-arrow left" @click="scrollMenu(-200)"><CaretLeftOutlined/></div>
					<div class="menu-arrow right" @click="scrollMenu(200)"><CaretRightOutlined/></div>
				</div>
			</div>

			<!-- 顶部右侧 -->
			<div class="header-right">
				<a-space :size="16">
					<div class="message-popover">
						<LSMessagePopover />
					</div>
					<a-dropdown>
						<div class="user-avatar">
							<a-avatar :size="32" :src="userInfo.avatar">{{ userInfo?.name?.charAt(0) }}</a-avatar>
							<span class="user-name">{{ userInfo.name }}</span>
							<AntdIcon type="DownOutlined" style="margin-left: 8px"/>
						</div>
						<template #overlay>
							<a-menu>
								<a-menu-item key="profile" @click="handlePersonalCenter">
									<AntdIcon type="UserOutlined"/>个人中心
								</a-menu-item>
								<a-menu-divider/>
								<a-menu-item key="logout" @click="emits('handleLogout')">
									<AntdIcon type="LogoutOutlined"/>退出登录
								</a-menu-item>
							</a-menu>
						</template>
					</a-dropdown>
				</a-space>
				<a-tooltip title="系统设置">
					<a-button type="text" shape="circle" @click="rightDrawerOpen = true">
						<template #icon><SettingOutlined :style="{ color: color.color }"/></template>
					</a-button>
				</a-tooltip>
			</div>
		</a-layout-header>

		<!-- 下方：左侧分组菜单 + 右侧内容 -->
		<a-layout class="body-layout" :style="{ height: bodyHeight }">
			<a-layout-sider
				v-if="sideMenuTree.length"
				class="side-layout"
				:theme="globalConfig.menuTheme"
				:width="globalConfig.menuWidth"
			>
				<a-menu
					mode="inline"
					:theme="globalConfig.menuTheme"
					:openKeys="openKeys"
					v-model:selectedKeys="selectedKeys"
					@openChange="handleOpenChange"
				>
					<AntdMenu
						:data="sideMenuTree"
						:model="sideMenuModel"
						@itemClick="handleSideMenuClick"
					/>
				</a-menu>
			</a-layout-sider>

			<a-layout class="workspace" :class="!globalConfig.isHeaderFixed ? 'scroll-y' : ''">
				<!-- 多页签 -->
				<a-layout-header
					v-if="globalConfig.enableMultiTab"
					style="padding: 0; width: 100%; height: 40px"
				>
					<PageTabs
						ref="pageTabRef"
						v-model:keepAliveList="keepAliveList"
						@handleRefresh="handleRefresh"
					/>
				</a-layout-header>

				<!-- 面包屑 -->
				<div class="breadcrumb-bar">
					<a-breadcrumb class="breadcrumb">
						<a-breadcrumb-item v-for="item in parentList" :key="item.id">{{ item.menuName }}</a-breadcrumb-item>
					</a-breadcrumb>
					<ReloadOutlined
						v-if="!globalConfig.enableMultiTab"
						class="refresh-icon"
						@click.stop="handleRefresh"
					/>
				</div>

				<!-- 内容区域 -->
				<a-layout-content class="workspace-content">
					<LSContent
						:isHeaderFixed="globalConfig.isHeaderFixed"
						:keepAliveList="keepAliveList"
					/>
				</a-layout-content>

				<!-- 页脚 -->
				<div v-if="globalConfig.footerVisible" class="footer">
					{{ systemInfo.backendFooterContent }}
				</div>
			</a-layout>
		</a-layout>

		<LSRightDrawer
			mode="default"
			v-model:open="rightDrawerOpen"
		/>
	</a-layout>
</template>

<script setup>
import { ref, watch, computed, nextTick, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { menuTree } from '@/router/routes/backend'

// 组件
import { AntdMenu, AntdIcon } from '@/components/_ls/ls-components'
import LSContent from './components/LSContent.vue'
import PageTabs from './components/LSPageTabs.vue'
import LSRightDrawer from './components/LSRightDrawer.vue'
import LSMessagePopover from './components/LSMessagePopover.vue'
import MobileMenu from './components/LSMobileMenu.vue'
import { getPath } from '@/utils/_ls/url'

const route = useRoute()
const router = useRouter()

const props = defineProps({
	// 系统信息
	systemInfo: {
		type: Object,
		default: {},
	},
	// 用户信息
	userInfo: {
		type: Object,
		default: {},
	},
	// 菜单点击事件
	menuClick: {
		type: Function,
		default: null,
	},
})

const emits = defineEmits(['handleLogout'])

// 组件 ref
const pageTabRef = ref()
const menuScrollRef = ref()

// 菜单状态
const topSelectedKeys = ref([])
const selectedKeys = ref([])
const openKeys = ref([])
const activeTopKey = ref(null)
const parentList = ref([])
const rightDrawerOpen = ref(false)
const keepAliveList = ref([])

// 全局配置
const globalConfig = inject('lsGlobalConfig')

// 一级菜单始终展示在顶部
const topMenuTree = computed(() => menuTree)

// 左侧只展示当前一级菜单对应的子菜单
const sideMenuTree = computed(() => {
	const activeTopMenu = menuTree.find(item => item.id === activeTopKey.value)
	return activeTopMenu?.children || []
})

const menuModel = {
	key: 'id',
	label: 'menuName',
	icon: 'icon',
	children: 'children',
	hidden: (item) => item.isShow === '1',
	isItem: (item) => item.type !== '1'
}

// 顶部菜单使用扁平渲染，点击一级菜单分组时只切换左侧菜单
const topMenuModel = {
	...menuModel,
	isItem: () => true
}

// 左侧菜单允许继续嵌套
const sideMenuModel = menuModel

const topTheme = computed(() => globalConfig.topTheme === 'light' ? 'light' : 'dark')

const color = computed(() => {
	const isLight = topTheme.value === 'light'
	return {
		color: isLight ? '#001529' : '#FFFFFF',
		background: isLight ? '#FFFFFF' : '#001529',
	}
})

const bodyHeight = computed(() => `calc(100vh - 60px)`)

// 顶部菜单横向滚动
const scrollMenu = (distance) => {
	if (menuScrollRef.value) {
		menuScrollRef.value.scrollLeft += distance
	}
}

// 获取父级菜单列表（包含自己）
const getMenuPath = (menus, id, parents = []) => {
	for (const menu of menus) {
		if (menu.id === id) {
			return [
				...parents,
				{
					id: menu.id,
					menuName: menu.menuName,
				}
			]
		}

		if (menu.children?.length) {
			const found = getMenuPath(
				menu.children,
				id,
				[
					...parents,
					{
						id: menu.id,
						menuName: menu.menuName,
					}
				]
			)

			if (found) return found
		}
	}

	return null
}

const getFirstTopMenu = () => {
	return menuTree.find(item => item.isShow === '1') || menuTree[0]
}

// 路由变化时同步顶部一级菜单、左侧选中项和展开项
watch(
	() => route.meta.key,
	(newKey) => {
		if (!route.meta.isBackend) return

		selectedKeys.value = route.meta.activeKey ? [route.meta.activeKey] : []

		const path = getMenuPath(menuTree, newKey) || []
		parentList.value = path

		let topMenu = path[0]
		if (!topMenu) {
			topMenu = getFirstTopMenu()
		}

		activeTopKey.value = topMenu?.id ?? null
		topSelectedKeys.value = activeTopKey.value === null ? [] : [activeTopKey.value]

		// 左侧菜单中需要展开的父级菜单
		openKeys.value = path
			.slice(1)
			.map(item => item.id)
			.filter(id => id !== newKey)

		nextTick(() => {
			// 快速连续切换时只处理最后一次路由
			if (route.meta.key !== newKey) return

			if (globalConfig.enableMultiTab && pageTabRef.value) {
				pageTabRef.value.addTab(newKey)
			}

			if (route.meta.pageCache && route.name && !keepAliveList.value.includes(route.name)) {
				keepAliveList.value.push(route.name)
			}
		})
	},
	{ immediate: true }
)

// 点击顶部一级菜单
const handleTopMenuClick = (item) => {
	activeTopKey.value = item.id
	topSelectedKeys.value = [item.id]
	openKeys.value = []

	// 一级菜单本身就是页面时直接跳转
	if (item.type !== '1') {
		props.menuClick?.(item)
	}
}

// 点击左侧子菜单
const handleSideMenuClick = (item) => {
	selectedKeys.value = [item.id]
	props.menuClick?.(item)
}

// 左侧菜单展开变化
const handleOpenChange = (keys) => {
	if (!globalConfig.isOnlyOpenCurrentMenu) {
		openKeys.value = keys
		return
	}

	const latestOpenKey = keys.find(key => !openKeys.value.includes(key))

	if (!latestOpenKey) {
		openKeys.value = keys
		return
	}

	const path = getMenuPath(sideMenuTree.value, latestOpenKey) || []
	openKeys.value = path.map(item => item.id)
}

// 个人中心
const handlePersonalCenter = () => {
	router.push({
		path: '/backend/personal',
	})
}

// 刷新当前页面
const handleRefresh = () => {
	const currentUrl = getPath()

	keepAliveList.value = keepAliveList.value.filter(name => name !== route.name)

	router.replace({
		path: '/backend/ls-redirect' + currentUrl,
		query: route.query,
	})
}
</script>

<style scoped>
.layout {
	min-height: 100vh;
}

.header {
	background: white;
	padding: 0 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
	z-index: 2;
	height: 60px;
}

.header-left {
	display: flex;
	align-items: center;
	flex: 1;
	min-width: 0;
}

.logo {
	width: 200px;
	flex-shrink: 0;
	height: 60px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.logo-title {
	margin-left: 8px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	font-size: 16px;
	font-weight: 600;
	color: #fff;
}

.menu-wrapper {
	position: relative;
	flex: 1;
	min-width: 0;
	margin-left: 10px;
	overflow: hidden;
}

.menu-scroll {
	height: 60px;
	overflow-x: auto;
	overflow-y: hidden;
	white-space: nowrap;
}

.menu-scroll::-webkit-scrollbar {
	display: none;
}

.menu-scroll {
	scrollbar-width: none;
}

.menu-scroll :deep(.ant-menu) {
	display: inline-flex;
	min-width: max-content;
	white-space: nowrap;
}

.menu-scroll :deep(.ant-menu-horizontal) {
	border-bottom: 0;
}

.menu-arrow {
	position: absolute;
	top: 0;
	z-index: 2;
	width: 40px;
	height: 60px;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.menu-arrow.left {
	left: 0;
}

.menu-arrow.left:hover {
	background: linear-gradient(to right, v-bind('color.background'), transparent);
}

.menu-arrow.right {
	right: 0;
}

.menu-arrow.right:hover {
	background: linear-gradient(to left, v-bind('color.background'), transparent);
}

.header-right {
	display: flex;
	align-items: center;
	flex-shrink: 0;
}

.message-popover :deep(.ant-btn) {
	color: v-bind('color.color');
}

.user-avatar {
	display: flex;
	align-items: center;
	cursor: pointer;
	padding: 4px 8px;
	border-radius: 4px;
	transition: all 0.3s;
}

.user-name {
	margin-left: 8px;
}

.body-layout {
	overflow: hidden;
}

.side-layout {
	height: 100%;
	overflow-x: hidden;
	overflow-y: auto;
}

.workspace {
	min-width: 0;
	height: 100%;
}

.scroll-y {
	overflow-y: auto;
}

.breadcrumb-bar {
	height: 36px;
	padding: 0 16px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: #fff;
}

.breadcrumb {
	margin-left: 0;
}

.refresh-icon {
	cursor: pointer;
}

.workspace-content {
	min-height: 0;
	flex: 1;
	overflow: hidden;
}

.footer {
	height: 40px;
	line-height: 40px;
	flex-shrink: 0;
	text-align: center;
	color: rgba(0, 0, 0, 0.45);
	font-size: 14px;
}

@media (max-width: 768px) {
	.header {
		height: 56px;
		padding: 0 10px;
	}

	.logo {
		width: auto;
		height: 56px;
		margin-right: 4px;
	}

	.logo img {
		height: 28px !important;
	}

	.logo-title,
	.menu-wrapper,
	.side-layout {
		display: none;
	}

	.header-right :deep(.ant-space) {
		column-gap: 4px !important;
	}

	.header-right :deep(.user-name),
	.header-right :deep(.user-avatar > .anticon) {
		display: none;
	}

	.user-avatar {
		padding: 4px;
	}

	.breadcrumb-bar {
		height: 32px;
		padding: 0 10px;
	}

	.workspace {
		width: 100%;
	}

	.footer {
		font-size: 12px;
	}
}
</style>
