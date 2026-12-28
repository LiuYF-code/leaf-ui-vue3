<template>
	<div class="container">
		<!-- 顶部导航 -->
		<header class="doc-header">
			<div class="header-logo">
				<div class="logo">L</div>
				<span>Leaf System</span>
				<a-tag color="blue">v1.0.0</a-tag>
			</div>
			<nav class="header-nav">
				<div
					v-for="item in navList"
					:key="item.key"
					:class="{ active: activeNav === item.key }"
					@click="handleNav(item)"
				>
					{{ item.name }}
				</div>
			</nav>
			<div class="header-right">
				<a-button type="text" @click="handleVersion"><HistoryOutlined /></a-button>
			</div>
		</header>
		<!-- 文档内容 -->
		<main class="doc-body">
			<component
				:is="activeComponent"
				v-if="activeComponent"
				:key="activeKey"
			/>
			<a-empty v-else description="请选择文档" style="margin-top: 50px;" />
		</main>
	</div>
</template>

<script setup>
import { ref, computed, markRaw } from 'vue'

// 文档页面
import DatabaseDoc from './components/databaseDoc/index.vue'
import ComponentExample from './components/componentExample/index.vue'

// 顶部导航
const navList = [
	{ key: 'databaseDoc', name: '数据库文档' },
	{ key: 'components', name: '组件' },
]

// 当前导航
const activeNav = ref('databaseDoc')

// 当前文档
const activeKey = ref('databaseDoc')

// 文档组件注册
const componentMap = {
	databaseDoc: markRaw(DatabaseDoc),
	componentExample: markRaw(ComponentExample),
}

// 顶部导航对应的默认页面
const navDefaultMap = {
	databaseDoc: 'databaseDoc',
	components: 'componentExample',
	tools: 'tools',
	changelog: 'changelog',
}

// 当前展示组件
const activeComponent = computed(() => {
	return componentMap[activeKey.value]
})

// 切换顶部导航
const handleNav = (item) => {
	activeNav.value = item.key
	activeKey.value = navDefaultMap[item.key]
}

// 切换版本记录
const handleVersion = () => {
	activeNav.value = 'changelog'
	activeKey.value = 'changelog'
}
</script>

<style scoped>
.container {
	height: 100%;
}

/* 顶部导航 */
.doc-header {
	height: 60px;
	min-height: 60px;
	padding: 0 28px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-bottom: 1px solid #eee;
	box-sizing: border-box;
}

.header-logo {
	display: flex;
	align-items: center;
	gap: 10px;
	font-size: 18px;
	font-weight: 600;
	white-space: nowrap;
}

.logo {
	width: 32px;
	height: 32px;
	border-radius: 7px;
	background: #1677ff;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.header-nav {
	height: 100%;
	display: flex;
	gap: 32px;
}

.header-nav > div {
	position: relative;
	display: flex;
	align-items: center;
	cursor: pointer;
	color: #666;
	font-size: 14px;
	white-space: nowrap;
}

.header-nav > div:hover,
.header-nav > div.active {
	color: #1677ff;
}

.header-nav > div.active::after {
	content: '';
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 2px;
	background: #1677ff;
}

.header-right {
	width: 80px;
	display: flex;
	justify-content: flex-end;
}

/* 内容区域 */
.doc-body {
	height: calc(100% - 60px);
	overflow-y: auto;
}

@media (max-width: 768px) {
	.doc-header {
		padding: 0 12px;
	}

	.header-nav {
		gap: 12px;
	}

	.header-logo {
		gap: 6px;
		font-size: 15px;
	}
}
</style>
