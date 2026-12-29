<template>
	<a-button
		class="mobile-menu-trigger"
		type="text"
		shape="circle"
		aria-label="打开导航菜单"
		@click="visible = true"
	>
		<template #icon><MenuOutlined /></template>
	</a-button>

	<a-drawer
		v-model:open="visible"
		placement="left"
		width="min(300px, 86vw)"
		:title="systemName || '导航菜单'"
		:root-class-name="`mobile-menu-drawer ${menuThemeName}`"
		:body-style="drawerBodyStyle"
		:header-style="drawerHeaderStyle"
	>
		<a-menu
			mode="inline"
			:theme="globalConfig.menuTheme"
			:selectedKeys="selectedKeys"
			:openKeys="openKeys"
			@openChange="handleOpenChange"
		>
			<AntdMenu
				:data="menuTree"
				:model="menuModel"
				@itemClick="handleMenuItemClick"
			/>
		</a-menu>
	</a-drawer>
</template>

<script setup>
import { ref, computed, watch, inject } from 'vue'
import { useRoute } from 'vue-router'
import { menuTree } from '@/router/routes/backend'
import { AntdMenu } from '@/components/_ls/ls-components'

const props = defineProps({
	systemName: {
		type: String,
		default: '',
	},
	menuClick: {
		type: Function,
		default: null,
	},
})

const route = useRoute()
const globalConfig = inject('lsGlobalConfig')

const visible = ref(false)
const openKeys = ref([])

const menuThemeName = computed(() => {
	return globalConfig.menuTheme === 'light' ? 'light' : 'dark'
})

const drawerBodyStyle = computed(() => ({
	padding: '8px',
	background: menuThemeName.value === 'dark' ? '#001529' : '#ffffff',
}))

const drawerHeaderStyle = computed(() => ({
	background: menuThemeName.value === 'dark' ? '#001529' : '#ffffff',
	color: menuThemeName.value === 'dark' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(0, 0, 0, 0.88)',
	borderBottom: menuThemeName.value === 'dark'
		? '1px solid rgba(255, 255, 255, 0.12)'
		: '1px solid #f0f0f0',
}))

const menuModel = {
	key: 'id',
	label: 'menuName',
	icon: 'icon',
	children: 'children',
	hidden: (item) => item.isShow === '1',
	isItem: (item) => item.type !== '1',
}

const selectedKeys = computed(() => {
	return route.meta.activeKey ? [route.meta.activeKey] : []
})

const getMenuPath = (menus, id, parents = []) => {
	for (const menu of menus) {
		if (menu.id === id) return [...parents, menu.id]

		if (menu.children?.length) {
			const found = getMenuPath(menu.children, id, [...parents, menu.id])
			if (found) return found
		}
	}

	return []
}

watch(
	() => route.meta.key,
	(key) => {
		openKeys.value = getMenuPath(menuTree, key).filter((id) => id !== key)
	},
	{ immediate: true }
)

const handleOpenChange = (keys) => {
	openKeys.value = keys
}

const handleMenuItemClick = (item) => {
	visible.value = false
	props.menuClick?.(item)
}
</script>

<style scoped>
.mobile-menu-trigger {
	width: 36px;
	height: 36px;
	margin-right: 4px;
	flex-shrink: 0;
	color: inherit;
	font-size: 18px;
}

@media (min-width: 769px) {
	.mobile-menu-trigger {
		display: none !important;
	}
}

:global(.mobile-menu-drawer.dark .ant-drawer-content),
:global(.mobile-menu-drawer.dark .ant-drawer-body) {
	background: #001529;
}

:global(.mobile-menu-drawer.dark .ant-drawer-close) {
	color: rgba(255, 255, 255, 0.88);
}

:global(.mobile-menu-drawer.dark .ant-drawer-title),
:global(.mobile-menu-drawer.dark .ant-drawer-header-title) {
	color: rgba(255, 255, 255, 0.88);
}

:global(.mobile-menu-drawer.light .ant-drawer-title),
:global(.mobile-menu-drawer.light .ant-drawer-header-title) {
	color: rgba(0, 0, 0, 0.88);
}
</style>
