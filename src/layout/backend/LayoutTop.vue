<template>
    <a-layout class="layout">
        <a-layout
			:class="!globalConfig.isHeaderFixed ? 'scroll-y' : ''"
			:style="{ height: globalConfig.footerVisible ? `calc(100vh - 40px)` : '100vh' }">
            <a-layout-header
				class="header"
				:style="{
					color: color.color,
					backgroundColor: color.background
				}"
			>
                <!-- 顶部左侧 -->
                <div class="header-left">
					<MobileMenu :system-name="systemInfo.backendName" :menu-click="menuClick" />
					<div
						class="logo"
						:style="{
							borderBottom: globalConfig.menuTheme === 'light' ? '1px solid #e8e8e8':'none'
						}"
					>
		                <img :src="systemInfo.backendLogo" alt="logo" style="height: 32px"/>
		                <h1	 class="logo-title"
							:style="{
								color: globalConfig.menuTheme === 'light' ? 'rgba(0, 0, 0, 0.85)':'#fff'
							}"
						>{{ systemInfo.backendName }}</h1>
		            </div>
					<!-- 菜单滚动容器 -->
					<div class="menu-wrapper">
					    <div class="menu-scroll" ref="menuScrollRef">
					        <a-menu
					            mode="horizontal"
					            :theme="globalConfig.menuTheme"
					            :openKeys="openKeys"
					            v-model:selectedKeys="selectedKeys"
					            @openChange="handleOpenChange"
					            style="margin-left: 10px;width: 100%;height: 60px"
					        >
					            <AntdMenu
					                :data="menuTree"
					                :model="{
					                    key: 'id',
					                    label: 'menuName',
					                    icon: 'icon',
					                    children: 'children',
					                    hidden: (item) => item.isShow === '1',
					                    isItem: (item) => item.type !== '1'
					                }"
					                @itemClick="handleMenuClick"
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
						<!-- 系统消息 -->
						<div class="message-popover">
							<LSMessagePopover />
						</div>

                        <a-dropdown>
                            <div class="user-avatar">
                                <a-avatar :size="32" :src="userInfo.avatar">{{ userInfo?.name?.charAt(0) }}</a-avatar><span class="user-name">{{ userInfo.name }}</span>
                                <AntdIcon type="DownOutlined" style="margin-left: 8px"/>
                            </div>
                            <template #overlay>
                                <a-menu>
                                    <a-menu-item key="profile" @click="handlePersonalCenter"><AntdIcon type="UserOutlined"/>个人中心</a-menu-item>
                                    <a-menu-divider/>
                                    <a-menu-item key="logout" @click="emits('handleLogout')"><AntdIcon type="LogoutOutlined"/>退出登录</a-menu-item>
                                </a-menu>
                            </template>
                        </a-dropdown>
                    </a-space>
                	<a-tooltip title="系统设置"><a-button type="text" shape="circle" @click="rightDrawerOpen = true"><template #icon><SettingOutlined :style="{ color: color.color }"/></template></a-button></a-tooltip>
                </div>
            </a-layout-header>

			<!-- 多页签 -->
			<a-layout-header v-if="globalConfig.enableMultiTab" style="padding: 0;width: 100%;height: 40px">
				<PageTabs
					ref="pageTabRef"
					v-model:keepAliveList="keepAliveList"
					@handleRefresh="handleRefresh"
				/>
			</a-layout-header>

			<!-- 面包屑 -->
			<a-layout-header
				style="
					padding: 0;
					width: 100%;
					height: 22px;
					background: none;
					display: flex;
   					align-items: center;
    				justify-content: space-between;
				"
			>
                <a-breadcrumb class="breadcrumb">
                    <a-breadcrumb-item v-for="item in parentList">{{ item.menuName }}</a-breadcrumb-item>
                </a-breadcrumb>
				<ReloadOutlined v-if="!globalConfig.enableMultiTab" @click.stop="handleRefresh" style="margin: 3px 10px 0 0;cursor: pointer"/>
			</a-layout-header>

            <!-- 内容区域 -->
            <a-layout-content
				:style="{ height: globalConfig.footerVisible ? `calc(100% - 42x)` : '100%' }"
			>
                <!-- <router-view /> -->
				<LSContent
					:isHeaderFixed="globalConfig.isHeaderFixed"
					:keepAliveList="keepAliveList"
				/>
            </a-layout-content>

            <!-- 页脚（高度小于等于0不显示） -->
            <div
				v-if="globalConfig.footerVisible"
				class="footer"
				:style="{
					width: '100%',
					height: '40px',
				}"
			>{{ systemInfo.backendFooterContent }}</div>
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
import { AntdMenu, AntdIcon }  from '@/components/_ls/ls-components'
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

// 组件ref
const pageTabRef = ref()

// 响应式状态
const collapsed = ref(false)
// 菜单选中 key
const selectedKeys = ref([])
// 菜单展开 key
const openKeys = ref([])
// 父菜单列表
const parentList = ref([])
// 右抽屉打开
const rightDrawerOpen = ref(false)
// 缓存页面的name列表，配合路由meta中的keepAlive属性使用
const keepAliveList = ref([])

// 全局配置
const globalConfig = inject('lsGlobalConfig')

const color = computed(() => {
    let isLight = globalConfig.menuTheme === 'light'
    return {
		color: isLight ? '#001529' : '#FFFFFF',
		background: isLight ? '#FFFFFF' : '#001529',
    }
})

// 菜单变化
watch(
	() => route.meta.key,
	async (newKey) => {
		// 如果不是后台页面直接返回
		if (!route.meta.isBackend) return

		selectedKeys.value = [route.meta.activeKey]

		await nextTick()

		// 父菜单列表
		parentList.value = getMenuPath(menuTree, newKey) || []

		// 添加标签页
		if (globalConfig.enableMultiTab && pageTabRef.value) {
			pageTabRef.value.addTab(newKey)
		}

		// 添加页面缓存
		if (route.meta.pageCache && route.name) {
	      	if (!keepAliveList.value.includes(route.name)) {
	        	keepAliveList.value.push(route.name)
	      	}
	    }
	},
	{ immediate: true } // 立即触发回调
)

// 菜单点击
const handleMenuClick = (item) => {
	props.menuClick?.(item)
}

// 个人中心
const handlePersonalCenter = () => {
	router.push({
		path: '/backend/personal'
	})
}

// 菜单展开变化
const handleOpenChange = (keys) => {
	if (globalConfig.isOnlyOpenCurrentMenu) {
		const latestOpenKey = keys.find(key => openKeys.value.indexOf(key) === -1)

		if (latestOpenKey) {
			const parentList = getMenuPath(menuTree, latestOpenKey) || []
	        openKeys.value = parentList.map(item => item.id).filter(item => item.id !== latestOpenKey)
		} else {
			openKeys.value = keys
		}
	}
}

// 菜单滚动
const menuScrollRef = ref()

const scrollMenu = (distance) => {
	if (menuScrollRef.value) {
		menuScrollRef.value.scrollLeft += distance
	}
}

/**
 * 获取父级菜单列表（包含自己）
 *
 * @param menus 菜单数据
 * @param id 子菜单id
 * @param parents 父节点列表
 */
const getMenuPath = (menus, id, parents = []) => {
    for (const menu of menus) {
        if (menu.id === id) {
            return [
				...parents,
				menu ?
					{
						id: menu.id,
						menuName: menu.menuName,
					} : null
			]
        }
        if (menu.children && menu.children.length) {
            const found = getMenuPath(
				menu.children, id,
				[
					...parents,
					menu ?
						{
							id: menu.id,
							menuName: menu.menuName,
						} : null
				])
            if (found) return found
        }
    }
    return null
}

// 刷新
const handleRefresh = () => {
	// 当前url
	const currentUrl = getPath()

	// 先清除当前缓存
	keepAliveList.value = keepAliveList.value.filter(name => name !== route.name)

	router.replace({
        path: '/backend/ls-redirect' + currentUrl,
		query: route.query
    })
}
</script>

<style scoped>
.layout {
    min-height: 100vh;
}

.logo {
	width: 200px;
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

.header {
    background: white;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    z-index: 1;
    height: 60px;
}

.header-left {
    display: flex;
    align-items: center;
}

.breadcrumb {
    margin-left: 16px;
}

.header-right {
    display: flex;
    align-items: center;
}

.message-popover :deep(.ant-btn) {
	color: v-bind('color.color');
}

.footer {
    padding: 10px 0;
	position: fixed;
	bottom: 0;
    text-align: center;
    color: rgba(0, 0, 0, 0.45);
    font-size: 14px;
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

/* 防止撑开布局 */
.header-left {
    flex: 1;
    min-width: 0;
}

/* 菜单容器 */
.menu-wrapper {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
}

/* 滚动区域 */
.menu-scroll {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    height: 60px;
}

/* 隐藏滚动条 */
.menu-scroll::-webkit-scrollbar {
    display: none;
}

/* 强制 menu 横向 */
.menu-scroll :deep(.ant-menu) {
    display: inline-flex;
    white-space: nowrap;
}

/* 左右按钮 */
.menu-arrow {
    position: absolute;
    top: 0;
    width: 40px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 2;
}

/* 左 */
.menu-arrow.left {
    left: 0;
}

.menu-arrow.left:hover {
	color: black;
    background: linear-gradient(to right, rgba(255,255,255,0.9), transparent);
}

/* 右 */
.menu-arrow.right {
    right: 0;
}

.menu-arrow.right:hover {
	color: black;
    background: linear-gradient(to left, rgba(255,255,255,0.9), transparent);
}

@media (max-width: 768px) {
	.header {
		height: 56px !important;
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
	.menu-wrapper {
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

	.breadcrumb {
		margin-left: 4px;
		overflow: hidden;
		white-space: nowrap;
	}

	.footer {
		font-size: 12px;
	}
}
</style>
